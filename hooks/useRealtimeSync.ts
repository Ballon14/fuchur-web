"use client";

import { useEffect, useRef, useState } from "react";

export type RealtimeChannel =
  | "notifications"
  | "tickets"
  | "servers"
  | "orders"
  | "invoices"
  | "plans"
  | "profiles"
  | "visitors";

export type RealtimeScope = "user" | "admin";
export type RealtimeStatus = "connecting" | "live" | "reconnecting";

type Listener = (channels: RealtimeChannel[]) => void;
type StatusListener = (status: RealtimeStatus) => void;

interface HubEntry {
  es: EventSource | null;
  status: RealtimeStatus;
  listeners: Set<Listener>;
  statusListeners: Set<StatusListener>;
}

const hubs: Record<RealtimeScope, HubEntry> = {
  user: { es: null, status: "connecting", listeners: new Set(), statusListeners: new Set() },
  admin: { es: null, status: "connecting", listeners: new Set(), statusListeners: new Set() },
};

function setHubStatus(scope: RealtimeScope, status: RealtimeStatus) {
  const hub = hubs[scope];
  hub.status = status;
  hub.statusListeners.forEach((cb) => cb(status));
}

function ensureHub(scope: RealtimeScope) {
  if (typeof window === "undefined") return;
  const hub = hubs[scope];
  if (hub.es) return;

  setHubStatus(scope, "connecting");
  const es = new EventSource(`/api/realtime/stream?scope=${scope}`);
  hub.es = es;

  es.addEventListener("ready", () => {
    setHubStatus(scope, "live");
  });

  es.addEventListener("sync", (event) => {
    setHubStatus(scope, "live");
    try {
      const payload = JSON.parse((event as MessageEvent).data) as {
        channels?: RealtimeChannel[];
      };
      const channels = payload.channels ?? [];
      if (channels.length > 0) {
        hub.listeners.forEach((cb) => cb(channels));
      }
    } catch {
      // ignore malformed event
    }
  });

  es.onerror = () => {
    setHubStatus(scope, "reconnecting");
  };
}

function teardownHubIfUnused(scope: RealtimeScope) {
  const hub = hubs[scope];
  if (hub.listeners.size === 0 && hub.statusListeners.size === 0 && hub.es) {
    hub.es.close();
    hub.es = null;
    hub.status = "connecting";
  }
}

/**
 * Subscribe to server-pushed SSE realtime sync events for a given scope ("user" or "admin").
 * Multiple components share a single EventSource connection per scope per browser tab.
 */
export function useRealtimeSync(options: {
  scope?: RealtimeScope;
  channels?: RealtimeChannel[];
  enabled?: boolean;
  onSync?: (changedChannels: RealtimeChannel[]) => void;
  refreshOnFocus?: boolean;
}) {
  const {
    scope = "user",
    channels,
    enabled = true,
    onSync,
    refreshOnFocus = true,
  } = options;

  const [status, setStatus] = useState<RealtimeStatus>(() => hubs[scope].status);
  const onSyncRef = useRef(onSync);
  const channelsRef = useRef(channels);

  useEffect(() => {
    onSyncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    channelsRef.current = channels;
  }, [channels]);

  useEffect(() => {
    if (!enabled) return;

    const hub = hubs[scope];

    const handleSync: Listener = (changed) => {
      const watch = channelsRef.current;
      if (!watch || watch.length === 0 || changed.some((c) => watch.includes(c))) {
        onSyncRef.current?.(changed);
      }
    };

    const handleStatus: StatusListener = (nextStatus) => {
      setStatus(nextStatus);
    };

    hub.listeners.add(handleSync);
    hub.statusListeners.add(handleStatus);
    ensureHub(scope);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        onSyncRef.current?.(channelsRef.current ?? []);
      }
    };

    if (refreshOnFocus) {
      document.addEventListener("visibilitychange", handleVisibility);
    }

    return () => {
      hub.listeners.delete(handleSync);
      hub.statusListeners.delete(handleStatus);
      if (refreshOnFocus) {
        document.removeEventListener("visibilitychange", handleVisibility);
      }
      teardownHubIfUnused(scope);
    };
  }, [scope, enabled, refreshOnFocus]);

  return { status };
}
