# Little Prince B-612 MCP Server

讓任何支援 **Model Context Protocol (MCP)** 嘅 AI Agent（Antigravity、Claude Desktop、Cursor、Gemini CLI 等）直接進入《小王子》3D 微縮世界，控制小王子漫步、跳躍、飛往各星球、互動睇物件故事同影相！

## 安裝

```bash
cd mcp-server
npm install
```

## 連接到 AI Agent（MCP 設定範例）

喺你嘅 MCP 設定檔（例如 `mcp_config.json` / `claude_desktop_config.json`）加入：

```json
{
  "mcpServers": {
    "little-prince-b612": {
      "command": "node",
      "args": ["/home/issac/.gemini/antigravity/scratch/little-prince-b612/mcp-server/index.js"]
    }
  }
}
```

## 連接瀏覽器畫面

- **本機開發版**：打開 `http://localhost:5173/` 會自動連線至 `ws://127.0.0.1:8765`。
- **GitHub Pages 線上版**：打開 `https://issac124.github.io/little-prince-b612/?mcp=ws://127.0.0.1:8765` 即刻連到你本機嘅 MCP Server！

## 支援嘅 MCP Tools
- `get_world_state` — 讀取目前星球、小王子座標、語言、訪客數與可點擊物件列表
- `list_planets` — 列出全部 9 個星球與到訪次數
- `jump_to_planet` — 控制小王子跟隨候鳥飛往指定星球
- `walk_prince` — 控制小王子沿球面朝東南西北漫步
- `hop_prince` — 令小王子跳躍
- `inspect_object` — 點擊並讀取星球上任何一件 3D 物件嘅故事
- `trigger_planet_action` — 觸發星球專屬互動（睇日落、點燈、喚醒 5000 玫瑰等）
- `set_camera_view` — 切換星海全景或旋轉 3D 鏡頭
- `set_language` — 切換 `zh` / `en` / `fr`
- `take_photo` — 拍攝目前 3D 畫面並將 PNG 相片回傳俾 AI Agent 睇！
