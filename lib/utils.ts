import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, currency = "IDR"): string {
  if (currency.toUpperCase() === "IDR") {
    return `Rp ${Math.round(price).toLocaleString("id-ID")}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(price);
}

export function formatRupiahNumber(price: number): string {
  return Math.round(price).toLocaleString("id-ID");
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    running: "text-emerald-400",
    active: "text-emerald-400",
    stopped: "text-zinc-400",
    provisioning: "text-amber-400",
    rebooting: "text-blue-400",
    suspended: "text-orange-400",
    error: "text-rose-400",
    terminated: "text-zinc-600",
    pending: "text-amber-400",
    processing: "text-blue-400",
    cancelled: "text-zinc-500",
    refunded: "text-zinc-500",
  };
  return map[status] ?? "text-zinc-400";
}

export function getStatusBg(status: string): string {
  const map: Record<string, string> = {
    running: "bg-emerald-500/10 border-emerald-500/20",
    active: "bg-emerald-500/10 border-emerald-500/20",
    stopped: "bg-zinc-500/10 border-zinc-500/20",
    provisioning: "bg-amber-500/10 border-amber-500/20",
    rebooting: "bg-blue-500/10 border-blue-500/20",
    suspended: "bg-orange-500/10 border-orange-500/20",
    error: "bg-rose-500/10 border-rose-500/20",
    pending: "bg-amber-500/10 border-amber-500/20",
  };
  return map[status] ?? "bg-zinc-500/10 border-zinc-500/20";
}
