import fs from "fs";
import path from "path";
import crypto from "crypto";
import { WebSocketServer } from "ws";
import { Client } from "ssh2";

// Load .env without external dependencies
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.SSH_BRIDGE_PORT || 3001);
const SECRET =
  process.env.CONSOLE_TOKEN_SECRET ||
  process.env.CLERK_SECRET_KEY ||
  "fuchurcloud-dev-console-secret";

function verifyToken(token) {
  const parts = String(token || "").split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(encoded).digest("base64url");
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function connectSshWithFallback({ host, users, password }) {
  return new Promise((resolve, reject) => {
    let idx = 0;

    const tryNext = () => {
      if (idx >= users.length) {
        reject(new Error("SSH authentication failed for all configured users"));
        return;
      }
      const username = users[idx++];
      const conn = new Client();

      conn
        .on("ready", () => resolve({ conn, username }))
        .on("error", () => {
          tryNext();
        })
        .connect({
          host,
          port: 22,
          username,
          password,
          readyTimeout: 8000,
          keepaliveInterval: 15000,
          keepaliveCountMax: 6,
        });
    };

    tryNext();
  });
}

const wss = new WebSocketServer({ port: PORT });

console.log(`[FuchurCloud SSH Bridge] Listening on ws://localhost:${PORT}`);

wss.on("connection", async (ws, req) => {
  const reqUrl = new URL(req.url || "/", `http://localhost:${PORT}`);
  const token = reqUrl.searchParams.get("token");
  const payload = verifyToken(token);

  if (!payload || !payload.ipAddress) {
    ws.send("\r\n\x1b[31m✗ Invalid or expired console token / missing VM IP.\x1b[0m\r\n");
    ws.close();
    return;
  }

  const primaryUser = (process.env.PROXMOX_VM_SSH_USER || "root").trim();
  const password = (process.env.PROXMOX_VM_SSH_PASSWORD || "iqbal").trim();
  const users = primaryUser === "root" ? ["root", "iqbal"] : [primaryUser, "root"];

  let sshConn = null;
  let sshStream = null;

  const wsHeartbeat = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.ping();
    }
  }, 25_000);

  try {
    const { conn, username } = await connectSshWithFallback({
      host: payload.ipAddress,
      users,
      password,
    });
    sshConn = conn;

    conn.shell({ term: "xterm-256color", cols: 120, rows: 30 }, (err, stream) => {
      if (err) {
        ws.send(`\r\n\x1b[31m✗ Failed to open PTY shell: ${err.message}\x1b[0m\r\n`);
        conn.end();
        ws.close();
        return;
      }

      sshStream = stream;
      ws.send(`\x1b[32m✓ Interactive PTY SSH connected (${username}@${payload.ipAddress}:22)\x1b[0m\r\n`);

      stream.on("data", (chunk) => {
        if (ws.readyState === ws.OPEN) {
          ws.send(chunk.toString("utf8"));
        }
      });

      stream.on("close", () => {
        conn.end();
        if (ws.readyState === ws.OPEN) ws.close();
      });
    });

    ws.on("message", (msg) => {
      const str = msg.toString("utf8");
      if (str.startsWith('{"type":"resize"')) {
        try {
          const { cols, rows } = JSON.parse(str);
          if (sshStream && cols > 0 && rows > 0) {
            sshStream.setWindow(rows, cols, 0, 0);
          }
          return;
        } catch {
          // treat as regular input if JSON parse fails
        }
      }
      if (sshStream) {
        sshStream.write(str);
      }
    });

    ws.on("close", () => {
      clearInterval(wsHeartbeat);
      sshStream?.close();
      sshConn?.end();
    });
  } catch (err) {
    clearInterval(wsHeartbeat);
    ws.send(
      `\r\n\x1b[31m✗ SSH connection failed to ${payload.ipAddress}:22 — ${
        err instanceof Error ? err.message : "Unknown error"
      }\x1b[0m\r\n`
    );
    ws.close();
  }
});
