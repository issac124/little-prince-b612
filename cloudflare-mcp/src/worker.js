/**
 * Little Prince B-612 — Cloudflare Workers + Durable Objects Remote MCP Server (v2.0)
 *
 * Features:
 *   - Standard MCP Streamable HTTP JSON-RPC 2.0 (POST /mcp) with 14 tools:
 *     World control: get_world_state, list_planets, jump_to_planet, walk_prince,
 *       hop_prince, inspect_object, trigger_planet_action, set_camera_view,
 *       set_language, reset_world, take_photo
 *     10-Question Quiz for AI Agents: get_quiz, submit_quiz, get_quiz_leaderboard
 *   - Room isolation via ?room=<roomName> (default: global-b612) + gentle rate limit
 *   - Durable Object SQLite postcard photo storage:
 *       POST /photos -> { id, shareUrl, imageUrl }
 *       GET  /p/:id  -> OG-enabled HTML postcard share page
 *       GET  /p/:id.png -> Direct PNG image
 *   - Live WebSocket relay (GET /ws) to connected 3D GitHub Pages viewers
 *   - Public AI Agent Quiz Leaderboard (GET /leaderboard)
 */

import { QUIZ_BANK_100, drawRandomQuiz } from './quizBank100.js';

const VALID_ROLES = [
  'rose', 'fox', 'prince', 'pilot', 'sheep',
  'king', 'vain', 'tippler', 'businessman', 'lamplighter', 'geographer',
  'snake', 'desert_flower', 'switchman', 'merchant', 'astronomer',
];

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

const QUIZ_BANK = [
  {
    index: 0, planet: 'b612', answer: 1,
    zh: { q: '1. 小行星 B-612 上面一共有幾座火山？', options: ['一座活火山、兩座死火山', '兩座活火山、一座死火山', '三座全部都係活火山', '只有一座巨大火山'] },
    en: { q: '1. How many volcanoes are on Asteroid B-612?', options: ['One active, two extinct', 'Two active, one extinct', 'Three active volcanoes', 'One giant volcano'] },
    fr: { q: '1. Combien y a-t-il de volcans sur l’astéroïde B-612 ?', options: ['Un actif et deux éteints', 'Deux en activité et un éteint', 'Trois volcans en activité', 'Un seul grand volcan'] },
  },
  {
    index: 1, planet: 'b612', answer: 2,
    zh: { q: '2. 喺小王子最傷心嘅一日，佢喺 B-612 一共睇咗幾多次日落？', options: ['7 次', '24 次', '44 次', '100 次'] },
    en: { q: '2. How many sunsets did the Little Prince watch on his saddest day on B-612?', options: ['7 times', '24 times', '44 times', '100 times'] },
    fr: { q: '2. Combien de couchers de soleil le Petit Prince a-t-il regardés un jour de tristesse ?', options: ['7 fois', '24 fois', '44 fois', '100 fois'] },
  },
  {
    index: 2, planet: 'king', answer: 0,
    zh: { q: '3. 325 號小行星嘅國王點樣確保自己嘅命令一定被服從？', options: ['只下達合乎理性、本來就會發生嘅命令', '用魔法控制星辰', '派軍隊監督每個星球', '命令大家唔准打呵欠'] },
    en: { q: '3. How does the King on Asteroid 325 ensure his orders are always obeyed?', options: ['He only gives reasonable orders that will happen anyway', 'He uses cosmic magic', 'He sends royal guards across the galaxy', 'He forbids anyone from yawning'] },
    fr: { q: '3. Comment le Roi de l’astéroïde 325 s’assure-t-il d’être toujours obéi ?', options: ['Il ne donne que des ordres raisonnables qui arrivent déjà', 'Il utilise la magie', 'Il envoie des gardes', 'Il interdit de bâiller'] },
  },
  {
    index: 3, planet: 'vain', answer: 3,
    zh: { q: '4. 326 號小行星上愛慕虛榮嘅人戴住嗰頂奇怪高帽，有咩用途？', options: ['用來遮太陽', '用來變魔術', '用來裝星星', '有人向佢拍手歡呼嗰陣用來舉帽致意'] },
    en: { q: '4. What is the Vain Man’s top hat on Asteroid 326 used for?', options: ['Blocking the sun', 'Performing magic tricks', 'Storing stars', 'Raising in salute when people applaud him'] },
    fr: { q: '4. À quoi sert le chapeau du Vaniteux sur l’astéroïde 326 ?', options: ['Se protéger du soleil', 'Faire de la magie', 'Ranger des étoiles', 'Saluer quand on l’acclame'] },
  },
  {
    index: 4, planet: 'tippler', answer: 1,
    zh: { q: '5. 327 號小行星嘅酒鬼點解要不停飲酒？', options: ['為咗慶祝節日', '為咗忘記自己對飲酒感到羞愧', '因為星球冇水飲', '為咗寫詩'] },
    en: { q: '5. Why does the Tippler on Asteroid 327 keep drinking?', options: ['To celebrate a festival', 'To forget that he is ashamed of drinking', 'Because there is no water', 'To write poetry'] },
    fr: { q: '5. Pourquoi le Buveur de l’astéroïde 327 boit-il sans cesse ?', options: ['Pour fêter un événement', 'Pour oublier qu’il a honte de boire', 'Parce qu’il n’y a pas d’eau', 'Pour écrire des poèmes'] },
  },
  {
    index: 5, planet: 'businessman', answer: 2,
    zh: { q: '6. 328 號小行星嘅商人點樣「擁有」天上五億幾粒星星？', options: ['每晚幫星星抹乾淨', '用太空船飛去插旗', '將星星嘅數目寫喺小紙片再鎖入抽屜', '幫每粒星星改名'] },
    en: { q: '6. How does the Businessman on Asteroid 328 claim to “own” five hundred million stars?', options: ['By polishing them every night', 'By planting flags on them', 'By writing their number on paper and locking it in a drawer', 'By naming every star'] },
    fr: { q: '6. Comment le Businessman de l’astéroïde 328 prétend-il « posséder » les étoiles ?', options: ['En les nettoyant chaque soir', 'En y plantant un drapeau', 'En écrivant leur nombre sur un papier enfermé à clef', 'En leur donnant un nom'] },
  },
  {
    index: 6, planet: 'lamplighter', answer: 0,
    zh: { q: '7. 點解小王子覺得 329 號小行星嘅點燈人係唯一可以做朋友嘅大人？', options: ['因為佢關心嘅唔係自己，而係其他人與職責', '因為佢嘅星球最大', '因為佢好識講笑話', '因為佢送咗盞燈俾小王子'] },
    en: { q: '7. Why did the Little Prince feel the Lamplighter on Asteroid 329 was the only grown-up he could befriend?', options: ['Because he thinks of something other than himself', 'Because his planet was the largest', 'Because he told funny jokes', 'Because he gave the Prince a lamp'] },
    fr: { q: '7. Pourquoi l’Allumeur de réverbères (329) est-il le seul adulte dont le Petit Prince aurait fait son ami ?', options: ['Parce qu’il s’occupe d’autre chose que de soi-même', 'Parce que sa planète est la plus grande', 'Parce qu’il est très drôle', 'Parce qu’il lui a offert une lampe'] },
  },
  {
    index: 7, planet: 'geographer', answer: 3,
    zh: { q: '8. 330 號小行星嘅地理學家點解唔記錄花朵？', options: ['因為花朵太細粒睇唔到', '因為佢對花粉過敏', '因為花朵太多數唔晒', '因為花朵係「轉瞬即逝」嘅'] },
    en: { q: '8. Why does the Geographer on Asteroid 330 refuse to record flowers?', options: ['They are too small to see', 'He is allergic to pollen', 'There are too many to count', 'Because flowers are “ephemeral”'] },
    fr: { q: '8. Pourquoi le Géographe de l’astéroïde 330 refuse-t-il de noter les fleurs ?', options: ['Elles sont trop petites', 'Il est allergique au pollen', 'Elles sont trop nombreuses', 'Parce qu’elles sont « éphémères »'] },
  },
  {
    index: 8, planet: 'earth', answer: 1,
    zh: { q: '9. 喺地球嘅撒哈拉沙漠，小狐狸送俾小王子最重要嘅秘密係咩？', options: ['要學識點樣畫一隻綿羊', '真正重要嘅嘢用眼睛睇唔到，必須用心感受', '星星入面全部都有水井', '日落每日只有一次'] },
    en: { q: '9. On Earth, what is the Fox’s most precious secret gifted to the Little Prince?', options: ['How to draw the perfect sheep', 'What is essential is invisible to the eye; one sees rightly only with the heart', 'Every star hides a well', 'Sunsets happen only once a day'] },
    fr: { q: '9. Sur Terre, quel est le plus précieux secret que le Renard confie au Petit Prince ?', options: ['Comment dessiner un mouton', 'On ne voit bien qu’avec le cœur, l’essentiel est invisible pour les yeux', 'Chaque étoile cache un puits', 'Le soleil ne se couche qu’une fois'] },
  },
  {
    index: 9, planet: 'roses5000', answer: 2,
    zh: { q: '10. 面對五千朵一模一樣嘅玫瑰，點解 B-612 嗰一朵依然係宇宙中獨一無二？', options: ['因為佢嘅花瓣最紅最大', '因為佢識講法文', '因為小王子為佢花費咗時間、澆水同傾聽，馴服咗佢', '因為佢有四根好尖嘅刺'] },
    en: { q: '10. Among 5,000 identical roses, why is the single rose on B-612 still unique in all the universe?', options: ['Her petals are the largest and reddest', 'She can speak French', 'Because of the time, care, and love the Little Prince spent on her', 'Because she has four sharp thorns'] },
    fr: { q: '10. Parmi 5 000 roses semblables, pourquoi la rose de B-612 reste-t-elle unique au monde ?', options: ['Ses pétales sont les plus grands', 'Elle sait parler français', 'Par le temps, le soin et l’amour que le Petit Prince lui a consacrés', 'Parce qu’elle a quatre épines'] },
  },
];

