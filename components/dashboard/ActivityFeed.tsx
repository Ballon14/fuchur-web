"use client";

import { Activity, Server, CreditCard, LifeBuoy } from "lucide-react";
import { formatDate } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  type: "server" | "invoice" | "ticket";
  title: string;
  subtitle: string;
  timestamp: string;
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  const iconMap = {
    server: { icon: Server, color: "text-indigo-400 bg-indigo-500/15" },
    invoice: { icon: CreditCard, color: "text-emerald-400 bg-emerald-500/15" },
    ticket: { icon: LifeBuoy, color: "text-cyan-400 bg-cyan-500/15" },
  };

  return (
    <div className="glass rounded-2xl border border-white/[0.08] p-6">
      <div className="flex items-center gap-2 mb-5">
        <Activity size={16} className="text-indigo-400" />
        <h2 className="text-white font-semibold text-sm">Recent Activity</h2>
      </div>

      {items.length === 0 ? (
        <p className="text-zinc-500 text-xs py-6 text-center">
          No recent infrastructure events yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const { icon: Icon, color } = iconMap[item.type];
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{item.title}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <span className="text-[11px] text-zinc-600 shrink-0">
                  {formatDate(item.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
