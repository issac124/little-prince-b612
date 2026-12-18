/**
 * Little Prince B-612 — Cloudflare Workers + Durable Objects Remote MCP Server
 *
 * Endpoints:
 *   GET  /      -> Health & live status JSON
 *   POST /mcp   -> Standard MCP Streamable HTTP JSON-RPC 2.0 endpoint for external AI Agents
 *   GET  /ws    -> WebSocket relay for live 3D GitHub Pages browser viewers
 *
 * Works 24/7 even when no browser viewer is open (state persists in the Durable Object),
 * and streams every AI agent command live to any connected 3D browser tab!
 */

const PLANETS = [
  { id: 'b612', code: 'ASTEROID B-612', name: 'B-612 (Home · Rose & Volcanoes)', objects: ['little_prince', 'b612_rose', 'b612_volcano_active', 'b612_volcano_extinct', 'b612_chair', 'b612_watering_can', 'b612_baobab', 'b612_flora'] },
  { id: 'king', code: 'ASTEROID 325', name: 'Asteroid 325 (The King)', objects: ['little_prince', 'king_throne', 'king_crown', 'king_scepter', 'king_mantle'] },
  { id: 'vain', code: 'ASTEROID 326', name: 'Asteroid 326 (The Vain Man)', objects: ['little_prince', 'vain_hat', 'vain_mirror', 'vain_stage'] },
  { id: 'tippler', code: 'ASTEROID 327', name: 'Asteroid 327 (The Tippler)', objects: ['little_prince', 'tippler_bottles', 'tippler_candle', 'tippler_furniture'] },
  { id: 'businessman', code: 'ASTEROID 328', name: 'Asteroid 328 (The Businessman)', objects: ['little_prince', 'biz_starjar', 'biz_ledgers', 'biz_lamp', 'biz_ring'] },
  { id: 'lamplighter', code: 'ASTEROID 329', name: 'Asteroid 329 (The Lamplighter)', objects: ['little_prince', 'lamp_post', 'lamp_ladder'] },
  { id: 'geographer', code: 'ASTEROID 330', name: 'Asteroid 330 (The Geographer)', objects: ['little_prince', 'geo_atlas', 'geo_armillary', 'geo_telescope', 'geo_desk'] },
  { id: 'earth', code: 'PLANET EARTH', name: 'Earth (Sahara Desert & The Fox)', objects: ['little_prince', 'earth_fox', 'earth_biplane', 'earth_well', 'earth_wheat', 'earth_clouds'] },
  { id: 'roses5000', code: 'GARDEN OF 5,000 ROSES', name: 'Planet of 5,000 Roses', objects: ['little_prince', 'roses_archway', 'roses_fountain', 'roses_bench', 'roses_sea'] },
];

