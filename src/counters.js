/**
 * Persistent Global Visitor & Per-Planet Visit Counter
 * Backed by Cloudflare Worker SQLite (/stats & /stats/visit)
 * with localStorage fallback for offline use. Server count always wins.
 */
const WORKER_BASE = 'https://little-prince-b612-mcp.little-prince-b612-cloudflare-mcp.workers.dev';
const STORAGE_KEY = 'lp_b612_counters_v1';
const SESSION_KEY = 'lp_b612_session_counted';

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeLocal(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota/private mode errors
  }
}

class VisitCounters {
  constructor() {
    const saved = readLocal();
    this.totalVisitors = typeof saved.totalVisitors === 'number' ? saved.totalVisitors : 4;
    this.planetVisits = saved.planetVisits || {};
    this.listeners = new Set();
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    writeLocal({
      totalVisitors: this.totalVisitors,
      planetVisits: this.planetVisits,
    });
    this.listeners.forEach((fn) => fn(this.getSnapshot()));
  }

  getSnapshot() {
    return {
      totalVisitors: this.totalVisitors,
      planetVisits: { ...this.planetVisits },
    };
  }

  getPlanetCount(planetId) {
    return this.planetVisits[planetId] || 0;
  }

  async init(planetIds) {
    const alreadyCounted = sessionStorage.getItem(SESSION_KEY) === '1';
    if (!alreadyCounted) {
      sessionStorage.setItem(SESSION_KEY, '1');
    }

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      const res = alreadyCounted
        ? await fetch(`${WORKER_BASE}/stats`, { signal: ctrl.signal })
        : await fetch(`${WORKER_BASE}/stats/visit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ countVisitor: true }),
            signal: ctrl.signal,
          });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (typeof json?.totalVisitors === 'number' && json.totalVisitors > 0) {
          this.totalVisitors = json.totalVisitors;
        }
        if (json?.planetVisits && typeof json.planetVisits === 'object') {
          planetIds.forEach((id) => {
            if (typeof json.planetVisits[id] === 'number') {
              this.planetVisits[id] = json.planetVisits[id];
            }
          });
        }
        this.emit();
      }
    } catch {
      // ignore offline/timeout; localStorage values remain active
    }
  }

  async visitPlanet(planetId) {
    this.planetVisits[planetId] = (this.planetVisits[planetId] || 0) + 1;
    this.emit();

    try {
      const res = await fetch(`${WORKER_BASE}/stats/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planetId }),
      });
      if (res.ok) {
        const json = await res.json();
        if (typeof json?.totalVisitors === 'number' && json.totalVisitors > 0) {
          this.totalVisitors = json.totalVisitors;
        }
        if (json?.planetVisits && typeof json.planetVisits[planetId] === 'number') {
          this.planetVisits[planetId] = json.planetVisits[planetId];
        }
        this.emit();
      }
    } catch {
      // ignore offline errors
    }
  }
}

export const visitCounters = new VisitCounters();
