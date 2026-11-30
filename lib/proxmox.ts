import https from "https";
import http from "http";

export interface ProxmoxNodeInfo {
  node: string;
  status: string;
  cpu: number;
  maxcpu: number;
  mem: number;
  maxmem: number;
  uptime: number;
}

export interface ProxmoxVmResource {
  vmid: number;
  name?: string;
  node: string;
  status: string;
  type: string;
  template?: number;
  cpu?: number;
  maxcpu?: number;
  mem?: number;
  maxmem?: number;
}

interface CachedTicket {
  ticket: string;
  csrf: string;
  expiresAt: number;
}

let cachedTicket: CachedTicket | null = null;

export function isProxmoxConfigured(): boolean {
  const hasUrl = Boolean(process.env.PROXMOX_API_URL?.trim());
  const hasToken = Boolean(
    process.env.PROXMOX_TOKEN_ID?.trim() && process.env.PROXMOX_TOKEN_SECRET?.trim()
  );
  const hasCreds = Boolean(
    process.env.PROXMOX_USERNAME?.trim() && process.env.PROXMOX_PASSWORD?.trim()
  );
  return hasUrl && (hasToken || hasCreds);
}

export function parseProxmoxTarget(
  datacenter: string | null | undefined
): { node: string; vmid: number } | null {
  if (!datacenter) return null;
  const match = datacenter.match(/\[([a-zA-Z0-9_-]+):(\d+)\]/);
  if (!match) return null;
  return { node: match[1], vmid: Number(match[2]) };
}