const MCP_TOOLS = [
  {
    name: 'get_world_state',
    description: 'Get the live state of The Little Prince 3D world: current planet, Little Prince coordinates, language, connected 3D viewers, and clickable objects on this planet.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_planets',
    description: 'List all 9 planets in The Little Prince universe (b612, king, vain, tippler, businessman, lamplighter, geographer, earth, roses5000).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'jump_to_planet',
    description: 'Fly the Little Prince with migrating birds to any of the 9 planets.',
    inputSchema: {
      type: 'object',
      properties: {
        planet: {
          type: 'string',
          enum: PLANETS.map((p) => p.id),
          description: 'Target planet ID',
        },
      },
      required: ['planet'],
      additionalProperties: false,
    },
  },
  {
    name: 'walk_prince',
    description: 'Walk the Little Prince across the curved spherical surface of the current planet.',
    inputSchema: {
      type: 'object',
      properties: {
        direction: { type: 'string', enum: ['north', 'south', 'east', 'west'] },
        steps: { type: 'number', minimum: 1, maximum: 20, default: 4 },
        theta: { type: 'number' },
        phi: { type: 'number' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hop_prince',
    description: 'Make the Little Prince hop joyfully with stardust.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'inspect_object',
    description: 'Click/inspect a 3D object on the current planet (e.g. b612_rose, earth_fox, roses_sea, lamp_post, king_crown) to show its story card and read its lore.',
    inputSchema: {
      type: 'object',
      properties: {
        objectKey: { type: 'string', description: 'Object ID from get_world_state.clickableObjects' },
      },
      required: ['objectKey'],
      additionalProperties: false,
    },
  },
  {
    name: 'trigger_planet_action',
    description: 'Trigger the active planet’s signature interaction (watch sunset on B-612, toggle streetlamp on 329, spin armillary on 330, sway wheat on Earth, shimmer 5,000 roses, etc.).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'set_camera_view',
    description: 'Toggle Galaxy Overview mode or orbit the 3D camera around the current planet.',
    inputSchema: {
      type: 'object',
      properties: {
        overview: { type: 'boolean' },
        azimuthDeg: { type: 'number' },
        elevationDeg: { type: 'number' },
        distance: { type: 'number', minimum: 3.5, maximum: 55 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'set_language',
    description: 'Switch the world UI & story language between Traditional Chinese (zh), English (en), and French (fr).',
    inputSchema: {
      type: 'object',
      properties: {
        lang: { type: 'string', enum: ['zh', 'en', 'fr'] },
      },
      required: ['lang'],
      additionalProperties: false,
    },
  },
  {
    name: 'take_photo',
    description: 'Capture a live PNG photo from a connected 3D browser viewer and return the image to the AI agent.',
    inputSchema: {
      type: 'object',
      properties: {
        postcard: { type: 'boolean', default: true },
      },
      additionalProperties: false,
    },
  },
];

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Authorization',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id',
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

// ---------------------------------------------------------------------------
// Durable Object: Persistent Little Prince Room + WebSocket Relay
// ---------------------------------------------------------------------------
export class LittlePrinceRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.viewers = new Set();
    this.pending = new Map();
    this.nextReqId = 1;
    this.world = {
      planetId: 'b612',
      theta: 0.9,
      phi: 0.58,
      lang: 'zh',
      isOverview: false,
      activeObjectKey: null,
      lastAction: 'initialized',
      updatedAt: new Date().toISOString(),
    };
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Live 3D Browser WebSocket Connection
    if (url.pathname === '/ws') {
      if (request.headers.get('Upgrade') !== 'websocket') {
        return new Response('Expected WebSocket upgrade', { status: 426, headers: CORS_HEADERS });
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.handleViewerSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    // Status & Discovery JSON
    if (url.pathname === '/' && request.method === 'GET') {
      return jsonResponse({
        name: 'little-prince-b612-mcp',
        status: 'online',
        worldUrl: 'https://issac124.github.io/little-prince-b612/',
        mcpEndpoint: `${url.origin}/mcp`,
        wsEndpoint: `${url.origin.replace(/^http/, 'ws')}/ws`,
        connectedViewers: this.viewers.size,
        worldState: this.world,
        tools: MCP_TOOLS.map((t) => t.name),
      });
    }

    // Standard MCP Streamable HTTP Endpoint
    if (url.pathname === '/mcp') {
      if (request.method === 'GET') {
        return jsonResponse({
          protocol: 'model-context-protocol',
          transport: 'streamable-http',
          server: { name: 'little-prince-b612-mcp', version: '1.0.0' },
          hint: 'Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call) to this endpoint.',
        });
      }
      if (request.method === 'POST') {
        return this.handleMcpPost(request);
      }
    }

    return jsonResponse({ error: 'Not found' }, 404);
  }

  handleViewerSocket(ws) {
    ws.accept();
    this.viewers.add(ws);

    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject, timer } = this.pending.get(msg.id);
          clearTimeout(timer);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error));
          else resolve(msg.result);
        }
      } catch {
        // ignore malformed viewer frame
      }
    });

    const cleanup = () => this.viewers.delete(ws);
    ws.addEventListener('close', cleanup);
    ws.addEventListener('error', cleanup);
  }

  async callPrimaryViewer(action, params = {}, timeoutMs = 8000) {
    const iterator = this.viewers.values();
    const viewer = iterator.next().value;
    if (!viewer) return null;

    // Broadcast non-photo actions to any additional viewer tabs too
    const id = this.nextReqId++;
    const payload = JSON.stringify({ id, action, params });

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Timeout waiting for 3D viewer response to "${action}"`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });

      let first = true;
      for (const v of this.viewers) {
        try {
          if (first) {
            v.send(payload);
            first = false;
          } else if (action !== 'take_photo' && action !== 'get_world_state') {
            v.send(JSON.stringify({ id: 0, action, params }));
          }
        } catch {
          this.viewers.delete(v);
        }
      }
    });
  }

  applyFallbackState(action, params = {}) {
    const planet = PLANETS.find((p) => p.id === this.world.planetId) || PLANETS[0];
    this.world.updatedAt = new Date().toISOString();
    this.world.lastAction = action;

    switch (action) {
      case 'get_world_state':
        return {
          ...this.world,
          planetCode: planet.code,
          planetTitle: planet.name,
          connectedViewers: this.viewers.size,
          clickableObjects: planet.objects,
          mode: 'cloud_state',
        };
      case 'list_planets':
        return PLANETS.map((p, index) => ({ index, id: p.id, code: p.code, name: p.name }));
      case 'jump_to_planet': {
        const dest = PLANETS.find((p) => p.id === params.planet);
        if (!dest) throw new Error(`Unknown planet: ${params.planet}`);
        this.world.planetId = dest.id;
        this.world.activeObjectKey = null;
        return { status: 'landed_in_cloud_state', targetPlanet: dest.id, title: dest.name, connectedViewers: 0 };
      }
      case 'walk_prince': {
        const stepRad = 0.14 * Math.max(1, Math.min(20, params.steps || 4));
        if (typeof params.phi === 'number') this.world.phi = params.phi;
        else if (params.direction === 'north') this.world.phi = Math.max(0.22, this.world.phi - stepRad);
        else if (params.direction === 'south') this.world.phi = Math.min(Math.PI - 0.22, this.world.phi + stepRad);
        if (typeof params.theta === 'number') this.world.theta = params.theta;
        else if (params.direction === 'east') this.world.theta += stepRad;
        else if (params.direction === 'west') this.world.theta -= stepRad;
        return { status: 'walked', planetId: this.world.planetId, theta: Number(this.world.theta.toFixed(3)), phi: Number(this.world.phi.toFixed(3)) };
      }
      case 'hop_prince':
        return { status: 'hopped', planetId: this.world.planetId };
      case 'inspect_object':
        this.world.activeObjectKey = params.objectKey;
        return { status: 'inspected', objectKey: params.objectKey, planetId: this.world.planetId };
      case 'trigger_planet_action':
        return { status: 'triggered', planetId: this.world.planetId };
      case 'set_camera_view':
        if (typeof params.overview === 'boolean') this.world.isOverview = params.overview;
        return { status: 'camera_updated', isOverview: this.world.isOverview };
      case 'set_language':
        this.world.lang = params.lang;
        return { status: 'language_updated', lang: this.world.lang };
      case 'take_photo':
        return null;
      default:
        throw new Error(`Unknown tool: ${action}`);
    }
  }

  async executeTool(name, args = {}) {
    // Always keep cloud state in sync
    if (name === 'jump_to_planet' && args.planet) this.world.planetId = args.planet;
    if (name === 'set_language' && args.lang) this.world.lang = args.lang;
    if (name === 'set_camera_view' && typeof args.overview === 'boolean') this.world.isOverview = args.overview;

    // If a live 3D browser viewer is connected, dispatch to it!
    if (this.viewers.size > 0) {
      try {
        const res = await this.callPrimaryViewer(name, args, name === 'take_photo' ? 10000 : 8000);
        if (res) {
          if (name === 'take_photo' && res.base64) {
            return {
              content: [
                { type: 'text', text: `Captured live 3D photo on ${res.planetId} (${res.title}).` },
                { type: 'image', data: res.base64, mimeType: 'image/png' },
              ],
            };
          }
          return {
            content: [{ type: 'text', text: JSON.stringify({ ...res, connectedViewers: this.viewers.size }, null, 2) }],
          };
        }
      } catch (err) {
        if (name === 'take_photo') {
          return {
            content: [{ type: 'text', text: `Could not capture photo from viewer: ${err.message}` }],
            isError: true,
          };
        }
      }
    }

    if (name === 'take_photo') {
      return {
        content: [
          {
            type: 'text',
            text: 'No live 3D browser viewer is currently connected to render a PNG screenshot. Open https://issac124.github.io/little-prince-b612/ in a browser so the 3D scene connects, then call take_photo again.',
          },
        ],
      };
    }

    const fallback = this.applyFallbackState(name, args);
    return {
      content: [{ type: 'text', text: JSON.stringify(fallback, null, 2) }],
    };
  }

  async handleMcpPost(request) {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
    }

    const { id = null, method, params = {} } = body;

    // Notifications (no id) get 202 Accepted
    if (method && method.startsWith('notifications/')) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }

    try {
      if (method === 'initialize') {
        return jsonResponse(
          {
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: params.protocolVersion || '2025-03-26',
              capabilities: { tools: {} },
              serverInfo: { name: 'little-prince-b612-mcp', version: '1.0.0' },
            },
          },
          200,
          { 'Mcp-Session-Id': crypto.randomUUID() }
        );
      }

      if (method === 'ping') {
        return jsonResponse({ jsonrpc: '2.0', id, result: {} });
      }

      if (method === 'tools/list') {
        return jsonResponse({ jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } });
      }

      if (method === 'tools/call') {
        const result = await this.executeTool(params.name, params.arguments || {});
        return jsonResponse({ jsonrpc: '2.0', id, result });
      }

      return jsonResponse({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    } catch (err) {
      return jsonResponse({
        jsonrpc: '2.0',
        id,
        error: { code: -32000, message: err.message || String(err) },
      });
    }
  }
}

export default {
  async fetch(request, env) {
    const id = env.WORLD_ROOM.idFromName('global-b612');
    const stub = env.WORLD_ROOM.get(id);
    return stub.fetch(request);
  },
};
