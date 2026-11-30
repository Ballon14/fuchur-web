"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { ServerRow } from "@/types/database.types";
import { XtermConsole } from "@/components/dashboard/XtermConsole";

export default function DedicatedConsolePage() {
  const params = useParams<{ id: string }>();
  const serverId = params.id;
  const [server, setServer] = useState<ServerRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/servers/${serverId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.server) setServer(data.server);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [serverId]);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#02050d] flex items-center justify-center text-sm font-mono text-zinc-400">
        Memuat console server...
      </div>
    );
  }

  if (!server) {
    return (
      <div className="h-screen w-screen bg-[#02050d] flex flex-col items-center justify-center gap-3 text-white">
        <p className="text-sm font-semibold">Server tidak ditemukan</p>
        <Link href="/dashboard/servers" className="text-xs text-indigo-400 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  return (
    <XtermConsole
      fullPage
      serverId={server.id}
      hostname={server.hostname}
      ipAddress={server.ip_address}
      os={server.os}
      vcpu={server.vcpu}
      ramGb={server.ram_gb}
      storageGb={server.storage_gb}
      location={server.location}
    />
  );
}
