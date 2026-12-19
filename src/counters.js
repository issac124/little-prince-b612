/**
 * Hybrid Global + Local Visitor & Per-Planet Visit Counter
 * Uses CounterAPI (CORS-friendly) with fast timeout and seamless localStorage fallback
 * so counts always work immediately on GitHub Pages and offline.
 */
const NAMESPACE = 'issac124-little-prince-b612';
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

async function hitCounterApi(key, increment = true) {
  const endpoint = increment
    ? `https://api.counterapi.dev/v1/${NAMESPACE}/${key}/up`
    : `https://api.counterapi.dev/v1/${NAMESPACE}/${key}/`;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2600);
  try {
    const res = await fetch(endpoint, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = await res.json();
    return typeof json.count === 'number' ? json.count : null;
  } catch {
    clearTimeout(timer);
    return null;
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

    // Fetch global visitor count (increment once per session)
    const remoteTotal = await hitCounterApi('total-visitors', !alreadyCounted);
    if (remoteTotal !== null) {
      this.totalVisitors = Math.max(this.totalVisitors, remoteTotal);
      this.emit();
    }

    // Track optional ?ref=<source> referral tag (e.g., ?ref=threads, ?ref=hkgbook, ?ref=x)
    const rawRef = new URLSearchParams(window.location.search).get('ref');
    if (rawRef && !alreadyCounted) {
      const cleanRef = rawRef.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
      if (cleanRef) {
        hitCounterApi(`ref-${cleanRef}`, true);
      }
    }

    // Hydrate all planet counts in parallel (read-only; visitPlanet increments)
    await Promise.all(
      planetIds.map(async (id) => {
        const remote = await hitCounterApi(`planet-${id}`, false);
        if (remote !== null) {
          this.planetVisits[id] = Math.max(this.planetVisits[id] || 0, remote);
        }
      })
    );
    this.emit();
  }

  async visitPlanet(planetId) {
    this.planetVisits[planetId] = (this.planetVisits[planetId] || 0) + 1;
    this.emit();

    const remote = await hitCounterApi(`planet-${planetId}`, true);
    if (remote !== null) {
      this.planetVisits[planetId] = Math.max(this.planetVisits[planetId], remote);
      this.emit();
    }
  }
}

export const visitCounters = new VisitCounters();
