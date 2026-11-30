"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

interface VisitorSnapshot {
  onlineCount: number;
  totalVisits: number;
}

export function VisitorCounterBadge() {
  const [stats, setStats] = useState<VisitorSnapshot | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      fetch("/api/visitors")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!cancelled && data && typeof data.totalVisits === "number") {
            setStats({
              onlineCount: data.onlineCount ?? 0,
              totalVisits: data.totalVisits,
            });
          }
        })
        .catch(() => {});
    };

    const handleEvent = (e: Event) => {
      const detail = (e as CustomEvent<VisitorSnapshot>).detail;
      if (detail && typeof detail.totalVisits === "number") {
        setStats({
          onlineCount: detail.onlineCount ?? 0,
          totalVisits: detail.totalVisits,
        });
      }
    };

    load();
    const timer = setInterval(load, 15_000);
    window.addEventListener("fuchur:visitor-stats", handleEvent);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("fuchur:visitor-stats", handleEvent);
    };
  }, []);

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs text-zinc-400">
      <Eye size={13} className="text-cyan-400" />
      <span>
        Total Kunjungan:{" "}
        <strong className="text-white font-semibold">
          {stats ? stats.totalVisits.toLocaleString("id-ID") : "—"}
        </strong>
      </span>
      {stats && stats.onlineCount > 0 && (
        <span className="text-[11px] text-cyan-400 font-medium">
          · {stats.onlineCount} online
        </span>
      )}
    </div>
  );
}
