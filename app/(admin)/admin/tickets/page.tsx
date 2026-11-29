"use client";

import { useState } from "react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { AdminTicketsView } from "@/components/admin/AdminTicketsView";
import { useAdminData } from "@/hooks/useAdminData";

export default function AdminTicketsPage() {
  const { loading, forbidden, dbWarning, tickets, setTickets } = useAdminData();
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <AdminGuardShell
      loading={loading}
      forbidden={forbidden}
      dbWarning={dbWarning}
      notice={notice}
      title="Ticket Desk"
      subtitle={`Kelola dan balas tiket support pelanggan (${tickets.length} total tiket).`}
    >
      <AdminTicketsView
        tickets={tickets}
        onTicketUpdated={(updated) =>
          setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
        }
        onNotice={(msg) => setNotice(msg)}
      />
    </AdminGuardShell>
  );
}
