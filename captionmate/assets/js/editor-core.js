// Canvas document model + renderer for the thumbnail editor. All positions are fractions of the canvas so a
// design can change size without distortion. Font size is a fraction of sqrt(width*height).
export const SIZES = {
  yt: [1280, 720], igpost: [1080, 1080], igportrait: [1080, 1350], igstory: [1080, 1920], fb: [1200, 630], tiktok: [1080, 1920],
};
export const FONTS = [
  ['Cairo, "Segoe UI", Tahoma, Arial, sans-serif', 'Cairo / Sans'],
  ['"Arial Black", Impact, "Segoe UI", Arial, sans-serif', 'Heavy'],
  ['Georgia, "Times New Roman", "Noto Naskh Arabic", serif', 'Serif'],
  ['"Courier New", monospace', 'Mono'],
  ['"Trebuchet MS", "Segoe UI", Tahoma, sans-serif', 'Rounded'],
];
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
export const isRtl = (s) => RTL.test(s);
export const uid = () => Math.random().toString(36).slice(2, 9);

export function newDoc(w = 1280, h = 720) {
  return { w, h, bg: { kind: 'gradient', c1: '#1b2a6b', c2: '#7b2ff7', angle: 35, img: null, zoom: 1, px: 0.5, py: 0.5 }, adj: { bright: 0, contrast: 0, tint: '#ff7a00', tintAmt: 0 }, layers: [] };
}
export const textLayer = (o = {}) => ({ id: uid(), type: 'text', text: '', x: 0.06, y: 0.55, w: 0.88, fs: 0.085, font: FONTS[0][0], bold: true, color: '#ffffff', align: 'center', bgOn: false, bgColor: '#000000', bgAlpha: 0.55, stroke: '#000000', strokeW: 0.12, opacity: 1, ...o });
export const shapeLayer = (type, o = {}) => ({ id: uid(), type, x: 0.1, y: 0.1, w: 0.3, h: 0.25, fill: '#ffcc00', opacity: 0.9, ...o });
export const imageLayer = (img, o = {}) => ({ id: uid(), type: 'image', img, x: 0.55, y: 0.1, w: 0.4, h: 0.4, opacity: 1, ...o });

const imgCache = new Map();
export function loadImg(src) {
  if (imgCache.has(src)) return imgCache.get(src);
  const p = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image-decode')); i.src = src; });
  imgCache.set(src, p); return p;
}

export function layoutText(ctx, L, W, H) {
  const px = Math.max(8, L.fs * Math.sqrt(W * H));
  const fam = L.font;
  ctx.font = `${L.bold ? '700' : '400'} ${px}px ${fam}`;
  const rtl = isRtl(L.text);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  const maxW = Math.max(20, L.w * W - px * 0.8);
  const lines = [];
  for (const para of String(L.text || '').split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines.push(''); continue; }
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
    }
    lines.push(cur);
  }
  const lh = px * 1.28;
  const h = lines.length * lh + px * 0.5;
  return { px, lines, lh, rtl, box: { x: L.x * W, y: L.y * H, w: L.w * W, h } };
}
export function layerBox(ctx, L, W, H) {
  if (L.type === 'text') return layoutText(ctx, L, W, H).box;
  return { x: L.x * W, y: L.y * H, w: L.w * W, h: L.h * H };
}

