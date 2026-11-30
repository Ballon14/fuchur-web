interface VisitorSession {
  path: string;
  lastSeen: number;
}

interface VisitorStore {
  sessions: Map<string, VisitorSession>;
  seenSessions: Set<string>;
  totalPageViews: number;
}

const VISITOR_TTL_MS = 45_000;

const globalForVisitors = globalThis as unknown as {
  __fuchurVisitorStore?: VisitorStore;
};

function getStore(): VisitorStore {
  if (!globalForVisitors.__fuchurVisitorStore) {
    globalForVisitors.__fuchurVisitorStore = {
      sessions: new Map(),
      seenSessions: new Set(),
      totalPageViews: 0,
    };
  }
  return globalForVisitors.__fuchurVisitorStore;
}

function pruneExpired(store: VisitorStore, now: number) {
  for (const [id, session] of store.sessions.entries()) {
    if (now - session.lastSeen > VISITOR_TTL_MS) {
      store.sessions.delete(id);
    }
  }
}

export interface VisitorStats {
  onlineCount: number;
  totalSessions: number;
  totalPageViews: number;
  topPaths: Array<{ path: string; count: number }>;
}

export function getVisitorStats(): VisitorStats {
  const store = getStore();
  pruneExpired(store, Date.now());

  const pathCounts = new Map<string, number>();
  for (const session of store.sessions.values()) {
    pathCounts.set(session.path, (pathCounts.get(session.path) ?? 0) + 1);
  }

  const topPaths = Array.from(pathCounts.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    onlineCount: store.sessions.size,
    totalSessions: store.seenSessions.size,
    totalPageViews: store.totalPageViews,
    topPaths,
  };
}

export function getVisitorFingerprint(): string {
  const stats = getVisitorStats();
  return `${stats.onlineCount}:${stats.totalSessions}:${stats.totalPageViews}`;
}

export function recordVisitorHeartbeat(
  sessionId: string,
  path: string,
  isNavigation = false
): VisitorStats {
  const store = getStore();
  const now = Date.now();
  pruneExpired(store, now);

  const cleanSid = sessionId.slice(0, 80);
  const cleanPath = (path || "/").slice(0, 120);
  const existing = store.sessions.get(cleanSid);

  if (!store.seenSessions.has(cleanSid)) {
    // Cap set growth in long-running processes while preserving count accuracy
    if (store.seenSessions.size > 50_000) {
      store.seenSessions.clear();
    }
    store.seenSessions.add(cleanSid);
  }

  if (isNavigation || !existing || existing.path !== cleanPath) {
    store.totalPageViews += 1;
  }

  store.sessions.set(cleanSid, { path: cleanPath, lastSeen: now });
  return getVisitorStats();
}

export function removeVisitorSession(sessionId: string): VisitorStats {
  const store = getStore();
  store.sessions.delete(sessionId.slice(0, 80));
  return getVisitorStats();
}
