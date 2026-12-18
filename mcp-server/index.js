#!/usr/bin/env node
/**
 * Little Prince B-612 MCP Server
 *
 * Exposes standard Model Context Protocol (MCP) tools over stdio so any AI agent
 * (Antigravity, Claude Desktop, Cursor, Gemini CLI, etc.) can enter the live 3D
 * Little Prince world and control the Little Prince in real time via a local
 * WebSocket bridge (default ws://127.0.0.1:8765).
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { WebSocketServer } from 'ws';
import { z } from 'zod';

const WS_PORT = Number(process.env.MCP_WS_PORT || 8765);
const WS_HOST = process.env.MCP_WS_HOST || '127.0.0.1';

// ---------------------------------------------------------------------------
// Local WebSocket Bridge to the Live Browser Tab
// ---------------------------------------------------------------------------
let activeClient = null;
let nextReqId = 1;
const pending = new Map();

const wss = new WebSocketServer({ host: WS_HOST, port: WS_PORT });
wss.on('listening', () => {
  console.error(`[little-prince-mcp] WebSocket bridge listening on ws://${WS_HOST}:${WS_PORT}`);
});

wss.on('connection', (ws) => {
  activeClient = ws;
  console.error('[little-prince-mcp] Browser world connected!');

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject, timer } = pending.get(msg.id);
        clearTimeout(timer);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error));
        else resolve(msg.result);
      }
    } catch (err) {
      console.error('[little-prince-mcp] Bad message from browser:', err.message);
    }
  });

  ws.on('close', () => {
    if (activeClient === ws) activeClient = null;
    console.error('[little-prince-mcp] Browser world disconnected.');
  });
});

function callBrowser(action, params = {}, timeoutMs = 8000) {
  if (!activeClient || activeClient.readyState !== 1) {
    return Promise.reject(
      new Error(
        `No Little Prince browser tab connected to ws://${WS_HOST}:${WS_PORT}. ` +
          `Open the world at http://localhost:5173/ or https://issac124.github.io/little-prince-b612/?mcp=ws://${WS_HOST}:${WS_PORT}`
      )
    );
  }
  return new Promise((resolve, reject) => {
    const id = nextReqId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Timeout waiting for browser response to "${action}"`));
    }, timeoutMs);
    pending.set(id, { resolve, reject, timer });
    activeClient.send(JSON.stringify({ id, action, params }));
  });
}

function textResult(data) {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// MCP Server & Tools Definition
// ---------------------------------------------------------------------------
const server = new McpServer({
  name: 'little-prince-b612',
  version: '1.0.0',
});

server.tool(
  'get_world_state',
  'Get the live state of The Little Prince 3D world: current planet, Little Prince spherical coordinates, language, overview mode, visitor & planet counters, and clickable objects on the current planet.',
  {},
  async () => textResult(await callBrowser('get_world_state'))
);

server.tool(
  'list_planets',
  'List all 9 planets in the Little Prince universe (b612, king, vain, tippler, businessman, lamplighter, geographer, earth, roses5000) with their titles and visit counters.',
  {},
  async () => textResult(await callBrowser('list_planets'))
);

server.tool(
  'jump_to_planet',
  'Fly the Little Prince with migrating birds to any of the 9 planets.',
  {
    planet: z
      .enum(['b612', 'king', 'vain', 'tippler', 'businessman', 'lamplighter', 'geographer', 'earth', 'roses5000'])
      .describe('Target planet ID'),
  },
  async ({ planet }) => textResult(await callBrowser('jump_to_planet', { planet }))
);

server.tool(
  'walk_prince',
  'Walk the Little Prince across the curved spherical surface of the current planet.',
  {
    direction: z.enum(['north', 'south', 'east', 'west']).optional().describe('Cardinal walk direction'),
    steps: z.number().min(1).max(20).default(4).describe('Number of steps to walk'),
    theta: z.number().optional().describe('Optional explicit longitude angle (radians)'),
    phi: z.number().optional().describe('Optional explicit polar angle (radians, 0.25..2.9)'),
  },
  async (params) => textResult(await callBrowser('walk_prince', params))
);

server.tool(
  'hop_prince',
  'Make the Little Prince hop joyfully with a sparkle chime.',
  {},
  async () => textResult(await callBrowser('hop_prince'))
);

server.tool(
  'inspect_object',
  'Click/inspect a 3D object on the planet (e.g. b612_rose, b612_volcano_active, king_crown, vain_hat, tippler_bottles, biz_starjar, lamp_post, geo_atlas, earth_fox, earth_biplane, earth_well, roses_sea, little_prince) to display its story card and return its lore.',
  {
    objectKey: z.string().describe('Object ID from get_world_state.clickableObjects'),
  },
  async ({ objectKey }) => textResult(await callBrowser('inspect_object', { objectKey }))
);

server.tool(
  'trigger_planet_action',
  'Trigger the active planet’s signature interaction (watch sunset on B-612, toggle streetlamp on 329, spin armillary on 330, sway wheat on Earth, shimmer 5,000 roses, etc.).',
  {},
  async () => textResult(await callBrowser('trigger_planet_action'))
);

server.tool(
  'set_camera_view',
  'Toggle Galaxy Overview mode or smoothly orbit the 3D camera around the current planet.',
  {
    overview: z.boolean().optional().describe('True for full 9-planet Galaxy Overview, false for planet closeup'),
    azimuthDeg: z.number().optional().describe('Horizontal orbit angle in degrees'),
    elevationDeg: z.number().optional().describe('Vertical elevation angle in degrees (-60 to 80)'),
    distance: z.number().min(3.5).max(55).optional().describe('Camera distance from planet center'),
  },
  async (params) => textResult(await callBrowser('set_camera_view', params))
);

server.tool(
  'set_language',
  'Switch the world UI & story language between Traditional Chinese (zh), English (en), and French (fr).',
  {
    lang: z.enum(['zh', 'en', 'fr']).describe('Language code'),
  },
  async ({ lang }) => textResult(await callBrowser('set_language', { lang }))
);

server.tool(
  'take_photo',
  'Capture a PNG photo of the live 3D Little Prince view and return the image so the AI agent can see it.',
  {
    postcard: z.boolean().default(true).describe('Include poetic storybook postcard frame & quote'),
  },
  async ({ postcard }) => {
    const res = await callBrowser('take_photo', { postcard }, 10000);
    return {
      content: [
        {
          type: 'text',
          text: `Captured photo on ${res.planetId} (${res.title}).`,
        },
        {
          type: 'image',
          data: res.base64,
          mimeType: 'image/png',
        },
      ],
    };
  }
);

// Start MCP stdio transport
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[little-prince-mcp] MCP stdio server ready.');