function drawBg(ctx, doc, W, H, imgs) {
  const b = doc.bg;
  if (b.kind === 'color') { ctx.fillStyle = b.c1; ctx.fillRect(0, 0, W, H); }
  else if (b.kind === 'gradient' || !b.img) {
    const a = (b.angle || 0) * Math.PI / 180, cx = W / 2, cy = H / 2, r = Math.hypot(W, H) / 2;
    const g = ctx.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.addColorStop(0, b.c1); g.addColorStop(1, b.c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = b.c1 || '#000'; ctx.fillRect(0, 0, W, H);
    const im = imgs[b.img];
    if (im) {
      // cover fit, then zoom and pan (crop). Never stretches.
      const base = Math.max(W / im.width, H / im.height) * (b.zoom || 1);
      const dw = im.width * base, dh = im.height * base;
      const dx = (W - dw) * (b.px ?? 0.5), dy = (H - dh) * (b.py ?? 0.5);
      ctx.drawImage(im, dx, dy, dw, dh);
    }
  }
}
function adjust(ctx, W, H, adj) {
  const br = (adj.bright || 0) / 100, ct = (adj.contrast || 0) / 100;
  if (br || ct) {
    const d = ctx.getImageData(0, 0, W, H), p = d.data, f = (259 * (ct * 255 + 255)) / (255 * (259 - ct * 255));
    for (let i = 0; i < p.length; i += 4) for (let c = 0; c < 3; c++) { let v = p[i + c] + br * 255; v = f * (v - 128) + 128; p[i + c] = v < 0 ? 0 : v > 255 ? 255 : v; }
    ctx.putImageData(d, 0, 0);
  }
  if (adj.tintAmt > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, adj.tintAmt / 100); ctx.fillStyle = adj.tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

/** Render the whole design into ctx (size W x H). imgs: map id -> HTMLImageElement. */
export function render(ctx, doc, W, H, imgs, sel = null, opts = {}) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  drawBg(ctx, doc, W, H, imgs);
  if ((doc.adj.bright || doc.adj.contrast || doc.adj.tintAmt)) adjust(ctx, W, H, doc.adj);
  for (const L of doc.layers) {
    ctx.save(); ctx.globalAlpha = L.opacity ?? 1;
    if (L.type === 'rect') { ctx.fillStyle = L.fill; ctx.fillRect(L.x * W, L.y * H, L.w * W, L.h * H); }
    else if (L.type === 'ellipse') { ctx.fillStyle = L.fill; ctx.beginPath(); ctx.ellipse((L.x + L.w / 2) * W, (L.y + L.h / 2) * H, L.w * W / 2, L.h * H / 2, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (L.type === 'image') {
      const im = imgs[L.img];
      if (im) { const bw = L.w * W, bh = L.h * H, s = Math.min(bw / im.width, bh / im.height); const dw = im.width * s, dh = im.height * s; ctx.drawImage(im, L.x * W + (bw - dw) / 2, L.y * H + (bh - dh) / 2, dw, dh); }
    } else if (L.type === 'text' && L.text) {
      const m = layoutText(ctx, L, W, H);
      if (L.bgOn) { ctx.save(); ctx.globalAlpha = (L.opacity ?? 1) * L.bgAlpha; ctx.fillStyle = L.bgColor; const r = m.px * 0.25; roundRect(ctx, m.box.x, m.box.y, m.box.w, m.box.h, r); ctx.fill(); ctx.restore(); }
      ctx.font = `${L.bold ? '700' : '400'} ${m.px}px ${L.font}`; ctx.direction = m.rtl ? 'rtl' : 'ltr'; ctx.textBaseline = 'top';
      ctx.lineJoin = 'round'; ctx.miterLimit = 2;
      const pad = m.px * 0.4;
      m.lines.forEach((ln, i) => {
        let x; const y = m.box.y + pad * 0.6 + i * m.lh + (m.lh - m.px) / 2;
        if (L.align === 'center') { ctx.textAlign = 'center'; x = m.box.x + m.box.w / 2; }
        else if (L.align === 'right') { ctx.textAlign = 'right'; x = m.box.x + m.box.w - pad; }
        else { ctx.textAlign = 'left'; x = m.box.x + pad; }
        if (L.strokeW > 0) { ctx.strokeStyle = L.stroke; ctx.lineWidth = L.strokeW * m.px * 0.5; ctx.strokeText(ln, x, y); }
        ctx.fillStyle = L.color; ctx.fillText(ln, x, y);
      });
    }
    ctx.restore();
  }
  if (opts.safe) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.setLineDash([12, 8]); ctx.lineWidth = Math.max(2, W / 400); ctx.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9); ctx.restore(); }
  if (sel) {
    const L = doc.layers.find((l) => l.id === sel);
    if (L) {
      const b = layerBox(ctx, L, W, H); const lw = Math.max(2, W / 450);
      ctx.save(); ctx.strokeStyle = '#19a7ff'; ctx.lineWidth = lw; ctx.setLineDash([lw * 4, lw * 3]); ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.setLineDash([]); ctx.fillStyle = '#fff'; const hs = Math.max(10, W / 70); ctx.fillRect(b.x + b.w - hs / 2, b.y + b.h - hs / 2, hs, hs); ctx.strokeRect(b.x + b.w - hs / 2, b.y + b.h - hs / 2, hs, hs); ctx.restore();
    }
  }
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

export function hitTest(ctx, doc, W, H, px, py) {
  for (let i = doc.layers.length - 1; i >= 0; i--) {
    const b = layerBox(ctx, doc.layers[i], W, H);
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return doc.layers[i];
  }
  return null;
}
export function onHandle(ctx, L, W, H, px, py) {
  const b = layerBox(ctx, L, W, H), hs = Math.max(18, W / 40);
  return Math.abs(px - (b.x + b.w)) < hs && Math.abs(py - (b.y + b.h)) < hs;
}

// Validate and normalise an uploaded image. Accepts PNG/JPEG/WebP only (checked by file signature, not name),
// decodes it, and re-encodes through a canvas so no foreign payload survives.
export async function readSafeImage(file, maxMB = 8, maxDim = 2560) {
  if (file.size > maxMB * 1024 * 1024) throw Object.assign(new Error('too-big'), { code: 'big', n: maxMB });
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const jpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const webp = head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 && head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
  if (!(png || jpg || webp)) throw Object.assign(new Error('bad-type'), { code: 'bad' });
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(Object.assign(new Error('decode'), { code: 'bad' })); i.src = url; });
    const s = Math.min(1, maxDim / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL(png || webp ? 'image/png' : 'image/jpeg', 0.92);
  } finally { URL.revokeObjectURL(url); }
}
