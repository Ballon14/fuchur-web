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

export function isProxmoxConfigured(): boolean {
  return Boolean(
    process.env.PROXMOX_API_URL?.trim() &&
      process.env.PROXMOX_TOKEN_ID?.trim() &&
      process.env.PROXMOX_TOKEN_SECRET?.trim()
  );
}

export function parseProxmoxTarget(
  datacenter: string | null | undefined
): { node: string; vmid: number } | null {
  if (!datacenter) return null;
  const match = datacenter.match(/\[([a-zA-Z0-9_-]+):(\d+)\]/);
  if (!match) return null;
  return { node: match[1], vmid: Number(match[2]) };
}

async function proxmoxRequest<T = unknown>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  apiPath: string,
  body?: Record<string, string | number | boolean>
): Promise<T> {
  const baseUrl = process.env.PROXMOX_API_URL?.trim().replace(/\/+$/, "");
  const tokenId = process.env.PROXMOX_TOKEN_ID?.trim();
  const tokenSecret = process.env.PROXMOX_TOKEN_SECRET?.trim();

  if (!baseUrl || !tokenId || !tokenSecret) {
    throw new Error("Proxmox API credentials are not configured");
  }

  const url = new URL(`${baseUrl}/api2/json${apiPath}`);
  const payload = body
    ? new URLSearchParams(
        Object.entries(body).map(([k, v]) => [k, String(v)])
      ).toString()
    : undefined;

  const isHttps = url.protocol === "https:";
  const allowInsecure = process.env.PROXMOX_ALLOW_INSECURE_TLS === "true";

  return new Promise<T>((resolve, reject) => {
    const client = isHttps ? https : http;
    const req = client.request(
      url,
      {
        method,
        rejectUnauthorized: isHttps ? !allowInsecure : undefined,
        headers: {
          Authorization: `PVEAPIToken=${tokenId}=${tokenSecret}`,
          ...(payload
            ? {
                "Content-Type": "application/x-www-form-urlencoded",
                "Content-Length": Buffer.byteLength(payload),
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
            if ((res.statusCode ?? 500) >= 400) {
              reject(
                new Error(
                  parsed.errors
                    ? JSON.stringify(parsed.errors)
                    : `Proxmox API error ${res.statusCode}: ${raw.slice(0, 200)}`
                )
              );
              return;
            }
            resolve(parsed.data as T);
          } catch {
            reject(new Error(`Invalid Proxmox JSON response (${res.statusCode})`));
          }
        });
      }
    );

    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

export async function getProxmoxClusterNodes(): Promise<ProxmoxNodeInfo[]> {
  const nodes = await proxmoxRequest<ProxmoxNodeInfo[]>("GET", "/nodes");
  return Array.isArray(nodes) ? nodes : [];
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
  const templateVmid = Number(process.env.PROXMOX_TEMPLATE_VMID || "9000");
  const nextIdRaw = await proxmoxRequest<string | number>("GET", "/cluster/nextid");
  const vmid = Number(nextIdRaw);

  await proxmoxRequest("POST", `/nodes/${encodeURIComponent(node)}/qemu/${templateVmid}/clone`, {
    newid: vmid,
    name: params.hostname,
    full: 1,
  });

  await proxmoxRequest("POST", `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/config`, {
    cores: params.vcpu,
    memory: params.ramGb * 1024,
  });

  await proxmoxRequest("POST", `/nodes/${encodeURIComponent(node)}/qemu/${vmid}/status/start`);

  return { node, vmid };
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