function rawProxmoxHttp<T = unknown>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  apiPath: string,
  headers: Record<string, string>,
  body?: Record<string, string | number | boolean>,
  timeoutMs = 15_000
): Promise<{ status: number; data: T }> {
  const baseUrl = process.env.PROXMOX_API_URL?.trim().replace(/\/+$/, "");
  if (!baseUrl) {
    return Promise.reject(new Error("PROXMOX_API_URL is not configured"));
  }

  const url = new URL(`${baseUrl}/api2/json${apiPath}`);
  const payload = body
    ? new URLSearchParams(Object.entries(body).map(([k, v]) => [k, String(v)])).toString()
    : undefined;

  const isHttps = url.protocol === "https:";
  const allowInsecure = process.env.PROXMOX_ALLOW_INSECURE_TLS !== "false";

  return new Promise((resolve, reject) => {
    const client = isHttps ? https : http;
    const req = client.request(
      url,
      {
        method,
        timeout: timeoutMs,
        rejectUnauthorized: isHttps ? !allowInsecure : undefined,
        headers: {
          ...headers,
          ...(payload
            ? {
                "Content-Type": "application/x-www-form-urlencoded",
                "Content-Length": String(Buffer.byteLength(payload)),
              }
            : {}),
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          try {
            const parsed = JSON.parse(raw || "{}");
            const status = res.statusCode ?? 500;
            if (status >= 400) {
              reject(
                Object.assign(
                  new Error(
                    parsed.errors
                      ? JSON.stringify(parsed.errors)
                      : parsed.message || `Proxmox API error ${status}`
                  ),
                  { status }
                )
              );
              return;
            }
            resolve({ status, data: parsed.data as T });
          } catch {
            reject(new Error(`Invalid Proxmox JSON response (${res.statusCode})`));
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Proxmox API request timed out"));
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function getTicketAuth(): Promise<CachedTicket> {
  if (cachedTicket && Date.now() < cachedTicket.expiresAt) {
    return cachedTicket;
  }

  const rawUser = process.env.PROXMOX_USERNAME?.trim() ?? "";
  const password = process.env.PROXMOX_PASSWORD?.trim() ?? "";
  const candidates = rawUser.includes("@") ? [rawUser] : [`${rawUser}@pve`, `${rawUser}@pam`];

  let lastErr: unknown = null;
  for (const username of candidates) {
    try {
      const res = await rawProxmoxHttp<{ ticket: string; CSRFPreventionToken: string }>(
        "POST",
        "/access/ticket",
        {},
        { username, password }
      );
      if (res.data?.ticket) {
        cachedTicket = {
          ticket: res.data.ticket,
          csrf: res.data.CSRFPreventionToken,
          expiresAt: Date.now() + 90 * 60_000,
        };
        return cachedTicket;
      }
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error("Proxmox authentication failed");
}

async function proxmoxRequest<T = unknown>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  apiPath: string,
  body?: Record<string, string | number | boolean>,
  timeoutMs = 15_000
): Promise<T> {
  const tokenId = process.env.PROXMOX_TOKEN_ID?.trim();
  const tokenSecret = process.env.PROXMOX_TOKEN_SECRET?.trim();

  if (tokenId && tokenSecret) {
    const res = await rawProxmoxHttp<T>(
      method,
      apiPath,
      { Authorization: `PVEAPIToken=${tokenId}=${tokenSecret}` },
      body,
      timeoutMs
    );
    return res.data;
  }

  let auth = await getTicketAuth();
  try {
    const res = await rawProxmoxHttp<T>(
      method,
      apiPath,
      {
        Cookie: `PVEAuthCookie=${auth.ticket}`,
        ...(method !== "GET" ? { CSRFPreventionToken: auth.csrf } : {}),
      },
      body,
      timeoutMs
    );
    return res.data;
  } catch (err) {
    const status = (err as { status?: number })?.status;
    if (status === 401) {
      cachedTicket = null;
      auth = await getTicketAuth();
      const retry = await rawProxmoxHttp<T>(
        method,
        apiPath,
        {
          Cookie: `PVEAuthCookie=${auth.ticket}`,
          ...(method !== "GET" ? { CSRFPreventionToken: auth.csrf } : {}),
        },
        body,
        timeoutMs
      );
      return retry.data;
    }
    throw err;
  }
}

async function waitForProxmoxTask(node: string, upid: string, maxWaitMs = 90_000): Promise<void> {
  if (!upid || typeof upid !== "string" || !upid.startsWith("UPID:")) return;
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const status = await proxmoxRequest<{ status: string; exitstatus?: string }>(
      "GET",
      `/nodes/${encodeURIComponent(node)}/tasks/${encodeURIComponent(upid)}/status`
    );
    if (status.status === "stopped") {
      if (status.exitstatus && status.exitstatus !== "OK") {
        throw new Error(`Proxmox task failed: ${status.exitstatus}`);
      }
      return;
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("Proxmox clone task timed out");
}

export async function getProxmoxClusterNodes(): Promise<ProxmoxNodeInfo[]> {
  const nodes = await proxmoxRequest<ProxmoxNodeInfo[]>("GET", "/nodes");
  return Array.isArray(nodes) ? nodes : [];
}

export async function getProxmoxClusterVms(): Promise<ProxmoxVmResource[]> {
  const vms = await proxmoxRequest<ProxmoxVmResource[]>("GET", "/cluster/resources?type=vm");
  return Array.isArray(vms) ? vms : [];
}

export async function pickBestClusterNode(): Promise<string> {
  const override = process.env.PROXMOX_NODE?.trim();
  if (override) return override;

  const nodes = await getProxmoxClusterNodes();
  const online = nodes.filter((n) => n.status === "online");
  if (online.length === 0) {
    throw new Error("No online Proxmox cluster nodes found");
  }

  online.sort((a, b) => (a.cpu ?? 0) - (b.cpu ?? 0));
  return online[0].node;
}

export async function provisionProxmoxVm(params: {
  hostname: string;
  vcpu: number;
  ramGb: number;
}): Promise<{ node: string; vmid: number }> {
  const node = await pickBestClusterNode();
  const templateVmid = Number(process.env.PROXMOX_TEMPLATE_VMID || "1000");
  const nextIdRaw = await proxmoxRequest<string | number>("GET", "/cluster/nextid");
  const vmid = Number(nextIdRaw);

  const cloneUpid = await proxmoxRequest<string>(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${templateVmid}/clone`,
    {
      newid: vmid,
      name: params.hostname,
      full: 1,
    },
    120_000
  );
  await waitForProxmoxTask(node, cloneUpid);

  await proxmoxRequest(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/config`,
    {
      cores: params.vcpu,
      memory: params.ramGb * 1024,
    },
    30_000
  );

  await proxmoxRequest(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/start`,
    undefined,
    30_000
  );

  return { node, vmid };
}

export async function startProxmoxCloneAsync(params: {
  hostname: string;
}): Promise<{ node: string; vmid: number; upid: string }> {
  const node = await pickBestClusterNode();
  const templateVmid = Number(process.env.PROXMOX_TEMPLATE_VMID || "1000");
  const nextIdRaw = await proxmoxRequest<string | number>("GET", "/cluster/nextid");
  const vmid = Number(nextIdRaw);

  const upid = await proxmoxRequest<string>(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${templateVmid}/clone`,
    {
      newid: vmid,
      name: params.hostname,
      full: 1,
    },
    30_000
  );

  return { node, vmid, upid };
}

export async function finalizeProxmoxVmIfReady(
  node: string,
  vmid: number,
  specs: { vcpu: number; ramGb: number }
): Promise<{ ready: boolean }> {
  const current = await proxmoxRequest<{ status: string; lock?: string }>(
    "GET",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/current`
  );

  if (current.lock === "clone") {
    return { ready: false };
  }

  if (current.status === "running") {
    return { ready: true };
  }

  await proxmoxRequest(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/config`,
    {
      cores: specs.vcpu,
      memory: specs.ramGb * 1024,
    },
    30_000
  );

  await proxmoxRequest(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/start`,
    undefined,
    30_000
  );

  return { ready: true };
}

export async function controlProxmoxVm(
  node: string,
  vmid: number,
  action: "start" | "stop" | "restart"
) {
  const endpointAction =
    action === "stop" ? "shutdown" : action === "restart" ? "reboot" : "start";
  return proxmoxRequest(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/${endpointAction}`
  );
}

export async function getProxmoxVmMetrics(node: string, vmid: number) {
  return proxmoxRequest<{
    cpu: number;
    mem: number;
    maxmem: number;
    disk: number;
    maxdisk: number;
    netin: number;
    netout: number;
    status: string;
    uptime: number;
  }>("GET", `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/current`);
}

export async function createProxmoxVncProxy(node: string, vmid: number) {
  return proxmoxRequest<{ ticket: string; port: string; cert: string; user: string }>(
    "POST",
    `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/vncproxy`,
    { websocket: 1 }
  );
}

export async function getProxmoxVmIp(node: string, vmid: number): Promise<string | null> {
  try {
    const res = await proxmoxRequest<{
      result?: Array<{
        name?: string;
        "ip-addresses"?: Array<{ "ip-address"?: string; "ip-address-type"?: string }>;
      }>;
    }>(
      "GET",
      `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/agent/network-get-interfaces`
    );

    const ifaces = res?.result ?? [];
    for (const iface of ifaces) {
      if (iface.name === "lo") continue;
      for (const addr of iface["ip-addresses"] ?? []) {
        if (
          addr["ip-address-type"] === "ipv4" &&
          addr["ip-address"] &&
          !addr["ip-address"].startsWith("127.")
        ) {
          return addr["ip-address"];
        }
      }
    }
    return null;
  } catch {
    return null;
  }
}
