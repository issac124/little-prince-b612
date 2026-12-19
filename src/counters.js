/**
 * Hybrid Global + Local Visitor & Per-Planet Visit Counter
 * Hydrates from our own Cloudflare Worker (zero external 410 errors)
 * with seamless localStorage fallback so counts always work offline.
 */
const WORKER_STATUS_URL = 'https://little-prince-b612-mcp.little-prince-b612-cloudflare-mcp.workers.dev/';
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
    this.totalVisitors = typeof saved.totalVisitors === 'number' ? saved.totalVisitors : 1;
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
      this.totalVisitors = (this.totalVisitors || 0) + 1;
      this.emit();
    }

    // Hydrate global counters from our Cloudflare Worker status endpoint
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      const res = await fetch(WORKER_STATUS_URL, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const remoteTotal = json?.totalVisitors ?? json?.worldState?.counters?.totalVisitors;
        if (typeof remoteTotal === 'number') {
          this.totalVisitors = Math.max(this.totalVisitors, remoteTotal);
        }
        const remotePlanets = json?.worldState?.counters?.planetVisits;
        if (remotePlanets && typeof remotePlanets === 'object') {
          planetIds.forEach((id) => {
            if (typeof remotePlanets[id] === 'number') {
              this.planetVisits[id] = Math.max(this.planetVisits[id] || 0, remotePlanets[id]);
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
  }
}

export const visitCounters = new VisitCounters();
