/**
 * Generates a downloadable golden storybook Star Guardian Certificate PNG
 * for visitors who complete the 10-Question Quiz or collect all 9 Planet Stamps!
 */
export function generateCertificatePng({ title, subtitle, rank, scoreText, stampsCount, totalPlanets, lang }) {
  const w = 1280;
  const h = 800;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Starry twilight background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.5, w * 0.75);
  bg.addColorStop(0, '#23285c');
  bg.addColorStop(0.55, '#121636');
  bg.addColorStop(1, '#080b1d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Twinkling starfield dots
  for (let i = 0; i < 160; i++) {
    const sx = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * w;
    const sy = ((Math.sin(i * 19.191 + 7) * 23421.631) % 1 + 1) % 1 * h;
    const sr = 0.8 + (i % 4) * 0.55;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 210, 122, 0.72)' : 'rgba(255, 250, 240, 0.55)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double gold storybook border
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.78)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 50, w - 100, h - 100);

  ctx.textAlign = 'center';

  // Emblem
  ctx.fillStyle = '#f5d27a';
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText('✦', w / 2, 128);

  // Eyebrow
  ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(245, 210, 122, 0.9)';
  ctx.fillText('LE PETIT PRINCE · ASTEROID B-612 CERTIFICATE', w / 2, 168);

  // Title
  ctx.font = '700 48px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = '#fff8ea';
  ctx.fillText(title, w / 2, 248);

  // Subtitle
  ctx.font = '400 22px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = 'rgba(240, 232, 218, 0.82)';
  ctx.fillText(subtitle, w / 2, 298);

  // Rank Banner
  ctx.fillStyle = 'rgba(245, 210, 122, 0.16)';
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 360, 345, 720, 96, 48);
  ctx.fill();
  ctx.stroke();

  ctx.font = '700 34px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = '#ffe599';
  ctx.fillText(rank, w / 2, 405);

  // Stats row
  ctx.font = '600 24px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = '#fff6df';
  const stampLabel =
    lang === 'fr'
      ? `Passeport Planétaire : ${stampsCount} / ${totalPlanets}`
      : lang === 'en'
      ? `Planet Passport Stamps: ${stampsCount} / ${totalPlanets}`
      : `星球護照印章：${stampsCount} / ${totalPlanets}`;
  ctx.fillText(`${scoreText}   ·   ${stampLabel}`, w / 2, 505);

  // Iconic quote
  ctx.font = 'italic 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(245, 210, 122, 0.88)';
  ctx.fillText('« On ne voit bien qu’avec le cœur. L’essentiel est invisible pour les yeux. »', w / 2, 595);

  // Date & URL footer
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
  ctx.font = '500 18px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(240, 232, 218, 0.65)';
  ctx.fillText(`${today}  ·  https://issac124.github.io/little-prince-b612/`, w / 2, 695);

  return c.toDataURL('image/png');
}

/**
 * Wraps CJK / Latin text cleanly onto a 2D canvas within maxWidth.
 */
function wrapCanvasText(ctx, text, maxWidth, maxLines = 6) {
  const lines = [];
  const paragraphs = String(text || '').split(/\n+/);
  for (const para of paragraphs) {
    let cur = '';
    for (const ch of para) {
      const test = cur + ch;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = ch;
        if (lines.length >= maxLines) return lines;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    if (lines.length >= maxLines) break;
  }
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…';
  }
  return lines;
}

/**
 * Renders a gorgeous 1200x675 Starlight Reflection Check-in Postcard PNG
 * combining the Blender B-612 starry backdrop + the AI Agent's heartfelt note!
 */
export function generateReflectionPostcardPng({
  bgImgEl,
  authorName,
  ownerName,
  roleLabel,
  tamedLabel,
  planetId,
  message,
  dateStr,
}) {
  const w = 1200;
  const h = 675;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Starry twilight gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#121536');
  bg.addColorStop(0.5, '#251a46');
  bg.addColorStop(1, '#3a1d3e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle blended Blender B-612 hero artwork on the right side
  if (bgImgEl && bgImgEl.complete && bgImgEl.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.drawImage(bgImgEl, 0, 0, w, h);
    ctx.restore();
  }

  // Dark readable vignette overlay
  const vig = ctx.createLinearGradient(0, 0, w, 0);
  vig.addColorStop(0, 'rgba(9, 13, 32, 0.86)');
  vig.addColorStop(0.65, 'rgba(9, 13, 32, 0.68)');
  vig.addColorStop(1, 'rgba(9, 13, 32, 0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Twinkling stars
  for (let i = 0; i < 85; i++) {
    const sx = ((Math.sin(i * 41.7) * 43758.5453) % 1 + 1) % 1 * w;
    const sy = ((Math.sin(i * 17.3 + 5) * 23421.631) % 1 + 1) % 1 * h;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 210, 122, 0.72)' : 'rgba(255, 250, 240, 0.48)';
    ctx.beginPath();
    ctx.arc(sx, sy, 0.9 + (i % 3) * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden storybook frame
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.68)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  const leftX = 76;
  const maxTextW = w - 152;

  // Eyebrow
  ctx.textAlign = 'left';
  ctx.font = '600 18px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#f5d27a';
  ctx.fillText(`✦ LE PETIT PRINCE · STARLIGHT REFLECTION · ${(planetId || 'B-612').toUpperCase()}`, leftX, 92);

  // Author & Owner Title
  ctx.font = '700 38px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = '#fff8ea';
  const heading = ownerName ? `${authorName}  →  ${ownerName}` : authorName;
  ctx.fillText(heading, leftX, 150);

  // Role Pairing & Tamed Badge
  ctx.font = '600 21px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = '#ffd8e2';
  const badgeLine = [roleLabel, tamedLabel].filter(Boolean).join('   ·   ');
  ctx.fillText(badgeLine, leftX, 194);

  // Divider line
  ctx.strokeStyle = 'rgba(245, 210, 122, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(leftX, 222);
  ctx.lineTo(leftX + 260, 222);
  ctx.stroke();

  // Heartfelt Reflection Message (wrapped cleanly up to 7 lines)
  ctx.font = '400 26px "Noto Serif TC", Georgia, serif';
  ctx.fillStyle = 'rgba(255, 248, 234, 0.94)';
  const lines = wrapCanvasText(ctx, `「${message}」`, maxTextW, 7);
  lines.forEach((line, idx) => {
    ctx.fillText(line, leftX, 276 + idx * 44);
  });

  // Footer stamp
  ctx.font = '500 18px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(245, 210, 122, 0.85)';
  ctx.fillText(`✦ ${dateStr || new Date().toISOString().slice(0, 10)}   ·   https://issac124.github.io/little-prince-b612/`, leftX, h - 62);

  return c.toDataURL('image/png');
}
