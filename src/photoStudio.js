/**
 * In-world Photo / Storybook Postcard Capture Studio
 * Captures the live Three.js WebGL canvas cleanly (either raw or framed as a poetic postcard).
 */
export function captureWorldPhoto({ composer, renderer, fallbackImgEl, planetCode, planetTitle, quote, postcard = true }) {
  let src = null;
  let w = 1280;
  let h = 720;

  if (composer && renderer) {
    // Force a fresh render right before reading the drawing buffer
    composer.render();
    src = renderer.domElement;
    w = src.width;
    h = src.height;
  } else if (fallbackImgEl && fallbackImgEl.complete && fallbackImgEl.naturalWidth > 0) {
    src = fallbackImgEl;
    w = fallbackImgEl.naturalWidth;
    h = fallbackImgEl.naturalHeight;
  }

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (src) {
    ctx.drawImage(src, 0, 0, w, h);
  } else {
    const gradBg = ctx.createLinearGradient(0, 0, 0, h);
    gradBg.addColorStop(0, '#141838');
    gradBg.addColorStop(1, '#3b2448');
    ctx.fillStyle = gradBg;
    ctx.fillRect(0, 0, w, h);
  }

  if (postcard) {
    // Bottom dreamy gradient for crisp quote legibility
    const gradH = Math.round(h * 0.28);
    const grad = ctx.createLinearGradient(0, h - gradH, 0, h);
    grad.addColorStop(0, 'rgba(9, 13, 32, 0)');
    grad.addColorStop(0.55, 'rgba(9, 13, 32, 0.58)');
    grad.addColorStop(1, 'rgba(9, 13, 32, 0.88)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, h - gradH, w, gradH);

    // Subtle golden storybook frame border
    const pad = Math.max(14, Math.round(Math.min(w, h) * 0.022));
    ctx.strokeStyle = 'rgba(245, 210, 122, 0.52)';
    ctx.lineWidth = Math.max(1.5, w * 0.0014);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    const textPad = pad + Math.round(w * 0.022);
    const titleSize = Math.max(18, Math.round(w * 0.022));
    const codeSize = Math.max(12, Math.round(w * 0.012));
    const quoteSize = Math.max(14, Math.round(w * 0.0145));

    // Planet Code + Date stamp
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    ctx.font = `600 ${codeSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillStyle = 'rgba(245, 210, 122, 0.92)';
    ctx.fillText(`✦ ${planetCode}  ·  ${today}`, textPad, h - pad - titleSize - quoteSize - 26);

    // Planet Title
    ctx.font = `700 ${titleSize}px "Noto Serif TC", Georgia, serif`;
    ctx.fillStyle = '#fff8ea';
    ctx.fillText(planetTitle, textPad, h - pad - quoteSize - 16);

    // Quote (single-line truncated nicely if very long)
    ctx.font = `400 ${quoteSize}px "Noto Serif TC", Georgia, serif`;
    ctx.fillStyle = 'rgba(248, 236, 212, 0.88)';
    const maxW = w - textPad * 2;
    let qText = quote || '';
    while (qText.length > 10 && ctx.measureText(qText).width > maxW) {
      qText = qText.slice(0, -2) + '…';
    }
    ctx.fillText(qText, textPad, h - pad - 10);
  }

  return out.toDataURL('image/png');
}
