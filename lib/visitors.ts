import fs from "fs";
import path from "path";

interface VisitorSession {
  path: string;
  lastSeen: number;
}

interface PersistedCounts {
  totalVisits: number;
  totalPageViews: number;
}

interface VisitorStore {
  sessions: Map<string, VisitorSession>;
  seenSessions: Set<string>;
  totalVisits: number;
  totalPageViews: number;
  loadedFromDisk: boolean;
}

const VISITOR_TTL_MS = 45_000;
const STORE_FILE = path.join(process.cwd(), ".visitor-count.json");

const globalForVisitors = globalThis as unknown as {
  __fuchurVisitorStore?: VisitorStore;
};

function readPersistedCounts(): PersistedCounts {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedCounts>;
      return {
        totalVisits: typeof parsed.totalVisits === "number" ? parsed.totalVisits : 0,
        totalPageViews: typeof parsed.totalPageViews === "number" ? parsed.totalPageViews : 0,
      };
    }
  } catch {
    // ignore read error
  }
  return { totalVisits: 0, totalPageViews: 0 };
}

function writePersistedCounts(counts: PersistedCounts) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(counts), "utf8");
  } catch {
    // ignore write error (e.g. read-only filesystem)
  }
}

function getStore(): VisitorStore {
  if (!globalForVisitors.__fuchurVisitorStore) {
    const persisted = readPersistedCounts();
    globalForVisitors.__fuchurVisitorStore = {
      sessions: new Map(),
      seenSessions: new Set(),
      totalVisits: persisted.totalVisits,
      totalPageViews: persisted.totalPageViews,
      loadedFromDisk: true,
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
  totalVisits: number;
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
    .map(([p, count]) => ({ path: p, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    onlineCount: store.sessions.size,
    totalVisits: store.totalVisits,
    totalSessions: store.totalVisits,
    totalPageViews: store.totalPageViews,
    topPaths,
  };
}

export function getVisitorFingerprint(): string {
  const stats = getVisitorStats();
  return `${stats.onlineCount}:${stats.totalVisits}:${stats.totalPageViews}`;
}

export function recordVisitorHeartbeat(
  sessionId: string,
  visitPath: string,
  isNavigation = false,
  isNewVisit = false
): VisitorStats {
  const store = getStore();
  const now = Date.now();
  pruneExpired(store, now);

  const cleanSid = sessionId.slice(0, 80);
  const cleanPath = (visitPath || "/").slice(0, 120);
  const existing = store.sessions.get(cleanSid);

  let changed = false;

  if (isNewVisit || !store.seenSessions.has(cleanSid)) {
    if (store.seenSessions.size > 50_000) {
      store.seenSessions.clear();
    }
    store.seenSessions.add(cleanSid);
    store.totalVisits += 1;
    changed = true;
  }

  if (isNavigation || !existing || existing.path !== cleanPath) {
    store.totalPageViews += 1;
    changed = true;
  }

  store.sessions.set(cleanSid, { path: cleanPath, lastSeen: now });

  if (changed) {
    writePersistedCounts({
      totalVisits: store.totalVisits,
      totalPageViews: store.totalPageViews,
    });
  }

  return getVisitorStats();
}

export function removeVisitorSession(sessionId: string): VisitorStats {
  const store = getStore();
  store.sessions.delete(sessionId.slice(0, 80));
  return getVisitorStats();
}
