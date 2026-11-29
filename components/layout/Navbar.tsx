"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Zap, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Show, UserButton, useAuth as useClerkAuth } from "@clerk/nextjs";

const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminFlag, setAdminFlag] = useState(false);
  const { isSignedIn } = useClerkAuth();

  useEffect(() => {
    if (!isSignedIn) return;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setAdminFlag(Boolean(data?.isAdmin)))
      .catch(() => {});
  }, [isSignedIn]);

  const isAdmin = Boolean(isSignedIn && adminFlag);
  const consoleHref = isAdmin ? "/admin" : "/dashboard";

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="glass border-b border-white/[0.06] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)] group-hover:shadow-[0_0_30px_rgba(99,102,241,0.7)] transition-shadow">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-lg tracking-tight">
                Fuchur<span className="text-gradient">Cloud</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="px-4 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Show when="signed-in">
                <Link href={consoleHref}>
                  <motion.button
                    whileHover={{
                      scale: 1.03,
                      boxShadow: isAdmin
                        ? "0 0 20px rgba(124,58,237,0.5)"
                        : "0 0 20px rgba(99,102,241,0.5)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex items-center gap-2 text-sm font-semibold text-white px-5 py-2 rounded-lg cursor-pointer transition-all ${
                      isAdmin
                        ? "bg-gradient-to-r from-violet-600 to-indigo-600"
                        : "bg-gradient-to-r from-indigo-600 to-violet-600"
                    }`}
                  >
                    {isAdmin ? <ShieldCheck size={15} /> : <LayoutDashboard size={15} />}
                    {isAdmin ? "Admin Console" : "Console"}
                  </motion.button>
                </Link>
                <UserButton />
              </Show>

              <Show when="signed-out">
                <Link
                  href="/login"
                  className="text-sm text-zinc-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-all duration-200"
                >
                  Sign In
                </Link>
                <Link href="/pricing">
                  <motion.button
                    whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(99,102,241,0.5)" }}
                    whileTap={{ scale: 0.98 }}
                    className="text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2 rounded-lg cursor-pointer transition-all"
                  >
                    Get Started
                  </motion.button>
                </Link>
              </Show>
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-b border-white/[0.06]"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-white/5 flex flex-col gap-2">
                <Show when="signed-in">
                  <Link href={consoleHref} onClick={() => setMobileOpen(false)}>
                    <button className="w-full text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2.5 rounded-lg cursor-pointer">
                      {isAdmin ? "Open Admin Console" : "Go to Dashboard"}
                    </button>
                  </Link>
                </Show>
                <Show when="signed-out">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <button className="w-full text-sm text-zinc-400 hover:text-white px-4 py-2.5 rounded-lg hover:bg-white/5 transition-all text-left cursor-pointer">
                      Sign In
                    </button>
                  </Link>
                  <Link href="/pricing" onClick={() => setMobileOpen(false)}>
                    <button className="w-full text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2.5 rounded-lg cursor-pointer">
                      Get Started Free
                    </button>
                  </Link>
                </Show>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
