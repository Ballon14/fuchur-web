"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "fuchur_visitor_sid";

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    let sid = window.sessionStorage.getItem(STORAGE_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(STORAGE_KEY, sid);
    }
    return sid;
  } catch {
    return "";
  }
}

export function VisitorTracker() {
  const pathname = usePathname() || "/";
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    if (!sid) return;

    fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sid, path: pathname, isNavigation: true }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const sid = getOrCreateSessionId();
    if (!sid) return;

    const sendHeartbeat = () => {
      if (document.visibilityState !== "visible") return;
      fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sid,
          path: pathnameRef.current,
          isNavigation: false,
        }),
        keepalive: true,
      }).catch(() => {});
    };

    const timer = setInterval(sendHeartbeat, 20_000);
    document.addEventListener("visibilitychange", sendHeartbeat);

    const handlePageHide = () => {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          "/api/visitors?leave=1",
          JSON.stringify({ sessionId: sid, leave: true })
        );
      }
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sendHeartbeat);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  return null;
}
