import { create } from "zustand";

interface CartState {
  planSlug: string;
  billingCycle: "monthly" | "yearly";
  os: string;
  location: string;
  hostname: string;
  setConfig: (partial: Partial<Omit<CartState, "setConfig" | "reset">>) => void;
  reset: () => void;
}

const DEFAULT_STATE = {
  planSlug: "vps-pro",
  billingCycle: "monthly" as const,
  os: "Ubuntu 24.04 LTS",
  location: "Singapore",
  hostname: "fuchur-pro-01",
};

export const useCartStore = create<CartState>((set) => ({
  ...DEFAULT_STATE,
  setConfig: (partial) => set((state) => ({ ...state, ...partial })),
  reset: () => set(DEFAULT_STATE),
}));
