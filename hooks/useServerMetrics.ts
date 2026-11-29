"use client";

import { useEffect, useState } from "react";
import { useSession } from "@clerk/nextjs";
import { createClient, getSupabaseEnv } from "@/lib/supabase/client";
import type { ServerMetricRow } from "@/types/database.types";

export function useServerMetrics(serverId: string, isRunning = true) {
  const { session } = useSession();
  const [metrics, setMetrics] = useState<ServerMetricRow[]>([]);
  const [loading, setLoading] = useState(
    () => Boolean(serverId && getSupabaseEnv().isConfigured)
  );

  useEffect(() => {
    const { isConfigured } = getSupabaseEnv();
    if (!isConfigured || !serverId) return;

    const supabase = createClient(async () => (await session?.getToken()) ?? null);
    let mounted = true;

    supabase
      .from("server_metrics")
      .select("*")
      .eq("server_id", serverId)
      .order("recorded_at", { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (!mounted) return;
        setMetrics(data ? [...data].reverse() : []);
        setLoading(false);
      });

    const channel = supabase
      .channel(`metrics:${serverId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "server_metrics",
          filter: `server_id=eq.${serverId}`,
        },
        (payload) => {
          setMetrics((prev) => [...prev.slice(-29), payload.new as ServerMetricRow]);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [serverId, session]);

  useEffect(() => {
    if (!isRunning || loading) return;
    const interval = setInterval(() => {
      setMetrics((prev) => {
        const last = prev[prev.length - 1];
        const baseCpu = Number(last?.cpu_percent ?? 28);
        const baseRam = Number(last?.ram_percent ?? 44);
        const baseDisk = Number(last?.disk_percent ?? 22);

        const nextPoint: ServerMetricRow = {
          id: Date.now(),
          server_id: serverId,
          recorded_at: new Date().toISOString(),
          cpu_percent: Number(
            Math.max(4, Math.min(95, baseCpu + (Math.random() - 0.48) * 9)).toFixed(1)
          ),
          ram_percent: Number(
            Math.max(15, Math.min(92, baseRam + (Math.random() - 0.5) * 4)).toFixed(1)
          ),
          disk_percent: baseDisk,
          bandwidth_in: Math.floor(150_000 + Math.random() * 600_000),
          bandwidth_out: Math.floor(120_000 + Math.random() * 480_000),
        };
        return [...prev.slice(-29), nextPoint];
      });
    }, 3500);

    return () => clearInterval(interval);
  }, [isRunning, loading, serverId]);

  return { metrics, loading };
}
