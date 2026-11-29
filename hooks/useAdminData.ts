"use client";

import { useEffect, useState } from "react";
import type { OrderRow, PlanRow, ProfileRow, ServerRow, TicketRow } from "@/types/database.types";

export type AdminCustomerProfile = ProfileRow & {
  email?: string | null;
};

export interface AdminStats {
  totalRevenue: number;
  activeServers: number;
  totalServers: number;
  totalCustomers: number;
  openTickets: number;
}

export function useAdminData() {
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [dbWarning, setDbWarning] = useState<string | null>(null);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [servers, setServers] = useState<ServerRow[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [profiles, setProfiles] = useState<AdminCustomerProfile[]>([]);

  useEffect(() => {
    fetch("/api/admin/overview")
      .then(async (res) => {
        if (res.status === 403 || res.status === 401) {
          setForbidden(true);
          setLoading(false);
          return;
        }
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = await res.json();
        setDbWarning(data.dbWarning ?? null);
        setStats(data.stats ?? null);
        setServers(data.servers ?? []);
        setOrders(data.orders ?? []);
        setTickets(data.tickets ?? []);
        setPlans(data.plans ?? []);
        setProfiles(data.profiles ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return {
    loading,
    forbidden,
    dbWarning,
    stats,
    servers,
    setServers,
    orders,
    setOrders,
    tickets,
    setTickets,
    plans,
    setPlans,
    profiles,
    setProfiles,
  };
}
