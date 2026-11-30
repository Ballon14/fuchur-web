"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Maximize2, Minimize2, RotateCw, Terminal as TerminalIcon } from "lucide-react";
import "@xterm/xterm/css/xterm.css";

interface XtermConsoleProps {
  serverId: string;
  hostname: string;
  ipAddress: string | null;
  os: string | null;
  vcpu: number | null;
  ramGb: number | null;
  storageGb: number | null;
  location: string | null;
  fullPage?: boolean;
  onIpResolved?: (ip: string) => void;
}

export function XtermConsole({
  serverId,
  hostname,
  ipAddress,
  os,
  fullPage = false,
  onIpResolved,
}: XtermConsoleProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onIpResolvedRef = useRef(onIpResolved);
  const metaRef = useRef({ hostname, ipAddress, os });
  useEffect(() => {
    onIpResolvedRef.current = onIpResolved;
  }, [onIpResolved]);
  useEffect(() => {
    metaRef.current = { hostname, ipAddress, os };
  }, [hostname, ipAddress, os]);
  const [mode, setMode] = useState<"connecting" | "wss" | "ssh" | "error">("connecting");
  const [activeIp, setActiveIp] = useState<string | null>(ipAddress);
  const [activeUser, setActiveUser] = useState<string>("root");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reconnectSeed, setReconnectSeed] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let disposed = false;
    let ws: WebSocket | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let termInstance: import("@xterm/xterm").Terminal | null = null;

    async function initTerminal() {
      const [{ Terminal }, { FitAddon }] = await Promise.all([
        import("@xterm/xterm"),
        import("@xterm/addon-fit"),
      ]);
      if (disposed || !el) return;

      const term = new Terminal({
        cursorBlink: true,
        fontSize: 13,
        lineHeight: 1.35,
        fontFamily: '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
        theme: {
          background: "#02050d",
          foreground: "#e4e4e7",
          cursor: "#8b5cf6",
          selectionBackground: "rgba(139,92,246,0.35)",
          black: "#18181b",
          red: "#fb7185",
          green: "#34d399",
          yellow: "#fbbf24",
          blue: "#60a5fa",
          magenta: "#c084fc",
          cyan: "#22d3ee",
          white: "#f4f4f5",
        },
      });

      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(el);
      fitAddon.fit();
      termInstance = term;

      resizeObserver = new ResizeObserver(() => {
        try {
          fitAddon.fit();
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "resize", cols: term.cols, rows: term.rows }));
          }
        } catch {
          // ignore resize during unmount
        }
      });
      resizeObserver.observe(el);

      const { hostname: curHostname, ipAddress: curIp, os: curOs } = metaRef.current;
      term.writeln("\x1b[36mFuchurCloud WebSSH (xterm.js)\x1b[0m — Purworejo Datacenter");
      term.writeln(`\x1b[90mTarget: ${curHostname} (${curOs ?? "Debian / Ubuntu"})\x1b[0m`);
      if (curIp) setActiveIp(curIp);

      // 1. Try live WebSocket SSH PTY bridge if NEXT_PUBLIC_SSH_WS_URL is configured
      try {
        const res = await fetch(`/api/servers/${serverId}/console-token`, { method: "POST" });
        const data = res.ok ? await res.json() : null;

        if (!disposed && data?.ipAddress) {
          setActiveIp(data.ipAddress);
          onIpResolvedRef.current?.(data.ipAddress);
        }

        if (!disposed && data?.wsUrl && data?.token) {
          const separator = data.wsUrl.includes("?") ? "&" : "?";
          const connected = await new Promise<boolean>((resolve) => {
            const sock = new WebSocket(
              `${data.wsUrl}${separator}token=${encodeURIComponent(data.token)}`
            );
            let opened = false;
            const timer = setTimeout(() => {
              if (!opened) {
                sock.close();
                resolve(false);
              }
            }, 3000);

            sock.onopen = () => {
              opened = true;
              clearTimeout(timer);
              if (disposed) {
                sock.close();
                resolve(false);
                return;
              }
              ws = sock;
              setMode("wss");
              sock.send(JSON.stringify({ type: "resize", cols: term.cols, rows: term.rows }));
              sock.onmessage = (evt) => {
                if (typeof evt.data === "string") term.write(evt.data);
              };
              sock.onclose = () => {
                if (!disposed) {
                  term.writeln("\r\n\x1b[33mSession closed. Click Reconnect to open a new session.\x1b[0m");
                }
              };
              term.onData((chunk) => {
                if (sock.readyState === WebSocket.OPEN) sock.send(chunk);
              });
              resolve(true);
            };

            sock.onerror = () => {
              if (!opened) {
                clearTimeout(timer);
                resolve(false);
              }
            };
          });

          if (connected) return;
          if (!disposed) {
            term.writeln("\x1b[90mWebSocket bridge tidak aktif, beralih ke mode SSH Exec...\x1b[0m");
          }
        }
      } catch {
        // Continue to direct SSH exec mode
      }

      if (disposed) return;

      // 2. Direct SSH via /api/servers/[id]/exec (ssh2)
      let sshUser = "root";
      let asRoot = false;
      let cwd = "~";
      const prompt = () =>
        `\x1b[35m${asRoot ? "root" : sshUser}@${curHostname}\x1b[0m:\x1b[34m${cwd}\x1b[0m# `;

      term.writeln("\x1b[90mMenghubungkan SSH ke VM...\x1b[0m");
      try {
        const probeRes = await fetch(`/api/servers/${serverId}/exec`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command: "uname -sr && hostname" }),
        });
        const probeData = await probeRes.json();
        if (disposed) return;

        if (probeRes.ok) {
          setMode("ssh");
          if (probeData.ipAddress) {
            setActiveIp(probeData.ipAddress);
            onIpResolvedRef.current?.(probeData.ipAddress);
          }
          if (probeData.username) {
            sshUser = probeData.username;
            setActiveUser(probeData.username);
          }
          term.writeln(
            `\x1b[32m✓ SSH terhubung ke ${sshUser}@${probeData.ipAddress ?? curHostname}:22\x1b[0m`
          );
          if (probeData.stdout) {
            term.writeln(`\x1b[90m${String(probeData.stdout).trim().replace(/\n/g, " · ")}\x1b[0m`);
          }
          term.writeln("");
        } else {
          setMode("error");
          term.writeln(`\x1b[33m! ${probeData.error ?? "SSH belum siap"}\x1b[0m`);
          term.writeln(
            "\x1b[90mAnda tetap bisa mengetik perintah atau klik Reconnect setelah VM selesai boot.\x1b[0m\r\n"
          );
        }
      } catch {
        if (!disposed) {
          setMode("error");
          term.writeln("\x1b[31m✗ Gagal menghubungi endpoint SSH.\x1b[0m\r\n");
        }
      }

      term.write(prompt());

      let buffer = "";
      let busy = false;
      const history: string[] = [];
      let historyIdx = -1;

      const executeRemote = async (raw: string) => {
        const cmd = raw.trim();
        if (!cmd) {
          term.write(prompt());
          return;
        }
        history.unshift(cmd);
        historyIdx = -1;

        if (cmd === "clear") {
          term.clear();
          term.write(prompt());
          return;
        }

        if (cmd.startsWith("cd ")) {
          const targetDir = cmd.slice(3).trim();
          cwd = targetDir || "~";
          term.write(prompt());
          return;
        }

        if (cmd === "sudo su" || cmd === "sudo -i" || cmd === "sudo -s") {
          asRoot = true;
          term.writeln("\x1b[32mSwitched to root privileges (sudo mode active).\x1b[0m");
          term.write(prompt());
          return;
        }

        if (cmd === "exit" && asRoot) {
          asRoot = false;
          term.writeln("logout");
          term.write(prompt());
          return;
        }

        busy = true;
        const baseCmd = asRoot && !cmd.startsWith("sudo ") ? `sudo ${cmd}` : cmd;
        const fullCmd = cwd !== "~" ? `cd ${JSON.stringify(cwd)} && ${baseCmd}` : baseCmd;
        try {
          const res = await fetch(`/api/servers/${serverId}/exec`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ command: fullCmd }),
          });
          const data = await res.json();
          if (res.ok) {
            setMode("ssh");
            if (data.ipAddress) {
              setActiveIp(data.ipAddress);
              onIpResolvedRef.current?.(data.ipAddress);
            }
            if (data.stdout) {
              term.write(String(data.stdout).replace(/\r?\n/g, "\r\n"));
              if (!String(data.stdout).endsWith("\n")) term.write("\r\n");
            }
            if (data.stderr) {
              term.write(`\x1b[31m${String(data.stderr).replace(/\r?\n/g, "\r\n")}\x1b[0m`);
              if (!String(data.stderr).endsWith("\n")) term.write("\r\n");
            }
          } else {
            term.writeln(`\x1b[31m${data.error ?? "SSH execution failed"}\x1b[0m`);
          }
        } catch {
          term.writeln("\x1b[31mNetwork error saat menjalankan perintah SSH.\x1b[0m");
        } finally {
          busy = false;
          if (!disposed) term.write(prompt());
        }
      };

      term.onData((data) => {
        if (busy) return;
        if (data === "\r") {
          term.write("\r\n");
          const toRun = buffer;
          buffer = "";
          executeRemote(toRun);
          return;
        }
        if (data === "\u0003") {
          buffer = "";
          term.write("^C\r\n" + prompt());
          return;
        }
        if (data === "\u000c") {
          term.clear();
          term.write(prompt() + buffer);
          return;
        }
        if (data === "\u007f") {
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            term.write("\b \b");
          }
          return;
        }
        if (data === "\x1b[A") {
          if (historyIdx + 1 < history.length) {
            historyIdx++;
            const nextCmd = history[historyIdx];
            term.write("\r\x1b[K" + prompt() + nextCmd);
            buffer = nextCmd;
          }
          return;
        }
        if (data === "\x1b[B") {
          if (historyIdx > 0) {
            historyIdx--;
            const nextCmd = history[historyIdx];
            term.write("\r\x1b[K" + prompt() + nextCmd);
            buffer = nextCmd;
          } else {
            historyIdx = -1;
            term.write("\r\x1b[K" + prompt());
            buffer = "";
          }
          return;
        }
        if (data >= " ") {
          buffer += data;
          term.write(data);
        }
      });
    }

    initTerminal();

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      ws?.close();
      termInstance?.dispose();
    };
  }, [serverId, reconnectSeed]);

  const expanded = fullPage || isFullscreen;

  return (
    <div
      className={
        expanded
          ? "fixed inset-0 z-50 flex flex-col bg-[#02050d]"
          : "glass rounded-2xl border border-white/[0.08] overflow-hidden flex flex-col"
      }
    >
      <div className="px-4 py-3 bg-[#090d16] border-b border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3 h-3 rounded-full bg-rose-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 shrink-0" />
          <TerminalIcon size={13} className="text-violet-400 ml-2 shrink-0" />
          <span className="text-xs font-mono text-zinc-400 truncate">
            ssh {activeUser}@{activeIp ?? hostname}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
              mode === "wss" || mode === "ssh"
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : mode === "connecting"
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-rose-500/15 text-rose-300 border-rose-500/30"
            }`}
          >
            {mode === "wss"
              ? "LIVE WSS"
              : mode === "ssh"
              ? "SSH CONNECTED"
              : mode === "connecting"
              ? "CONNECTING"
              : "SSH WAITING"}
          </span>
          <button
            type="button"
            onClick={() => setReconnectSeed((n) => n + 1)}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white cursor-pointer transition-colors"
          >
            <RotateCw size={11} />
            Reconnect
          </button>
          {!fullPage && (
            <>
              <Link
                href={`/console/${serverId}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Buka Console di Tab Baru"
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white transition-colors"
              >
                <ExternalLink size={11} />
                <span className="hidden sm:inline">Tab Baru</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen((v) => !v);
                  setTimeout(() => window.dispatchEvent(new Event("resize")), 50);
                }}
                title={isFullscreen ? "Keluar Fullscreen" : "Buka 1 Layar Penuh"}
                className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-violet-600/20 hover:bg-violet-600/35 border border-violet-500/30 text-violet-200 hover:text-white cursor-pointer transition-colors"
              >
                {isFullscreen ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                <span className="hidden sm:inline">
                  {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      <div
        ref={containerRef}
        className={
          expanded
            ? "flex-1 w-full bg-[#02050d] p-3 overflow-hidden"
            : "h-[65vh] min-h-[520px] w-full bg-[#02050d] p-2 overflow-hidden"
        }
      />
    </div>
  );
}
