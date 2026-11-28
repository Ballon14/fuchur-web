import { Navbar } from "@/components/layout/Navbar";
import { ReactNode } from "react";

export default function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#030712]">
      <Navbar />
      {children}
    </div>
  );
}
