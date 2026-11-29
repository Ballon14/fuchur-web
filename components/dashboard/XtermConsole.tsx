"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw, Terminal as TerminalIcon } from "lucide-react";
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
}

export function XtermConsole({
  serverId,
  hostname,
  ipAddress,
  os,
  vcpu,
  ramGb,
  storageGb,
  location,
}: XtermConsoleProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<"connecting" | "wss" | "shell">("connecting");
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

      term.writeln("\x1b[36mFuchurCloud WebSSH (xterm.js)\x1b[0m — Purworejo Datacenter");
      term.writeln(`\x1b[90mTarget: root@${ipAddress ?? hostname} (${os ?? "Ubuntu 24.04 LTS"})\x1b[0m`);

      // Try live WebSocket SSH bridge if configured
      try {
        const res = await fetch(`/api/servers/${serverId}/console-token`, { method: "POST" });
        const data = res.ok ? await res.json() : null;

        if (!disposed && data?.wsUrl && data?.token) {
          const separator = data.wsUrl.includes("?") ? "&" : "?";
          ws = new WebSocket(`${data.wsUrl}${separator}token=${encodeURIComponent(data.token)}`);

          ws.onopen = () => {
            if (disposed) return;
            setMode("wss");
            term.writeln("\x1b[32m✓ Connected to live SSH WebSocket bridge\x1b[0m\r\n");
            ws?.send(JSON.stringify({ type: "resize", cols: term.cols, rows: term.rows }));
          };

          ws.onmessage = (evt) => {
            if (typeof evt.data === "string") {
              term.write(evt.data);
            }
          };

          ws.onerror = () => {
            if (!disposed) {
              term.writeln("\r\n\x1b[31m✗ WebSocket connection error.\x1b[0m");
            }
          };

          ws.onclose = () => {
            if (!disposed) {
              term.writeln("\r\n\x1b[33mSession closed. Click Reconnect to open a new session.\x1b[0m");
            }
          };

          term.onData((chunk) => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              ws.send(chunk);
            }
          });
          return;
        }
      } catch {
        // Fallback to built-in interactive xterm shell
      }

      if (disposed) return;
      setMode("shell");

      const prompt = () => `\x1b[35mroot@${hostname}\x1b[0m:\x1b[34m~\x1b[0m# `;
      term.writeln("\x1b[33mMode: Interactive xterm.js Shell\x1b[90m (set NEXT_PUBLIC_SSH_WS_URL for live SSH bridge)\x1b[0m");
      term.writeln("\x1b[90mKetik 'help' untuk daftar perintah.\x1b[0m\r\n");
      term.write(prompt());

      let buffer = "";
      const history: string[] = [];
      let historyIdx = -1;

      const runCommand = (raw: string) => {
        const cmd = raw.trim();
        if (!cmd) return;
        history.unshift(cmd);
        historyIdx = -1;

        if (cmd === "clear") {
          term.clear();
          return;
        }

        const out = (() => {
          if (cmd === "help") {
            return [
              "\x1b[36mAvailable commands:\x1b[0m",
              "  help       Tampilkan daftar perintah",
              "  uname -a   Info kernel Linux",
              "  uptime     Waktu aktif server",
              "  df -h      Penggunaan disk NVMe",
              "  free -h    Penggunaan memori RAM",
              "  ip a       Informasi IP server",
              "  whoami     User aktif",
              "  hostname   Hostname server",
              "  clear      Bersihkan layar",
            ].join("\r\n");
          }
          if (cmd === "uname -a") {
            return `Linux ${hostname} 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux`;
          }
          if (cmd === "uptime") {
            return ` 23:45:12 up 14 days,  3:21,  1 user,  load average: 0.14, 0.18, 0.12`;
          }
          if (cmd === "df -h") {
            return [
              "Filesystem      Size  Used Avail Use% Mounted on",
              `/dev/vda1       ${storageGb ?? 80}G   14G   ${Math.max(1, (storageGb ?? 80) - 14)}G  18% /`,
            ].join("\r\n");
          }
          if (cmd === "free -h") {
            const totalGb = ramGb ?? 4;
            return [
              "               total        used        free      shared  buff/cache   available",
              `Mem:           ${totalGb}.0Gi       1.4Gi       ${(totalGb - 1.4).toFixed(1)}Gi       0.0Gi       0.6Gi       ${(totalGb - 1.4).toFixed(1)}Gi`,
            ].join("\r\n");
          }
          if (cmd === "ip a") {
            return `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>\r\n    inet ${ipAddress ?? "103.145.22.10"}/24 scope global eth0 (${location ?? "Purworejo (ID-PWR1)"})`;
          }
          if (cmd === "whoami") return "root";
          if (cmd === "hostname") return hostname;
          if (cmd === "nproc") return String(vcpu ?? 2);
          return `\x1b[31mbash: ${cmd}: command not found\x1b[0m (ketik 'help')`;
        })();

        term.writeln(out);
      };

      term.onData((data) => {
        if (data === "\r") {
          term.write("\r\n");
          runCommand(buffer);
          buffer = "";
          term.write(prompt());
          return;
        }
        if (data === "\u0003") {
          // Ctrl+C
          buffer = "";
          term.write("^C\r\n" + prompt());
          return;
        }
        if (data === "\u000c") {
          // Ctrl+L
          term.clear();
          term.write(prompt() + buffer);
          return;
        }
        if (data === "\u007f") {
          // Backspace
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            term.write("\b \b");
          }
          return;
        }
        if (data === "\x1b[A") {
          // Up arrow
          if (historyIdx + 1 < history.length) {
            historyIdx++;
            const nextCmd = history[historyIdx];
            term.write("\r\x1b[K" + prompt() + nextCmd);
            buffer = nextCmd;
          }
          return;
        }
        if (data === "\x1b[B") {
          // Down arrow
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
  }, [serverId, hostname, ipAddress, os, vcpu, ramGb, storageGb, location, reconnectSeed]);

  return (
    <div className="glass rounded-2xl border border-white/[0.08] overflow-hidden">
      <div className="px-4 py-3 bg-[#090d16] border-b border-white/[0.06] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3 h-3 rounded-full bg-rose-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-amber-500/80 shrink-0" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 shrink-0" />
          <TerminalIcon size={13} className="text-violet-400 ml-2 shrink-0" />
          <span className="text-xs font-mono text-zinc-400 truncate">
            ssh root@{ipAddress ?? hostname}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border ${
              mode === "wss"
                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                : mode === "connecting"
                ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                : "bg-violet-500/15 text-violet-300 border-violet-500/30"
            }`}
          >
            {mode === "wss"
              ? "LIVE SSH"
              : mode === "connecting"
              ? "CONNECTING"
              : "XTERM.JS"}
          </span>
          <button
            type="button"
            onClick={() => setReconnectSeed((n) => n + 1)}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 hover:text-white cursor-pointer transition-colors"
          >
            <RotateCw size={11} />
            Reconnect
          </button>
        </div>
      </div>

      <div ref={containerRef} className="h-[380px] w-full bg-[#02050d] p-2" />
    </div>
  );
}
