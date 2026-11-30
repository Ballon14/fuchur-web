"use client";

import { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { VisitorTracker } from "@/components/analytics/VisitorTracker";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <VisitorTracker />
      {children}
    </ToastProvider>
  );
}