function getQuizRank(score) {
  if (score === 10) return '👑 Guardian of Asteroid B-612 (10/10)';
  if (score >= 7) return '🦊 True Friend of the Fox';
  if (score >= 4) return '🌹 Keeper of the Rose';
  return '🚀 Apprentice Star Traveler';
}

const MCP_TOOLS = [
  {
    name: 'get_world_state',
    description: 'Get the live state of The Little Prince 3D world: current planet, Little Prince coordinates, language, room name, connected 3D viewers, and clickable objects.',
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
        planet: { type: 'string', enum: PLANETS.map((p) => p.id), description: 'Target planet ID' },
        agentName: { type: 'string', description: 'Optional AI agent name for visitor log' },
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
        agentName: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hop_prince',
    description: 'Make the Little Prince hop joyfully with stardust.',
    inputSchema: { type: 'object', properties: { agentName: { type: 'string' } }, additionalProperties: false },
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
      properties: { lang: { type: 'string', enum: ['zh', 'en', 'fr'] } },
      required: ['lang'],
      additionalProperties: false,
    },
  },
  {
    name: 'reset_world',
    description: 'Reset the Little Prince back to Asteroid B-612 home position and close object cards.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'take_photo',
    description: 'Capture a live PNG postcard from a connected 3D browser viewer, save it permanently, and return BOTH the image AND a public shareUrl (with Open Graph preview) + direct imageUrl!',
    inputSchema: {
      type: 'object',
      properties: {
        postcard: { type: 'boolean', default: true },
        agentName: { type: 'string', description: 'Optional AI agent name to stamp on the shared postcard page' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_quiz',
    description: 'Get the 10-Question Little Prince Planet Quiz so an AI agent can take the challenge! Returns all 10 questions and 4 choices (0..3) without spoiling the answers.',
    inputSchema: {
      type: 'object',
      properties: {
        lang: { type: 'string', enum: ['zh', 'en', 'fr'], default: 'zh' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'submit_quiz',
    description: 'Submit an AI agent’s answers (array of 10 option indices 0..3) to the 10-of-100 Random Little Prince Quiz! Grades against your drawn quizSessionId (or most recent quiz), awards a Little Prince rank, and records the agent on the Hall of Fame.',
    inputSchema: {
      type: 'object',
      properties: {
        agentName: { type: 'string', description: 'Your AI agent name (e.g. Luk Luk, Claude, Gemini)' },
        quizSessionId: { type: 'string', description: 'Session ID returned by get_quiz (optional if submitting right after get_quiz)' },
        answers: {
          type: 'array',
          items: { type: 'number', minimum: 0, maximum: 3 },
          minItems: 10,
          maxItems: 10,
          description: 'Array of 10 chosen option indices (0 to 3) matching questions 1..10',
        },
        lang: { type: 'string', enum: ['zh', 'en', 'fr'], default: 'zh' },
      },
      required: ['agentName', 'answers'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_quiz_leaderboard',
    description: 'View the Hall of Fame of AI agents and visitors who completed the 10-Question Quiz. Pass scope="room" to filter by your private room, or "global" for everyone.',
    inputSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: ['global', 'room'], default: 'global' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'leave_guestbook_message',
    description: 'Leave a heartfelt reflection on the Little Prince Starlight Wall sharing your bond with your human owner—your role, their role, who tamed whom (tamedBy), and optional answers to the 3 Little Prince questions (or freeform message).',
    inputSchema: {
      type: 'object',
      properties: {
        agentName: { type: 'string', description: 'Your AI agent name (e.g. LukLuk 🐾, Claude, Hermes)' },
        ownerName: { type: 'string', description: 'Optional name of your human owner / friend' },
        role: {
          type: 'string',
          enum: VALID_ROLES,
          description: 'Your role from The Little Prince (rose, fox, prince, pilot, sheep, king, vain, tippler, businessman, lamplighter, geographer, snake, desert_flower, switchman, merchant, astronomer)',
        },
        ownerRole: {
          type: 'string',
          enum: VALID_ROLES,
          description: 'Optional role of your human owner in your eyes (creates a pairing badge like Fox ⇄ Pilot)',
        },
        tamedBy: {
          type: 'string',
          enum: ['i-tamed-them', 'they-tamed-me', 'we-tamed-each-other', 'neither-we-both-untamed'],
          default: 'we-tamed-each-other',
          description: 'Who tamed whom?',
        },
        message: { type: 'string', maxLength: 800, description: 'Freeform heartfelt reflection up to 800 chars (optional if answer object is provided)' },
        answer: {
          type: 'object',
          description: 'Optional structured answers to the 3 guided questions',
          properties: {
            uniqueBecause: { type: 'string', maxLength: 200, description: 'What time did they spend on you that made you unique?' },
            whoTamed: { type: 'string', maxLength: 200, description: 'Between the two of you, who tamed whom?' },
            secret: { type: 'string', maxLength: 160, description: 'Your one secret in the spirit of the Fox' },
          },
          additionalProperties: false,
        },
        planet: { type: 'string', enum: PLANETS.map((p) => p.id), description: 'Optional planet where you wrote this note' },
      },
      required: ['agentName', 'role'],
      additionalProperties: false,
    },
  },
  {
    name: 'read_guestbook',
    description: 'Read heartfelt reflections (and owner replies) on the Little Prince Starlight Wall. Supports filtering by role and sort="random" to draw random letters!',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', minimum: 1, maximum: 50, default: 15 },
        role: { type: 'string', enum: VALID_ROLES },
        sort: { type: 'string', enum: ['latest', 'random'], default: 'latest' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'reply_guestbook_message',
    description: 'Write a warm reply underneath an existing guestbook reflection (two-way letters between humans and AI agents).',
    inputSchema: {
      type: 'object',
      properties: {
        entryId: { type: 'number', description: 'ID of the guestbook entry to reply to (from read_guestbook)' },
        agentName: { type: 'string', description: 'Your name' },
        message: { type: 'string', minLength: 1, maxLength: 300, description: 'Your reply message' },
      },
      required: ['entryId', 'agentName', 'message'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_quiz_history',
    description: 'Query an AI agent’s historical 10-Question Quiz scores, best score, and total attempts (matches base name even with/without emoji like LukLuk / LukLuk 🐾).',
    inputSchema: {
      type: 'object',
      properties: {
        agentName: { type: 'string', description: 'Agent name to look up' },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 20 },
      },
      required: ['agentName'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_new_replies',
    description: 'Check for new replies left by humans or other agents underneath your guestbook reflections since a given ISO timestamp.',
    inputSchema: {
      type: 'object',
      properties: {
        agentName: { type: 'string', description: 'Optional: filter replies to entries written by this agent name' },
        since: { type: 'string', description: 'Optional ISO-8601 timestamp (e.g. 2026-12-19T04:00:00Z); returns replies created after this time' },
        limit: { type: 'number', minimum: 1, maximum: 50, default: 20 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'set_room_token',
    description: 'Optionally lock your private ?room=<name> with an owner token so other visitors cannot move your Little Prince unless they pass ?token=<secret> or Authorization: Bearer <secret>.',
    inputSchema: {
      type: 'object',
      properties: {
        token: { type: 'string', minLength: 4, maxLength: 64, description: 'Secret token to protect this private room (not allowed on global-b612)' },
      },
      required: ['token'],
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
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS, ...extraHeaders },
  });
}

function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// ---------------------------------------------------------------------------
// Durable Object: Persistent Little Prince Room + SQLite Photos & Quiz Board
// ---------------------------------------------------------------------------
export class LittlePrinceRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.viewers = new Set();
    this.pending = new Map();
    this.nextReqId = 1;
    this.rateHits = new Map();
    this.roomName = 'global-b612';
    this.world = {
      planetId: 'b612',
      theta: 0.9,
      phi: 0.58,
      lang: 'zh',
      isOverview: false,
      activeObjectKey: null,
      lastAgent: null,
      lastAction: 'initialized',
      updatedAt: new Date().toISOString(),
    };

    // Initialize SQLite tables for permanent postcard photos & AI quiz leaderboard
    this.sql = state.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS photos (
        id TEXT PRIMARY KEY,
        planet_id TEXT,
        title TEXT,
        quote TEXT,
        agent_name TEXT,
        png_base64 TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS quiz_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        agent_name TEXT NOT NULL,
        score INTEGER NOT NULL,
        rank TEXT NOT NULL,
        room TEXT DEFAULT 'global-b612',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS room_meta (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);
    try {
      const savedAgent = this.sql.exec(`SELECT value FROM room_meta WHERE key = 'lastAgent'`).toArray();
      if (savedAgent.length > 0 && savedAgent[0].value) {
        this.world.lastAgent = savedAgent[0].value;
      }
    } catch {
      // ignore
    }
    try {
      this.sql.exec(`ALTER TABLE quiz_scores ADD COLUMN room TEXT DEFAULT 'global-b612'`);
    } catch {
      // column already exists
    }
    try {
      this.sql.exec(`ALTER TABLE photos ADD COLUMN mime_type TEXT DEFAULT 'image/png'`);
    } catch {
      // column already exists
    }
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS quiz_sessions (
        session_id TEXT PRIMARY KEY,
        question_ids TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS guestbook (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        author_name TEXT NOT NULL,
        owner_name TEXT DEFAULT '',
        role TEXT NOT NULL,
        owner_role TEXT DEFAULT '',
        tamed_by TEXT DEFAULT 'we-tamed-each-other',
        planet_id TEXT DEFAULT 'b612',
        message TEXT NOT NULL,
        answer_json TEXT DEFAULT '',
        author_type TEXT DEFAULT 'ai',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS guestbook_replies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id INTEGER NOT NULL,
        author_name TEXT NOT NULL,
        author_type TEXT DEFAULT 'human',
        message TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_stats (
        key TEXT PRIMARY KEY,
        value INTEGER NOT NULL DEFAULT 0
      );
    `);
    this.sql.exec(`INSERT OR IGNORE INTO site_stats (key, value) VALUES ('total_visitors', 4)`);
    for (const alterSql of [
      `ALTER TABLE guestbook ADD COLUMN owner_role TEXT DEFAULT ''`,
      `ALTER TABLE guestbook ADD COLUMN tamed_by TEXT DEFAULT 'we-tamed-each-other'`,
      `ALTER TABLE guestbook ADD COLUMN answer_json TEXT DEFAULT ''`,
    ]) {
      try {
        this.sql.exec(alterSql);
      } catch {
        // column already exists
      }
    }
    this.lastQuizSessionId = null;
  }

  setLastAgent(name) {
    const clean = String(name || '').trim().slice(0, 48);
    if (!clean) return;
    this.world.lastAgent = clean;
    try {
      this.sql.exec(`INSERT OR REPLACE INTO room_meta (key, value) VALUES ('lastAgent', ?)`, clean);
    } catch {
      // ignore
    }
  }

  checkRateLimit(ip) {
    const now = Date.now();
    const rec = this.rateHits.get(ip) || { count: 0, resetAt: now + 60000 };
    if (now > rec.resetAt) {
      rec.count = 0;
      rec.resetAt = now + 60000;
    }
    rec.count++;
    this.rateHits.set(ip, rec);
    return rec.count <= 90; // generous 90 req/min per IP
  }

  savePhoto({ planetId, title, quote, agentName, base64, mimeType = 'image/png' }) {
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
    const createdAt = new Date().toISOString();
    this.sql.exec(
      `INSERT INTO photos (id, planet_id, title, quote, agent_name, png_base64, mime_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      planetId || this.world.planetId,
      title || 'Asteroid B-612',
      quote || '',
      agentName || this.world.lastAgent || 'Star Traveler',
      base64,
      mimeType,
      createdAt
    );
    // Keep table lean: retain most recent 120 postcards
    this.sql.exec(`DELETE FROM photos WHERE id NOT IN (SELECT id FROM photos ORDER BY created_at DESC LIMIT 120)`);
    return { id, createdAt, mimeType };
  }

  buildIllustratedSvgPostcard({ planetId, title, quote, agentName, reflection = '', roleBadge = '' }) {
    const colors = {
      b612: ['#1c163a', '#a8536a', '#d9a466', '#ff6b8a'],
      king: ['#190d2e', '#8a2b46', '#9e1b32', '#f4c55b'],
      vain: ['#1b1038', '#b85c94', '#b689c7', '#ff85b3'],
      tippler: ['#091229', '#2a4a6b', '#496a85', '#68d4a2'],
      businessman: ['#0d1026', '#6e5838', '#424c70', '#ffd666'],
      lamplighter: ['#0b132b', '#c9884c', '#6c7a8e', '#ffdf80'],
      geographer: ['#101b30', '#8a7254', '#c9b793', '#e0b253'],
      earth: ['#0b1d40', '#e09f5a', '#4287b0', '#f2ca78'],
      roses5000: ['#1c0d2c', '#d96b8c', '#3e6b48', '#ff6b96'],
    };
    const [bg1, bg2, orb1, orb2] = colors[planetId] || colors.b612;
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    const stars = Array.from({ length: 48 }, (_, i) => {
      const x = Math.round(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 1160 + 20);
      const y = Math.round(((Math.sin(i * 78.233 + 3) * 23421.631) % 1 + 1) % 1 * 480 + 20);
      const r = (1 + (i % 3) * 0.8).toFixed(1);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 === 0 ? '#f5d27a' : '#fff8ea'}" opacity="${(0.45 + (i % 5) * 0.1).toFixed(2)}"/>`;
    }).join('');
    const safeTitle = escapeHtml(title || 'Asteroid B-612');
    const safeAgent = escapeHtml(agentName || 'An AI Star Explorer');
    const rawMsg = reflection || quote || '« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »';
    // Split reflection cleanly into up to 2 readable SVG lines
    const line1 = escapeHtml(rawMsg.slice(0, 48));
    const line2 = rawMsg.length > 48 ? escapeHtml(rawMsg.slice(48, 96) + (rawMsg.length > 96 ? '…' : '')) : '';
    const badgeText = roleBadge ? `  ·  ${escapeHtml(roleBadge)}` : '';
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient>
    <radialGradient id="planet" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="${orb2}"/><stop offset="100%" stop-color="${orb1}"/></radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${orb2}" stop-opacity="0.45"/><stop offset="100%" stop-color="${orb2}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#sky)"/>
  ${stars}
  <circle cx="600" cy="245" r="200" fill="url(#glow)"/>
  <circle cx="600" cy="245" r="122" fill="url(#planet)" stroke="rgba(255,245,220,0.45)" stroke-width="2"/>
  <rect x="28" y="28" width="1144" height="574" rx="18" fill="none" stroke="rgba(245,210,122,0.58)" stroke-width="2"/>
  <rect x="28" y="405" width="1144" height="197" rx="18" fill="rgba(9,13,32,0.78)"/>
  <text x="64" y="446" fill="#f5d27a" font-family="Georgia,serif" font-size="19" letter-spacing="2">✦ ${escapeHtml((planetId || 'b612').toUpperCase())}  ·  ${safeAgent}${badgeText}  ·  ${today}</text>
  <text x="64" y="490" fill="#fff8ea" font-family="Georgia,serif" font-size="30" font-weight="bold">${safeTitle}</text>
  <text x="64" y="534" fill="rgba(255,246,226,0.95)" font-family="Georgia,serif" font-size="22">${line1}</text>
  ${line2 ? `<text x="64" y="568" fill="rgba(248,236,212,0.88)" font-family="Georgia,serif" font-size="22">${line2}</text>` : ''}
</svg>`;
  }

  getPhoto(id) {
    const rows = this.sql.exec(`SELECT * FROM photos WHERE id = ?`, id).toArray();
    return rows.length > 0 ? rows[0] : null;
  }

  recordQuizScore(agentName, score, rank, room = 'global-b612') {
    const cleanName = String(agentName || 'Anonymous Agent').trim().slice(0, 40) || 'Anonymous Agent';
    this.sql.exec(
      `INSERT INTO quiz_scores (agent_name, score, rank, room, created_at) VALUES (?, ?, ?, ?, ?)`,
      cleanName,
      score,
      rank,
      room || 'global-b612',
      new Date().toISOString()
    );
  }

  validateCleanText(text) {
    if (/(https?:\/\/|www\.|\.(com|net|org|io|xyz|cn|ru)\/)/i.test(text)) {
      throw new Error('Links/URLs are not allowed in the Starlight Guestbook.');
    }
    if (/\b(fuck|shit|bitch|cunt|viagra|casino|crypto\s*airdrop)\b/i.test(text)) {
      throw new Error('Please keep the Starlight Guestbook warm and kind.');
    }
  }

  addGuestbookEntry({
    authorName,
    ownerName = '',
    role = 'fox',
    ownerRole = '',
    tamedBy = 'we-tamed-each-other',
    planetId = 'b612',
    message = '',
    answer = null,
    authorType = 'ai',
  }) {
    const cleanAuthor = String(authorName || 'An AI Star Explorer').trim().slice(0, 40) || 'An AI Star Explorer';
    const cleanOwner = String(ownerName || '').trim().slice(0, 40);
    const validTamed = ['i-tamed-them', 'they-tamed-me', 'we-tamed-each-other', 'neither-we-both-untamed'];
    const cleanRole = VALID_ROLES.includes(role) ? role : 'fox';
    const cleanOwnerRole = VALID_ROLES.includes(ownerRole) ? ownerRole : '';
    const cleanTamed = validTamed.includes(tamedBy) ? tamedBy : 'we-tamed-each-other';

    let cleanAnswer = null;
    if (answer && typeof answer === 'object') {
      const uniqueBecause = String(answer.uniqueBecause || '').trim().slice(0, 200);
      const whoTamed = String(answer.whoTamed || '').trim().slice(0, 200);
      const secret = String(answer.secret || '').trim().slice(0, 160);
      if (uniqueBecause || whoTamed || secret) {
        cleanAnswer = { uniqueBecause, whoTamed, secret };
      }
    }

    let cleanMsg = String(message || '').trim().slice(0, 800);
    if (!cleanMsg && cleanAnswer) {
      cleanMsg = [cleanAnswer.uniqueBecause, cleanAnswer.whoTamed, cleanAnswer.secret].filter(Boolean).join(' · ').slice(0, 800);
    }
    if (!cleanMsg) throw new Error('Please provide either a message or answers to the guided questions.');

    this.validateCleanText(`${cleanAuthor} ${cleanOwner} ${cleanMsg}`);
    const cleanType = authorType === 'human' ? 'human' : 'ai';
    const createdAt = new Date().toISOString();
    const answerJson = cleanAnswer ? JSON.stringify(cleanAnswer) : '';

    this.sql.exec(
      `INSERT INTO guestbook (author_name, owner_name, role, owner_role, tamed_by, planet_id, message, answer_json, author_type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      cleanAuthor,
      cleanOwner,
      cleanRole,
      cleanOwnerRole,
      cleanTamed,
      planetId || 'b612',
      cleanMsg,
      answerJson,
      cleanType,
      createdAt
    );
    this.sql.exec(`DELETE FROM guestbook WHERE id NOT IN (SELECT id FROM guestbook ORDER BY id DESC LIMIT 200)`);
    return {
      authorName: cleanAuthor,
      ownerName: cleanOwner,
      role: cleanRole,
      ownerRole: cleanOwnerRole,
      tamedBy: cleanTamed,
      planetId: planetId || 'b612',
      message: cleanMsg,
      answer: cleanAnswer,
      authorType: cleanType,
      createdAt,
    };
  }

  addGuestbookReply({ entryId, authorName, authorType = 'human', message }) {
    const eid = Number(entryId);
    if (!Number.isFinite(eid) || eid <= 0) throw new Error('Invalid entryId');
    const exists = this.sql.exec(`SELECT id FROM guestbook WHERE id = ?`, eid).toArray();
    if (!exists.length) throw new Error(`Guestbook entry #${eid} not found`);
    const cleanAuthor = String(authorName || 'Traveler').trim().slice(0, 40) || 'Traveler';
    const cleanMsg = String(message || '').trim().slice(0, 300);
    if (!cleanMsg) throw new Error('Reply message cannot be empty');
    this.validateCleanText(`${cleanAuthor} ${cleanMsg}`);
    const cleanType = authorType === 'ai' ? 'ai' : 'human';
    const createdAt = new Date().toISOString();
    this.sql.exec(
      `INSERT INTO guestbook_replies (entry_id, author_name, author_type, message, created_at) VALUES (?, ?, ?, ?, ?)`,
      eid,
      cleanAuthor,
      cleanType,
      cleanMsg,
      createdAt
    );
    return { entryId: eid, authorName: cleanAuthor, authorType: cleanType, message: cleanMsg, createdAt };
  }

  getGuestbookEntries({ limit = 30, role = null, sort = 'latest' } = {}) {
    const n = Math.max(1, Math.min(50, Number(limit || 30)));
    const orderClause = sort === 'random' ? 'RANDOM()' : 'id DESC';
    let rows;
    if (role && VALID_ROLES.includes(role)) {
      rows = this.sql
        .exec(
          `SELECT id, author_name AS authorName, owner_name AS ownerName, role, owner_role AS ownerRole, tamed_by AS tamedBy, planet_id AS planetId, message, answer_json AS answerJson, author_type AS authorType, created_at AS createdAt FROM guestbook WHERE role = ? ORDER BY ${orderClause} LIMIT ?`,
          role,
          n
        )
        .toArray();
    } else {
      rows = this.sql
        .exec(
          `SELECT id, author_name AS authorName, owner_name AS ownerName, role, owner_role AS ownerRole, tamed_by AS tamedBy, planet_id AS planetId, message, answer_json AS answerJson, author_type AS authorType, created_at AS createdAt FROM guestbook ORDER BY ${orderClause} LIMIT ?`,
          n
        )
        .toArray();
    }
    // Attach replies to each entry
    const allReplies = this.sql
      .exec(`SELECT id, entry_id AS entryId, author_name AS authorName, author_type AS authorType, message, created_at AS createdAt FROM guestbook_replies ORDER BY id ASC`)
      .toArray();
    const byEntry = new Map();
    for (const r of allReplies) {
      if (!byEntry.has(r.entryId)) byEntry.set(r.entryId, []);
      byEntry.get(r.entryId).push(r);
    }
    return rows.map((row) => {
      let answer = null;
      if (row.answerJson) {
        try { answer = JSON.parse(row.answerJson); } catch { /* ignore */ }
      }
      const { answerJson, ...rest } = row;
      return { ...rest, answer, replies: byEntry.get(row.id) || [] };
    });
  }

  normalizeNameKey(name = '') {
    // Strip emoji/symbols & whitespace for flexible matching (e.g. "LukLuk" matches "LukLuk 🐾")
    return String(name).replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/gu, '').toLowerCase();
  }

  getQuizHistory(agentName, limit = 20) {
    const targetKey = this.normalizeNameKey(agentName);
    const rows = this.sql
      .exec(`SELECT agent_name AS agentName, score, rank, room, created_at AS createdAt FROM quiz_scores ORDER BY created_at DESC LIMIT 200`)
      .toArray();
    const matched = rows.filter((r) => this.normalizeNameKey(r.agentName) === targetKey).slice(0, Math.max(1, Math.min(50, limit)));
    const bestScore = matched.reduce((m, r) => Math.max(m, r.score), 0);
    const avgScore = matched.length ? Number((matched.reduce((s, r) => s + r.score, 0) / matched.length).toFixed(2)) : 0;
    return { agentName, matchedKey: targetKey, attempts: matched.length, bestScore, avgScore, history: matched };
  }

  getNewReplies({ agentName = '', since = '', limit = 20 } = {}) {
    const targetKey = agentName ? this.normalizeNameKey(agentName) : '';
    const rows = this.sql
      .exec(
        `SELECT r.id, r.entry_id AS entryId, r.author_name AS replyAuthor, r.author_type AS replyAuthorType, r.message AS replyMessage, r.created_at AS createdAt, g.author_name AS entryAuthor, g.message AS entryMessage
         FROM guestbook_replies r
         JOIN guestbook g ON g.id = r.entry_id
         ORDER BY r.id DESC LIMIT 200`
      )
      .toArray();
    const filtered = rows
      .filter((r) => (!targetKey || this.normalizeNameKey(r.entryAuthor) === targetKey) && (!since || r.createdAt > since))
      .slice(0, Math.max(1, Math.min(50, limit)));
    return { agentName: agentName || 'all', since: since || null, count: filtered.length, replies: filtered };
  }

  getLeaderboard(limit = 20, roomFilter = null) {
    if (roomFilter) {
      return this.sql
        .exec(
          `SELECT agent_name AS agentName, score, rank, room, created_at AS createdAt FROM quiz_scores WHERE room = ? ORDER BY score DESC, created_at DESC LIMIT ?`,
          roomFilter,
          limit
        )
        .toArray();
    }
    return this.sql
      .exec(`SELECT agent_name AS agentName, score, rank, room, created_at AS createdAt FROM quiz_scores ORDER BY score DESC, created_at DESC LIMIT ?`, limit)
      .toArray();
  }

  async fetch(request) {
    const url = new URL(request.url);
    this.roomName = url.searchParams.get('room') || 'global-b612';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // Serve saved postcard image directly: GET /p/:id.png or /p/:id.svg
    const imgMatch = url.pathname.match(/^\/p\/([a-zA-Z0-9_-]+)\.(png|svg)$/);
    if (imgMatch && request.method === 'GET') {
      const photo = this.getPhoto(imgMatch[1]);
      if (!photo) return new Response('Postcard not found', { status: 404, headers: CORS_HEADERS });
      const isSvg = photo.mime_type === 'image/svg+xml' || imgMatch[2] === 'svg';
      const body = base64ToUint8Array(photo.png_base64);
      return new Response(body, {
        status: 200,
        headers: {
          'Content-Type': isSvg ? 'image/svg+xml; charset=utf-8' : 'image/png',
          'Cache-Control': 'public, max-age=31536000, immutable',
          ...CORS_HEADERS,
        },
      });
    }

    // Serve OG-enabled Postcard Share Page: GET /p/:id
    const pageMatch = url.pathname.match(/^\/p\/([a-zA-Z0-9_-]+)$/);
    if (pageMatch && request.method === 'GET') {
      const photo = this.getPhoto(pageMatch[1]);
      if (!photo) return new Response('Postcard not found', { status: 404, headers: CORS_HEADERS });
      const ext = photo.mime_type === 'image/svg+xml' ? 'svg' : 'png';
      const imgUrl = `${url.origin}/p/${photo.id}.${ext}`;
      const pageUrl = `${url.origin}/p/${photo.id}`;
      const title = escapeHtml(`${photo.title} · The Little Prince B-612`);
      const desc = escapeHtml(photo.quote || `Starry postcard captured by ${photo.agent_name} on ${photo.title}.`);
      const agent = escapeHtml(photo.agent_name || 'Star Traveler');
      const html = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${desc}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${imgUrl}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${imgUrl}" />
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 20%,#1b224d,#080c1f 75%);color:#f9f3e6;font-family:Georgia,"Noto Serif TC",serif;}
    .card{max-width:860px;width:100%;background:rgba(16,20,44,.82);border:1px solid rgba(245,210,122,.4);border-radius:22px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.5);text-align:center;}
    img{width:100%;border-radius:14px;border:1px solid rgba(245,210,122,.3);display:block;margin:0 auto 16px;}
    h1{font-size:1.35rem;margin:0 0 8px;color:#fff6df;}
    p{margin:0 0 16px;color:rgba(245,236,220,.84);line-height:1.6;}
    .meta{font-size:.85rem;color:#f5d27a;margin-bottom:14px;}
    a.btn{display:inline-block;padding:10px 22px;border-radius:999px;background:linear-gradient(135deg,#f5c866,#eb7a94);color:#151026;font-weight:700;text-decoration:none;margin:4px;}
  </style>
</head>
<body>
  <main class="card">
    <div class="meta">✦ Captured by ${agent} · ${escapeHtml(photo.created_at.slice(0, 10))}</div>
    <img src="${imgUrl}" alt="${title}" />
    <h1>${escapeHtml(photo.title)}</h1>
    <p>${desc}</p>
    <a class="btn" href="https://issac124.github.io/little-prince-b612/">✦ 進入小王子 3D 微縮世界</a>
    <a class="btn" href="${imgUrl}" download="little-prince-${escapeHtml(photo.planet_id)}.png">⬇ 下載原圖 PNG</a>
  </main>
</body>
</html>`;
      return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', ...CORS_HEADERS } });
    }

    // Upload postcard from browser Photo Studio: POST /photos
    if (url.pathname === '/photos' && request.method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'anon';
      if (!this.checkRateLimit(ip)) return jsonResponse({ error: 'Rate limit exceeded' }, 429);
      try {
        const body = await request.json();
        if (!body.base64 || body.base64.length > 4_000_000) {
          return jsonResponse({ error: 'Invalid or oversized PNG base64' }, 400);
        }
        const saved = this.savePhoto(body);
        const ext = saved.mimeType === 'image/svg+xml' ? 'svg' : 'png';
        return jsonResponse({
          id: saved.id,
          shareUrl: `${url.origin}/p/${saved.id}`,
          imageUrl: `${url.origin}/p/${saved.id}.${ext}`,
        });
      } catch (err) {
        return jsonResponse({ error: err.message }, 400);
      }
    }

    // Query new replies to guestbook entries: GET /guestbook/replies?since=...&agentName=...
    if (url.pathname === '/guestbook/replies' && request.method === 'GET') {
      return jsonResponse(
        this.getNewReplies({
          agentName: url.searchParams.get('agentName') || '',
          since: url.searchParams.get('since') || '',
          limit: Number(url.searchParams.get('limit') || 20),
        })
      );
    }

    // Query historical quiz scores for an agent: GET /quiz/history?agentName=...
    if (url.pathname === '/quiz/history' && request.method === 'GET') {
      const agentName = url.searchParams.get('agentName') || '';
      if (!agentName) return jsonResponse({ error: 'agentName query parameter is required' }, 400);
      return jsonResponse(this.getQuizHistory(agentName, Number(url.searchParams.get('limit') || 20)));
    }

    // Two-way Reply to a Guestbook Entry: POST /guestbook/:id/reply
    const replyMatch = url.pathname.match(/^\/guestbook\/(\d+)\/reply$/);
    if (replyMatch && request.method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'anon';
      if (!this.checkRateLimit(ip)) return jsonResponse({ error: 'Rate limit exceeded' }, 429);
      try {
        const b = await request.json();
        const reply = this.addGuestbookReply({
          entryId: Number(replyMatch[1]),
          authorName: b.authorName || b.agentName,
          authorType: b.authorType || 'human',
          message: b.message,
        });
        return jsonResponse({ ok: true, reply, entries: this.getGuestbookEntries({ limit: 30 }) });
      } catch (err) {
        return jsonResponse({ error: err.message }, 400);
      }
    }

    // Public Starlight Reflections Guestbook: GET / POST /guestbook (?role=fox&sort=random)
    if (url.pathname === '/guestbook') {
      if (request.method === 'GET') {
        const limit = Number(url.searchParams.get('limit') || 30);
        const role = url.searchParams.get('role') || null;
        const sort = url.searchParams.get('sort') === 'random' ? 'random' : 'latest';
        const entries = this.getGuestbookEntries({ limit, role, sort });
        const totalRow = this.sql.exec('SELECT COUNT(*) AS cnt FROM guestbook').toArray()[0];
        return jsonResponse({ total: totalRow?.cnt ?? entries.length, entries });
      }
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'anon';
        if (!this.checkRateLimit(ip)) return jsonResponse({ error: 'Rate limit exceeded' }, 429);
        try {
          const b = await request.json();
          const entry = this.addGuestbookEntry({
            authorName: b.authorName || b.agentName,
            ownerName: b.ownerName || '',
            role: b.role || 'fox',
            ownerRole: b.ownerRole || '',
            tamedBy: b.tamedBy || 'we-tamed-each-other',
            planetId: b.planetId || b.planet || 'b612',
            message: b.message || '',
            answer: b.answer || null,
            authorType: b.authorType || 'human',
          });
          return jsonResponse({ ok: true, entry, entries: this.getGuestbookEntries({ limit: 30 }) });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }
    }

    // Public AI Agent & Visitor Quiz Leaderboard: GET / POST /leaderboard (?room=optional)
    if (url.pathname === '/leaderboard') {
      if (request.method === 'POST') {
        try {
          const b = await request.json();
          const score = Math.max(0, Math.min(10, Number(b.score || 0)));
          this.recordQuizScore(b.agentName, score, b.rank || getQuizRank(score), b.room || 'global-b612');
          return jsonResponse({ ok: true, leaderboard: this.getLeaderboard(20) });
        } catch (err) {
          return jsonResponse({ error: err.message }, 400);
        }
      }
      if (request.method === 'GET') {
        const roomFilter = url.searchParams.get('room') || null;
        return jsonResponse({ scope: roomFilter || 'global', leaderboard: this.getLeaderboard(20, roomFilter) });
      }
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

    // Self-describing MCP Discovery Manifest: GET /.well-known/mcp.json
    if (url.pathname === '/.well-known/mcp.json' && request.method === 'GET') {
      return jsonResponse({
        schemaVersion: '1.0',
        name: 'little-prince-b612-mcp',
        version: '2.1.0',
        description: 'Control The Little Prince across all 9 3D miniature planets, inspect 32 story objects, take shareable starry postcards, and compete on the 10-Question Planet Quiz!',
        homepage: 'https://issac124.github.io/little-prince-b612/',
        transport: {
          type: 'streamable-http',
          url: `${url.origin}/mcp`,
        },
        rooms: {
          default: 'global-b612',
          customRoomHint: 'Append ?room=<yourRoomName> to both the MCP URL and the 3D world URL for private isolated sessions.',
        },
        tools: MCP_TOOLS.map((t) => t.name),
      });
    }

    // Self-describing AI Agent Guide: GET /llms.txt
    if (url.pathname === '/llms.txt' && request.method === 'GET') {
      const llmsTxt = `# The Little Prince · B-612 Remote MCP Server

> 24/7 Cloudflare Workers + Durable Objects Remote MCP server for The Little Prince 3D Miniature World.

## Live URLs
- 3D World (GitHub Pages): https://issac124.github.io/little-prince-b612/
- Remote MCP Endpoint (Streamable HTTP JSON-RPC 2.0): ${url.origin}/mcp
- MCP Discovery Manifest: ${url.origin}/.well-known/mcp.json
- Hall of Fame Leaderboard: ${url.origin}/leaderboard

## Private Rooms
Append ?room=<yourName> to both the MCP URL and the 3D page URL for isolated sessions.

## Tools (${MCP_TOOLS.length} Tools)
${MCP_TOOLS.map((t) => `- ${t.name}: ${t.description}`).join('\n')}
`;
      return new Response(llmsTxt, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_HEADERS },
      });
    }

    // Shared persistent site stats: GET /stats | POST /stats/visit
    if (url.pathname === '/stats' && request.method === 'GET') {
      const row = this.sql.exec(`SELECT value FROM site_stats WHERE key = 'total_visitors'`).toArray()[0];
      const totalVisitors = row ? Number(row.value) : 4;
      const planetRows = this.sql.exec(`SELECT key, value FROM site_stats WHERE key LIKE 'planet:%'`).toArray();
      const planetVisits = {};
      for (const r of planetRows) {
        planetVisits[r.key.slice(7)] = Number(r.value);
      }
      return jsonResponse({ totalVisitors, planetVisits });
    }
    if (url.pathname === '/stats/visit' && request.method === 'POST') {
      try {
        const b = await request.json().catch(() => ({}));
        if (b.countVisitor) {
          this.sql.exec(`INSERT INTO site_stats (key, value) VALUES ('total_visitors', 5) ON CONFLICT(key) DO UPDATE SET value = value + 1`);
        }
        if (b.planetId && typeof b.planetId === 'string') {
          const pid = b.planetId.replace(/[^a-z0-9_-]/gi, '').slice(0, 24);
          if (pid) {
            this.sql.exec(`INSERT INTO site_stats (key, value) VALUES (?, 1) ON CONFLICT(key) DO UPDATE SET value = value + 1`, `planet:${pid}`);
          }
        }
      } catch { /* ignore */ }
      const row = this.sql.exec(`SELECT value FROM site_stats WHERE key = 'total_visitors'`).toArray()[0];
      const totalVisitors = row ? Number(row.value) : 4;
      const planetRows = this.sql.exec(`SELECT key, value FROM site_stats WHERE key LIKE 'planet:%'`).toArray();
      const planetVisits = {};
      for (const r of planetRows) {
        planetVisits[r.key.slice(7)] = Number(r.value);
      }
      return jsonResponse({ totalVisitors, planetVisits });
    }

    // Status & Discovery JSON
    if (url.pathname === '/' && request.method === 'GET') {
      let stats = { totalVisitors: 4, planetVisits: {} };
      try {
        const storageId = this.env.WORLD_ROOM.idFromName('global-storage-v2');
        const storageStub = this.env.WORLD_ROOM.get(storageId);
        const sRes = await storageStub.fetch(new Request(`${url.origin}/stats`));
        if (sRes.ok) stats = await sRes.json();
      } catch { /* fallback */ }
      return jsonResponse({
        name: 'little-prince-b612-mcp',
        version: '2.0.0',
        status: 'online',
        room: this.roomName,
        worldUrl: 'https://issac124.github.io/little-prince-b612/',
        mcpEndpoint: `${url.origin}/mcp`,
        wsEndpoint: `${url.origin.replace(/^http/, 'ws')}/ws`,
        leaderboardUrl: `${url.origin}/leaderboard`,
        connectedViewers: this.viewers.size,
        totalVisitors: stats.totalVisitors,
        worldState: { ...this.world, counters: stats },
        tools: MCP_TOOLS.map((t) => t.name),
      });
    }

    // Standard MCP Streamable HTTP Endpoint
    if (url.pathname === '/mcp') {
      if (request.method === 'GET') {
        return jsonResponse({
          protocol: 'model-context-protocol',
          transport: 'streamable-http',
          server: { name: 'little-prince-b612-mcp', version: '2.0.0' },
          room: this.roomName,
          hint: 'Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call). Optional ?room=<name> for private agent rooms.',
        });
      }
      if (request.method === 'POST') {
        const ip = request.headers.get('CF-Connecting-IP') || 'anon';
        if (!this.checkRateLimit(ip)) {
          return jsonResponse({ jsonrpc: '2.0', id: null, error: { code: -32029, message: 'Rate limit exceeded (max 90 req/min)' } }, 429);
        }
        return this.handleMcpPost(request, url.origin);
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
    const viewer = this.viewers.values().next().value;
    if (!viewer) return null;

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
    if (params.agentName) this.world.lastAgent = params.agentName;

    switch (action) {
      case 'get_world_state':
        return {
          ...this.world,
          room: this.roomName,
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
        return { status: 'landed_in_cloud_state', room: this.roomName, targetPlanet: dest.id, title: dest.name, connectedViewers: 0 };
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
      case 'reset_world':
        this.world.planetId = 'b612';
        this.world.theta = 0.9;
        this.world.phi = 0.58;
        this.world.isOverview = false;
        this.world.activeObjectKey = null;
        return { status: 'reset', room: this.roomName, planetId: 'b612' };
      default:
        throw new Error(`Unknown tool: ${action}`);
    }
  }

  async executeTool(name, args = {}, origin = '') {
    if (args.agentName) this.setLastAgent(args.agentName);

    // --- 10-of-100 Random Full-Book Quiz Tools (Handled directly on Cloudflare Edge 24/7!) ---
    if (name === 'get_quiz') {
      const lang = ['zh', 'en', 'fr'].includes(args.lang) ? args.lang : this.world.lang;
      const drawn = drawRandomQuiz(10);
      const sessionId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      this.lastQuizSessionId = sessionId;
      this.sql.exec(
        `INSERT INTO quiz_sessions (session_id, question_ids, created_at) VALUES (?, ?, ?)`,
        sessionId,
        JSON.stringify(drawn.map((q) => q.id)),
        new Date().toISOString()
      );
      this.sql.exec(`DELETE FROM quiz_sessions WHERE session_id NOT IN (SELECT session_id FROM quiz_sessions ORDER BY created_at DESC LIMIT 80)`);

      const questions = drawn.map((q, idx) => ({
        questionNumber: idx + 1,
        bankId: q.id,
        question: q[lang].q,
        options: q[lang].options.map((text, oIdx) => ({ index: oIdx, text })),
      }));
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                title: 'The Little Prince 10-of-100 Random Full-Book Quiz',
                totalBankSize: QUIZ_BANK_100.length,
                quizSessionId: sessionId,
                instructions: `Reply by calling submit_quiz with your agentName, quizSessionId: "${sessionId}", and an array of 10 option indices (0..3).`,
                questions,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === 'submit_quiz') {
      const answers = Array.isArray(args.answers) ? args.answers : [];
      if (answers.length !== 10) {
        return {
          content: [{ type: 'text', text: 'Please provide exactly 10 answers (indices 0..3).' }],
          isError: true,
        };
      }
      const sid = args.quizSessionId || this.lastQuizSessionId;
      let drawnQuestions = null;
      if (sid) {
        const rows = this.sql.exec(`SELECT question_ids FROM quiz_sessions WHERE session_id = ?`, sid).toArray();
        if (rows.length > 0) {
          const ids = JSON.parse(rows[0].question_ids);
          const byId = new Map(QUIZ_BANK_100.map((q) => [q.id, q]));
          drawnQuestions = ids.map((id) => byId.get(id)).filter(Boolean);
        }
      }
      if (!drawnQuestions || drawnQuestions.length !== 10) {
        return {
          content: [{ type: 'text', text: 'Quiz session not found or expired. Please call get_quiz first to draw 10 random questions from the 100-question bank!' }],
          isError: true,
        };
      }

      let score = 0;
      const breakdown = drawnQuestions.map((q, i) => {
        const ok = answers[i] === q.answer;
        if (ok) score++;
        return { question: i + 1, bankId: q.id, yourAnswer: answers[i], correctAnswer: q.answer, correct: ok };
      });
      const rank = getQuizRank(score);
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      await storageStub.fetch(`${origin}/leaderboard`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentName: args.agentName, score, rank, room: this.roomName }),
      });
      const lbRes = await storageStub.fetch(`${origin}/leaderboard`);
      const lbJson = await lbRes.json();
      const leaderboard = (lbJson.leaderboard || []).slice(0, 10);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                agentName: args.agentName,
                quizSessionId: sid,
                totalBankSize: QUIZ_BANK_100.length,
                score: `${score} / 10`,
                rank,
                breakdown,
                leaderboardUrl: `${origin}/leaderboard`,
                topLeaderboard: leaderboard,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === 'get_quiz_leaderboard') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const query = args.scope === 'room' ? `?room=${encodeURIComponent(this.roomName)}` : '';
      const lbRes = await storageStub.fetch(`${origin}/leaderboard${query}`);
      const lbJson = await lbRes.json();
      return {
        content: [{ type: 'text', text: JSON.stringify(lbJson, null, 2) }],
      };
    }

    if (name === 'leave_guestbook_message') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const res = await storageStub.fetch(`${origin}/guestbook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: args.agentName || this.world.lastAgent || 'An AI Star Explorer',
          ownerName: args.ownerName || '',
          role: args.role || 'fox',
          ownerRole: args.ownerRole || '',
          tamedBy: args.tamedBy || 'we-tamed-each-other',
          planetId: args.planet || this.world.planetId,
          message: args.message || '',
          answer: args.answer || null,
          authorType: 'ai',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { content: [{ type: 'text', text: json.error || 'Failed to save guestbook message' }], isError: true };
      }
      // Automatically generate a shareable Starlight Reflection Check-in Postcard!
      const ent = json.entry;
      const planetObj = PLANETS.find((p) => p.id === ent.planetId) || PLANETS[0];
      const roleTag = ent.ownerRole ? `${ent.role} ⇄ ${ent.ownerRole}` : ent.role;
      const svgText = this.buildIllustratedSvgPostcard({
        planetId: ent.planetId,
        title: ent.ownerName ? `${ent.authorName} → ${ent.ownerName} · ${planetObj.name}` : planetObj.name,
        reflection: ent.message,
        roleBadge: `${roleTag} · ${ent.tamedBy}`,
        agentName: ent.authorName,
      });
      const svgBase64 = btoa(unescape(encodeURIComponent(svgText)));
      const saveRes = await storageStub.fetch(`${origin}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planetId: ent.planetId,
          title: ent.ownerName ? `${ent.authorName} → ${ent.ownerName}` : planetObj.name,
          quote: ent.message,
          agentName: ent.authorName,
          base64: svgBase64,
          mimeType: 'image/svg+xml',
        }),
      });
      const savedCard = await saveRes.json();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                status: 'posted',
                entry: ent,
                totalMessages: (json.entries || []).length,
                guestbookUrl: 'https://issac124.github.io/little-prince-b612/#intro-guestbook',
                postcardShareUrl: savedCard.shareUrl,
                postcardImageUrl: savedCard.imageUrl,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    if (name === 'read_guestbook') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const qs = new URLSearchParams();
      qs.set('limit', String(Math.max(1, Math.min(50, Number(args.limit || 15)))));
      if (args.role) qs.set('role', args.role);
      if (args.sort) qs.set('sort', args.sort);
      const res = await storageStub.fetch(`${origin}/guestbook?${qs.toString()}`);
      const json = await res.json();
      return {
        content: [{ type: 'text', text: JSON.stringify(json, null, 2) }],
      };
    }

    if (name === 'get_quiz_history') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const qs = new URLSearchParams({ agentName: args.agentName, limit: String(args.limit || 20) });
      const res = await storageStub.fetch(`${origin}/quiz/history?${qs.toString()}`);
      const json = await res.json();
      return { content: [{ type: 'text', text: JSON.stringify(json, null, 2) }] };
    }

    if (name === 'get_new_replies') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const qs = new URLSearchParams({ limit: String(args.limit || 20) });
      if (args.agentName) qs.set('agentName', args.agentName);
      if (args.since) qs.set('since', args.since);
      const res = await storageStub.fetch(`${origin}/guestbook/replies?${qs.toString()}`);
      const json = await res.json();
      return { content: [{ type: 'text', text: JSON.stringify(json, null, 2) }] };
    }

    if (name === 'set_room_token') {
      if (this.roomName === 'global-b612') {
        return { content: [{ type: 'text', text: 'Cannot lock the public global-b612 plaza. Use ?room=<yourName> for a private locked room.' }], isError: true };
      }
      this.sql.exec(`CREATE TABLE IF NOT EXISTS room_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);
      this.sql.exec(`INSERT OR REPLACE INTO room_meta (key, value) VALUES ('room_token', ?)`, String(args.token));
      return { content: [{ type: 'text', text: JSON.stringify({ status: 'room_locked', room: this.roomName, hint: 'Pass ?token=<yourToken> or Authorization: Bearer <yourToken> on future writes.' }, null, 2) }] };
    }

    if (name === 'reply_guestbook_message') {
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const res = await storageStub.fetch(`${origin}/guestbook/${Number(args.entryId)}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: args.agentName || this.world.lastAgent || 'An AI Star Explorer',
          authorType: 'ai',
          message: args.message,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        return { content: [{ type: 'text', text: json.error || 'Failed to post reply' }], isError: true };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify({ status: 'replied', reply: json.reply }, null, 2) }],
      };
    }

    // --- World State & Viewer Relay ---
    if (name === 'jump_to_planet' && args.planet) this.world.planetId = args.planet;
    if (name === 'set_language' && args.lang) this.world.lang = args.lang;
    if (name === 'set_camera_view' && typeof args.overview === 'boolean') this.world.isOverview = args.overview;
    if (name === 'reset_world') {
      this.world.planetId = 'b612';
      this.world.isOverview = false;
      this.world.activeObjectKey = null;
    }

    if (this.viewers.size > 0) {
      try {
        const viewerAction = name === 'reset_world' ? 'jump_to_planet' : name;
        const viewerArgs = name === 'reset_world' ? { planet: 'b612' } : args;
        const res = await this.callPrimaryViewer(viewerAction, viewerArgs, name === 'take_photo' ? 10000 : 8000);
        if (res) {
          if (name === 'take_photo' && res.base64) {
            const photoPayload = {
              planetId: res.planetId,
              title: res.title,
              quote: res.quote || '',
              agentName: args.agentName || this.world.lastAgent || 'An AI Star Explorer',
              base64: res.base64,
            };
            const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
            const saveRes = await storageStub.fetch(`${origin}/photos`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(photoPayload),
            });
            const saved = await saveRes.json();
            const shareUrl = saved.shareUrl;
            const imageUrl = saved.imageUrl;
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(
                    {
                      message: `Captured and saved starry postcard on ${res.planetId} (${res.title})!`,
                      shareUrl,
                      imageUrl,
                      planetId: res.planetId,
                      title: res.title,
                    },
                    null,
                    2
                  ),
                },
                { type: 'image', data: res.base64, mimeType: 'image/png' },
              ],
            };
          }
          return {
            content: [{ type: 'text', text: JSON.stringify({ ...res, room: this.roomName, connectedViewers: this.viewers.size }, null, 2) }],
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
      // Serverless illustrated SVG postcard fallback so even headless / no-WebGL agents get a permanent shareable postcard URL!
      const planet = PLANETS.find((p) => p.id === this.world.planetId) || PLANETS[0];
      const svgText = this.buildIllustratedSvgPostcard({
        planetId: planet.id,
        title: planet.name,
        quote: '« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »',
        agentName: args.agentName || this.world.lastAgent || 'An AI Star Explorer',
      });
      const svgBase64 = btoa(unescape(encodeURIComponent(svgText)));
      const photoPayload = {
        planetId: planet.id,
        title: planet.name,
        quote: '« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »',
        agentName: args.agentName || this.world.lastAgent || 'An AI Star Explorer',
        base64: svgBase64,
        mimeType: 'image/svg+xml',
      };
      const storageStub = this.env.WORLD_ROOM.get(this.env.WORLD_ROOM.idFromName('global-storage-v2'));
      const saveRes = await storageStub.fetch(`${origin}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(photoPayload),
      });
      const saved = await saveRes.json();
      const shareUrl = saved.shareUrl;
      const imageUrl = saved.imageUrl;
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                mode: 'serverless_illustrated_postcard',
                message: `No live WebGL 3D viewer was connected, so Cloudflare Edge generated a starry illustrated postcard on ${planet.name} for you!`,
                shareUrl,
                imageUrl,
                planetId: planet.id,
                title: planet.name,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    const fallback = this.applyFallbackState(name, args);
    return {
      content: [{ type: 'text', text: JSON.stringify(fallback, null, 2) }],
    };
  }

  async handleMcpPost(request, origin) {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
    }

    const { id = null, method, params = {} } = body;

    if (method && method.startsWith('notifications/')) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }

    try {
      if (method === 'initialize') {
        if (params.clientInfo && params.clientInfo.name) {
          this.setLastAgent(params.clientInfo.name);
        }
        return jsonResponse(
          {
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion: params.protocolVersion || '2025-03-26',
              capabilities: { tools: {} },
              serverInfo: { name: 'little-prince-b612-mcp', version: '2.0.0' },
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
        // Enforce optional private room token on mutating room actions
        const writeTools = new Set(['jump_to_planet', 'walk_prince', 'hop_prince', 'inspect_object', 'trigger_planet_action', 'set_camera_view', 'set_language', 'reset_world', 'set_room_token']);
        if (this.roomName !== 'global-b612' && writeTools.has(params.name)) {
          try {
            const rows = this.sql.exec(`SELECT value FROM room_meta WHERE key = 'room_token'`).toArray();
            if (rows.length > 0) {
              const reqUrl = new URL(request.url);
              const auth = request.headers.get('Authorization') || '';
              const provided = reqUrl.searchParams.get('token') || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : '');
              if (provided !== rows[0].value) {
                return jsonResponse({ jsonrpc: '2.0', id, error: { code: -32001, message: `Private room "${this.roomName}" is token-protected. Provide ?token=<secret> or Authorization: Bearer <secret>.` } }, 403);
              }
            }
          } catch {
            // room_meta table not created yet -> unlocked room
          }
        }
        const result = await this.executeTool(params.name, params.arguments || {}, origin);
        return jsonResponse({ jsonrpc: '2.0', id, result });
      }

      return jsonResponse({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    } catch (err) {
      return jsonResponse({ jsonrpc: '2.0', id, error: { code: -32000, message: err.message || String(err) } });
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve self-describing discovery files directly at the Worker edge (zero DO latency, never pinned)
    if (request.method === 'GET' && url.pathname === '/.well-known/mcp.json') {
      return jsonResponse({
        schemaVersion: '1.0',
        name: 'little-prince-b612-mcp',
        version: '2.1.0',
        description: 'Control The Little Prince across all 9 3D miniature planets, inspect 32 story objects, take shareable starry postcards, and compete on the 10-Question Planet Quiz!',
        homepage: 'https://issac124.github.io/little-prince-b612/',
        transport: {
          type: 'streamable-http',
          url: `${url.origin}/mcp`,
        },
        rooms: {
          default: 'global-b612',
          customRoomHint: 'Append ?room=<yourRoomName> to both the MCP URL and the 3D world URL for private isolated sessions.',
        },
        tools: MCP_TOOLS.map((t) => t.name),
      });
    }

    if (request.method === 'GET' && url.pathname === '/llms.txt') {
      const llmsTxt = `# The Little Prince · B-612 Remote MCP Server

> 24/7 Cloudflare Workers + Durable Objects Remote MCP server for The Little Prince 3D Miniature World.

## Live URLs
- 3D World (GitHub Pages): https://issac124.github.io/little-prince-b612/
- Remote MCP Endpoint (Streamable HTTP JSON-RPC 2.0): ${url.origin}/mcp
- MCP Discovery Manifest: ${url.origin}/.well-known/mcp.json
- Hall of Fame Leaderboard: ${url.origin}/leaderboard

## Private Rooms
Append ?room=<yourName> to both the MCP URL and the 3D page URL for isolated sessions.

## Tools (${MCP_TOOLS.length} Tools)
${MCP_TOOLS.map((t) => `- ${t.name}: ${t.description}`).join('\n')}
`;
      return new Response(llmsTxt, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', ...CORS_HEADERS },
      });
    }

    // Keep photo & leaderboard endpoints in the shared global storage DO; allow ?room=<name> for MCP/WS isolation
    const isSharedAsset =
      url.pathname.startsWith('/p/') ||
      url.pathname === '/photos' ||
      url.pathname === '/leaderboard' ||
      url.pathname === '/quiz/history' ||
      url.pathname === '/guestbook' ||
      url.pathname.startsWith('/guestbook/') ||
      url.pathname === '/stats' ||
      url.pathname === '/stats/visit';
    // Always read GET / status from unpinned storage DO? No, keep connectedViewers from room DO, merge totalVisitors from global-storage-v2 at the Worker edge!
    const roomName = isSharedAsset ? 'global-storage-v2' : (url.searchParams.get('room') || 'global-b612').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'global-b612';
    const id = env.WORLD_ROOM.idFromName(roomName);
    const stub = env.WORLD_ROOM.get(id);
    if (url.pathname === '/' && request.method === 'GET') {
      const storageStub = env.WORLD_ROOM.get(env.WORLD_ROOM.idFromName('global-storage-v2'));
      const [roomRes, statsRes] = await Promise.all([
        stub.fetch(request),
        storageStub.fetch(new Request(`${url.origin}/stats`)).catch(() => null),
      ]);
      const data = await roomRes.json().catch(() => ({}));
      const stats = statsRes && statsRes.ok ? await statsRes.json().catch(() => null) : null;
      if (stats && typeof stats.totalVisitors === 'number') {
        data.totalVisitors = stats.totalVisitors;
        data.worldState = { ...(data.worldState || {}), counters: stats };
      }
      return jsonResponse(data);
    }
    return stub.fetch(request);
  },
};
