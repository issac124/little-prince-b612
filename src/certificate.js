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
