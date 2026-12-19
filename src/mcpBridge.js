// Default Cloudflare Workers Remote MCP origin (24/7 live relay, photo sharing & quiz leaderboard)
export const REMOTE_MCP_ORIGIN = 'https://little-prince-b612-mcp.little-prince-b612-cloudflare-mcp.workers.dev';
const DEFAULT_REMOTE_MCP_WS = 'wss://little-prince-b612-mcp.little-prince-b612-cloudflare-mcp.workers.dev/ws';

/**
 * Browser-side MCP Bridge (WebSocket + W3C WebMCP + window.__LP_MCP__)
 * Priority: ?mcp=wss://... query param -> DEFAULT_REMOTE_MCP_WS -> localhost ws://127.0.0.1:8765
 */
export function initMcpBridge(handlers, onStatusChange) {
  // Expose direct browser API for in-page AI agents & DevTools
  window.__LP_MCP__ = {
    call: async (action, params = {}) => dispatch(action, params),
    actions: Object.keys(handlers),
  };

  // Register with W3C WebMCP (navigator.modelContext) if available in browser
  if (typeof navigator !== 'undefined' && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
    const toolDefs = [
      { name: 'get_world_state', description: 'Get current Little Prince 3D world state' },
      { name: 'list_planets', description: 'List all 9 Little Prince planets and visit counts' },
      { name: 'jump_to_planet', description: 'Fly Little Prince to a planet (b612, king, vain, tippler, businessman, lamplighter, geographer, earth, roses5000)' },
      { name: 'walk_prince', description: 'Walk Little Prince on the current planet surface' },
      { name: 'hop_prince', description: 'Make Little Prince hop' },
      { name: 'inspect_object', description: 'Inspect a 3D object and show its story lore card' },
      { name: 'trigger_planet_action', description: 'Trigger active planet special action' },
      { name: 'set_camera_view', description: 'Toggle Galaxy Overview or orbit camera' },
      { name: 'set_language', description: 'Switch language (zh, en, fr)' },
      { name: 'take_photo', description: 'Capture PNG photo of the live 3D scene' },
    ];
    toolDefs.forEach((def) => {
      try {
        navigator.modelContext.registerTool({
          name: def.name,
          description: def.description,
          execute: async (params) => dispatch(def.name, params || {}),
        });
      } catch {
        // ignore if WebMCP signature differs
      }
    });
  }

  async function dispatch(action, params = {}) {
    const fn = handlers[action];
    if (!fn) throw new Error(`Unknown MCP action: ${action}`);
    return await fn(params);
  }

  // Decide whether to connect to a Remote or Local MCP WebSocket bridge (respecting ?room=<name>)
  const urlParams = new URLSearchParams(window.location.search);
  const explicitWs = urlParams.get('mcp');
  const room = urlParams.get('room');
  const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  let wsUrl = explicitWs || DEFAULT_REMOTE_MCP_WS || (isLocal ? 'ws://127.0.0.1:8765' : null);
  if (!wsUrl) return;
  if (room && !wsUrl.includes('room=')) {
    wsUrl += (wsUrl.includes('?') ? '&' : '?') + `room=${encodeURIComponent(room)}`;
  }

  let socket = null;
  let retryTimer = null;

  function connect() {
    try {
      socket = new WebSocket(wsUrl);
    } catch {
      return;
    }

    socket.addEventListener('open', () => {
      if (onStatusChange) onStatusChange(true);
    });

    socket.addEventListener('message', async (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      const { id, action, params } = msg;
      try {
        const result = await dispatch(action, params || {});
        socket.send(JSON.stringify({ id, result }));
      } catch (err) {
        socket.send(JSON.stringify({ id, error: err.message || String(err) }));
      }
    });

    socket.addEventListener('close', () => {
      if (onStatusChange) onStatusChange(false);
      // Gentle retry every 5s when MCP bridge is expected
      clearTimeout(retryTimer);
      retryTimer = setTimeout(connect, 5000);
    });

    socket.addEventListener('error', () => {
      // Silence expected errors when local MCP server isn't running yet
      try {
        socket.close();
      } catch {
        // ignore
      }
    });
  }

  connect();
}
