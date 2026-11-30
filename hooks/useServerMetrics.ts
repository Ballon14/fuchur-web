"use client";

import { useEffect, useState } from "react";
import type { ServerMetricRow } from "@/types/database.types";

export function useServerMetrics(serverId: string, isRunning = true) {
  const [metrics, setMetrics] = useState<ServerMetricRow[]>([]);
  const [source, setSource] = useState<"proxmox" | "supabase">("supabase");
  const [loading, setLoading] = useState(Boolean(serverId));

  useEffect(() => {
    if (!serverId) return;
    let cancelled = false;

    const load = () => {
      fetch(`/api/servers/${serverId}/metrics`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !data) return;
          if (Array.isArray(data.metrics)) {
            setMetrics(data.metrics);
          }
          if (data.source === "proxmox" || data.source === "supabase") {
            setSource(data.source);
          }
          setLoading(false);
        })
        .catch(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();
    if (!isRunning) {
      return () => {
        cancelled = true;
      };
    }

    const interval = setInterval(load, 4000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [serverId, isRunning]);

  return { metrics, loading, source };
}
