import Link from "next/link";
import { Zap, Mail } from "lucide-react";
import { VisitorCounterBadge } from "@/components/analytics/VisitorCounterBadge";

const FOOTER_LINKS = {
  Products: [
    { label: "VPS Hosting", href: "/pricing" },
    { label: "Features", href: "/features" },
    { label: "Global Network", href: "/features" },
    { label: "Enterprise", href: "/contact" },
  ],
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Contact", href: "/contact" },
    { label: "Console", href: "/dashboard" },
  ],
  Support: [
    { label: "Support Tickets", href: "/dashboard/support" },
    { label: "Billing", href: "/dashboard/billing" },
    { label: "Servers", href: "/dashboard/servers" },
    { label: "Contact Sales", href: "/contact" },
  ],
  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
    { label: "Dashboard", href: "/dashboard" },
    { label: "Settings", href: "/dashboard/settings" },
  ],
};

const SOCIALS = [
  { icon: Mail, href: "#", label: "Email" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#060b14]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold text-white text-lg">
                Fuchur<span className="text-gradient">Cloud</span>
              </span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed mb-6 max-w-xs">
              High-performance VPS hosting with global infrastructure, NVMe SSDs,
              and enterprise-grade security.
            </p>
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-8 h-8 rounded-lg glass border border-white/[0.08] flex items-center justify-center text-zinc-500 hover:text-white hover:border-indigo-500/40 transition-all"
                >
                  <Icon size={15} />
                </Link>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-white font-semibold text-sm mb-4">{category}</h3>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-600 text-sm">
            &copy; {new Date().getFullYear()} FuchurCloud. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <VisitorCounterBadge />
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs text-zinc-500">All systems operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
