// Video renderer: narration audio + shots + caption/translation layer -> recorded video.

export function pickMime(prefer) {
  const all = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a',
    'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm',
  ];
  if (typeof MediaRecorder === 'undefined') return '';
  let list = all;
  if (prefer === 'webm') list = all.filter((m) => m.indexOf('webm') > -1).concat(all.filter((m) => m.indexOf('webm') < 0));
  if (prefer === 'mp4') list = all.filter((m) => m.indexOf('mp4') > -1).concat(all.filter((m) => m.indexOf('mp4') < 0));
  for (const m of list) { try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) {} }
  return '';
}

export function dimensions(size) {
  const w = Number(size && size.w) || 1080;
  const h = Number(size && size.h) || 1920;
  return { w: w - (w % 2), h: h - (h % 2) };
}

function loadImage(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('الصورة مش بتتقرأ'));
    img.src = url;
  });
}

function loadVideo(url) {
  return new Promise((res, rej) => {
    const v = document.createElement('video');
    v.src = url; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.setAttribute('playsinline', '');
    v.onloadeddata = () => res(v);
    v.onerror = () => rej(new Error('الفيديو مش بيتقرأ'));
  });
}

export async function prepareMedia(scenes) {
  const out = [];
  for (const s of scenes) {
    const m = s.media || { kind: 'none' };
    if (m.kind === 'video' && m.url) out.push({ kind: 'video', el: await loadVideo(m.url) });
    else if (m.kind === 'image' && m.url) out.push({ kind: 'image', el: await loadImage(m.url) });
    else out.push({ kind: 'none', el: null });
  }
  return out;
}

export async function buildAudio(scenes, audioCtx, gap) {
  const buffers = [];
  for (const s of scenes) {
    if (!s.audioBlob) throw new Error('فيه مشهد من غير صوت. ولّد الصوت الأول.');
    const arr = await s.audioBlob.arrayBuffer();
    buffers.push(await audioCtx.decodeAudioData(arr.slice(0)));
  }
  const sr = audioCtx.sampleRate;
  const gapFrames = Math.floor(gap * sr);
  const totalFrames = buffers.reduce((a, b) => a + b.length, 0) + gapFrames * Math.max(0, buffers.length - 1);
  const buf = audioCtx.createBuffer(2, totalFrames, sr);
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  let at = 0;
  const spans = [];
  buffers.forEach((b, i) => {
    const start = at;
    for (let ch = 0; ch < 2; ch++) {
      const src = b.getChannelData(Math.min(ch, b.numberOfChannels - 1));
      const dst = ch === 0 ? L : R;
      for (let j = 0; j < src.length; j++) dst[start + j] = src[j];
    }
    at += b.length;
    spans.push({ start: start / sr, dur: b.length / sr });
    if (i < buffers.length - 1) at += gapFrames;
  });
  return { buffer: buf, spans, total: totalFrames / sr };
}

// ---------- drawing ----------
function drawCover(ctx, el, W, H, zoom, panX, panY) {
  const sw = el.videoWidth || el.naturalWidth || el.width;
  const sh = el.videoHeight || el.naturalHeight || el.height;
  if (!sw || !sh) return;
  const scale = Math.max(W / sw, H / sh) * zoom;
  const dw = sw * scale, dh = sh * scale;
  const dx = (W - dw) / 2 + (panX || 0) * (dw - W) / 2;
  const dy = (H - dh) / 2 + (panY || 0) * (dh - H) / 2;
  ctx.drawImage(el, dx, dy, dw, dh);
}

function easeInOut(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

// Real Ken Burns: every shot gets its own direction, eased, scaled by the chosen intensity.
export function motionPlan(i, local, dur, level) {
  const inten = level === 'strong' ? 1.7 : level === 'calm' ? 0.55 : 1;
  const kb = 0.12 * inten;
  const p = Math.min(1, local / Math.max(0.8, dur));
  const e = easeInOut(p);
  const dir = ((i % 4) + 4) % 4;
  let zoom = 1; let panX = 0; let panY = 0;
  if (dir === 0) zoom = 1 + kb * e;
  else if (dir === 1) zoom = 1 + kb * (1 - e);
  else if (dir === 2) { zoom = 1 + kb * 0.6; panX = (0.5 - e) * 0.22 * inten; }
  else { zoom = 1 + kb * 0.6; panX = (e - 0.5) * 0.2 * inten; panY = (e - 0.5) * 0.1 * inten; }
  return { zoom, panX, panY };
}

function procedural(ctx, W, H, t, look) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  if (look.grade === 'night') { g.addColorStop(0, '#050b18'); g.addColorStop(1, '#0d1a2e'); }
  else if (look.grade === 'sepia') { g.addColorStop(0, '#1a1206'); g.addColorStop(1, '#3a2a10'); }
  else { g.addColorStop(0, '#0a0f16'); g.addColorStop(1, '#1b2530'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) {
    const x = (W * (0.15 + 0.18 * i) + Math.sin(t * 0.25 + i) * W * 0.05);
    const rg = ctx.createLinearGradient(x, 0, x + W * 0.12, H);
    rg.addColorStop(0, 'rgba(255,220,150,0.16)');
    rg.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + W * 0.10, 0); ctx.lineTo(x + W * 0.22, H); ctx.lineTo(x + W * 0.06, H);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 40; i++) {
    const px = ((i * 97 + t * 14 * (1 + (i % 5))) % (W + 40)) - 20;
    const py = ((i * 173 + t * 9 * (1 + (i % 3))) % (H + 40)) - 20;
    ctx.fillStyle = 'rgba(255,235,190,' + (0.05 + 0.10 * ((i % 7) / 7)) + ')';
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function crossPath(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const w = s * 0.18, h = s, bar = s * 0.5;
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w, h);
  ctx.rect(-bar / 2, -h / 2 + h * 0.26, bar, w);
  ctx.restore();
}

function drawCrosses(ctx, W, H, t, look) {
  const col = look.cross === 'white' ? '255,255,255' : look.cross === 'cream' ? '255,240,210' : '255,214,130';
  const n = 5;
  for (let i = 0; i < n; i++) {
    const base = (i + 0.5) / n;
    const x = W * base + Math.sin(t * 0.35 + i * 1.7) * W * 0.035;
    const y = H * (0.12 + 0.72 * ((i * 0.37 + t * 0.045) % 1));
    const s = H * (0.028 + 0.016 * ((i % 3) / 2));
    const a = 0.10 + 0.10 * Math.abs(Math.sin(t * 0.6 + i));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(' + col + ',0.9)'; ctx.shadowBlur = s * 0.35;
    ctx.fillStyle = 'rgb(' + col + ')';
    crossPath(ctx, x, y, s, Math.sin(t * 0.4 + i) * 0.12);
    ctx.fill();
    ctx.restore();
  }
}

function grade(ctx, W, H, look) {
  const map = { warm: 'rgba(255,170,70,0.07)', sepia: 'rgba(120,80,20,0.12)', night: 'rgba(0,25,70,0.20)', cool: 'rgba(0,90,130,0.07)', vivid: 'rgba(255,60,60,0.03)' };
  const c = map[look.grade] || 'rgba(0,0,0,0)';
  ctx.fillStyle = c; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

const RTL_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
function dirOf(text) { return RTL_RE.test(String(text || '')) ? 'rtl' : 'ltr'; }

function wrap(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawKaraoke(ctx, W, H, text, cfg, alpha, yBase, size, weight, stroke, active) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
  ctx.font = weight + ' ' + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif';
  const space = ctx.measureText(' ').width;
  const widths = words.map((w) => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  const maxW = W * 0.86;
  const scale = total > maxW ? maxW / total : 1;
  ctx.translate(W / 2, yBase);
  ctx.scale(scale, scale);
  let x = total / 2;
  for (let i = 0; i < words.length; i++) {
    const w = widths[i];
    const cx = x - w / 2;
    if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = 'rgba(0,0,0,0.72)'; ctx.lineJoin = 'round'; ctx.strokeText(words[i], cx, 0); }
    ctx.fillStyle = i === active ? (cfg.highlight || '#ffd166') : (cfg.color || '#ffffff');
    ctx.fillText(words[i], cx, 0);
    x -= w + space;
  }
  ctx.restore();
}

function drawCaption(ctx, W, H, text, cfg, alpha, yBase, opts) {
  if (!text || alpha <= 0) return;
  const o = opts || {};
  const anim = cfg.anim || 'fade';
  const size = Math.round(H * (cfg.size || 0.040));
  const weight = cfg.weight === 'normal' ? '600' : '800';
  const stroke = cfg.stroke === false ? 0 : size * 0.22;
  const tIn = o.tIn == null ? 1 : Math.max(0, Math.min(1, o.tIn));
  if (anim === 'karaoke') { drawKaraoke(ctx, W, H, text, cfg, alpha, yBase, size, weight, stroke, o.wordIdx || 0); return; }
  let body = text;
  if (anim === 'type') body = text.slice(0, Math.max(1, Math.ceil(text.length * Math.min(1, tIn * 1.8))));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.direction = dirOf(body);
  ctx.font = weight + ' ' + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif';
  let y = yBase;
  if (anim === 'slide') y += (1 - tIn) * size * 1.8;
  if (anim === 'pop') { const sc = 0.84 + 0.16 * Math.min(1, tIn * 1.5); ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.translate(-W / 2, -y); }
  const lines = wrap(ctx, body, W * 0.86);
  const lh = size * 1.34;
  let yy = y - (lines.length - 1) * lh / 2;
  for (const line of lines) {
    if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = 'rgba(0,0,0,0.72)'; ctx.lineJoin = 'round'; ctx.strokeText(line, W / 2, yy); }
    ctx.fillStyle = cfg.color || '#ffffff';
    ctx.fillText(line, W / 2, yy);
    yy += lh;
  }
  ctx.restore();
}

function drawOnscreen(ctx, W, H, text, look, alpha, t) {
  if (!text || alpha <= 0) return;
  const size = Math.round(H * 0.052);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = dirOf(text);
  ctx.font = '800 ' + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif';
  const lines = wrap(ctx, text, W * 0.8);
  let y = H * 0.20;
  const pop = look.textAnim === 'pop' ? 0.92 + 0.08 * Math.min(1, t * 4) : 1;
  ctx.translate(W / 2, y); ctx.scale(pop, pop); ctx.translate(-W / 2, -y);
  for (const line of lines) {
    ctx.lineWidth = size * 0.26; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.lineJoin = 'round';
    ctx.strokeText(line, W / 2, y);
    const g = ctx.createLinearGradient(0, y - size, 0, y + size);
    g.addColorStop(0, '#fff3d0'); g.addColorStop(1, '#e3b34a');
    ctx.fillStyle = g; ctx.fillText(line, W / 2, y);
    y += size * 1.3;
  }
  ctx.restore();
}

// ---------- main ----------
export function makeMusicBuffer(audioCtx, seconds, kind) {
  const sr = audioCtx.sampleRate;
  const n = Math.max(1, Math.floor(seconds * sr));
  const buf = audioCtx.createBuffer(2, n, sr);
  const chords = kind === 'warm'
    ? [[220.0, 261.6, 329.6], [196.0, 246.9, 293.7], [174.6, 220.0, 261.6], [196.0, 246.9, 329.6]]
    : [[196.0, 233.1, 293.7], [174.6, 220.0, 261.6], [146.8, 196.0, 233.1], [174.6, 220.0, 293.7]];
  const bar = Math.max(2.5, seconds / Math.max(1, Math.ceil(seconds / 6)));
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const ci = Math.min(chords.length - 1, Math.floor(t / bar) % chords.length);
      const local = t % bar;
      const env = Math.min(1, local / 0.9) * Math.min(1, (bar - local) / 1.2);
      let v = 0;
      for (let k = 0; k < chords[ci].length; k++) {
        const f = chords[ci][k] * (ch === 0 ? 1 : 1.002);
        v += Math.sin(2 * Math.PI * f * t + k) / (k + 1.6);
      }
      v *= env * 0.12 * (0.85 + 0.15 * Math.sin(t * 0.6));
      lp = lp + 0.06 * (v - lp);
      d[i] = lp;
    }
  }
  return buf;
}

export async function renderVideo(o) {
  const { scenes, look, textCfg, size, canvas, onProgress, isStopped } = o;
  const { w: W, h: H } = dimensions(size);
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const mime = pickMime(o.format);
  if (!mime) throw new Error('المتصفح ده مش بيدعم تسجيل الفيديو.');

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') await audioCtx.resume();
  const gap = 0.24;
  const { buffer, spans, total } = await buildAudio(scenes, audioCtx, gap);
  const media = await prepareMedia(scenes);

  const dest = audioCtx.createMediaStreamDestination();
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  src.connect(dest);
  const monitor = audioCtx.createGain(); monitor.gain.value = 1; src.connect(monitor); monitor.connect(audioCtx.destination);

  let musicSrc = null;
  const music = o.music || { mode: 'none' };
  try {
    if (music.mode && music.mode !== 'none') {
      let mbuf = null;
      if (music.mode === 'file' && music.blob) {
        mbuf = await audioCtx.decodeAudioData((await music.blob.arrayBuffer()).slice(0));
      } else {
        mbuf = makeMusicBuffer(audioCtx, total + 1, music.mode);
      }
      if (mbuf) {
        musicSrc = audioCtx.createBufferSource();
        musicSrc.buffer = mbuf; musicSrc.loop = true;
        const g = audioCtx.createGain(); g.gain.value = Math.max(0, Math.min(0.5, music.volume == null ? 0.16 : music.volume));
        musicSrc.connect(g); g.connect(dest); g.connect(audioCtx.destination);
      }
    }
  } catch (e) { musicSrc = null; }

  const stream = canvas.captureStream(30);
  dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.round(W * H * 4.2), audioBitsPerSecond: 128000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };

  const prev = document.createElement('canvas'); prev.width = W; prev.height = H;
  const pctx = prev.getContext('2d');

  const done = new Promise((res) => { rec.onstop = () => res(); });
  let stopped = false;
  const stopAll = () => { if (!stopped) { stopped = true; try { rec.stop(); } catch (e) {} try { src.stop(); } catch (e) {} try { if (musicSrc) musicSrc.stop(); } catch (e) {} media.forEach((m) => { if (m.kind === 'video') m.el.pause(); }); } };

  rec.start(1000);
  const t0 = audioCtx.currentTime + 0.12;
  src.start(t0);
  if (musicSrc) { try { musicSrc.start(t0); } catch (e) {} }
  let activeIdx = -1;
  let lastFrameAt = 0;

  const sceneAt = (t) => {
    for (let i = 0; i < spans.length; i++) {
      const s = spans[i];
      if (t >= s.start && t < s.start + s.dur + gap) return { i, local: Math.max(0, Math.min(s.dur, t - s.start)), dur: s.dur };
    }
    return { i: spans.length - 1, local: spans[spans.length - 1].dur, dur: spans[spans.length - 1].dur };
  };

  await new Promise((resolve) => {
    const frame = () => {
      const now = audioCtx.currentTime;
      const t = Math.max(0, now - t0);
      const { i, local, dur } = sceneAt(t);
      const scene = scenes[i] || scenes[scenes.length - 1];
      const m = media[i] || { kind: 'none' };

      if (i !== activeIdx) {
        if (activeIdx >= 0) {
          pctx.clearRect(0, 0, W, H);
          pctx.drawImage(canvas, 0, 0); // keep previous frame for the transition
          const pm = media[activeIdx];
          if (pm.kind === 'video') pm.el.pause();
        }
        activeIdx = i;
        if (m.kind === 'video') { try { m.el.currentTime = 0; m.el.play(); } catch (e) {} }
      }

      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      const useProc = look.forceProcedural || m.kind === 'none';
      const mp = motionPlan(i, local, dur, look.motionLevel);
      if (useProc) {
        ctx.save();
        ctx.translate(W / 2, H / 2); ctx.scale(mp.zoom, mp.zoom); ctx.translate(-W / 2, -H / 2);
        procedural(ctx, W, H, t, look);
        ctx.restore();
      } else if (m.kind === 'video') {
        if (m.el.ended) { try { m.el.currentTime = 0; m.el.play(); } catch (e) {} }
        drawCover(ctx, m.el, W, H, mp.zoom, mp.panX, mp.panY);
      } else if (m.kind === 'image') {
        drawCover(ctx, m.el, W, H, mp.zoom, mp.panX, mp.panY);
      }
      grade(ctx, W, H, look);
      drawCrosses(ctx, W, H, t, look);

      // transition from the previous scene
      const transLen = look.transitionLen || (look.transition === 'slide' ? 0.30 : 0.45);
      if (local < transLen && i > 0) {
        const p = easeInOut(local / transLen);
        ctx.save();
        ctx.globalAlpha = 1 - p;
        if (look.transition === 'slide') ctx.translate(-W * p * 0.35, 0);
        else if (look.transition === 'zoom') { ctx.translate(W / 2, H / 2); ctx.scale(1 + p * 0.25, 1 + p * 0.25); ctx.translate(-W / 2, -H / 2); }
        ctx.drawImage(prev, 0, 0, W, H);
        ctx.restore();
      }

      // on-screen headline
      const inT = Math.min(1, local / 0.45);
      drawOnscreen(ctx, W, H, scene.onscreen, look, inT * (local > dur - 0.4 ? Math.max(0, (dur - local) / 0.4) : 1), local);

      // caption layer
      if (textCfg.mode !== 'none' && scene.chunks && scene.chunks.length) {
        const totalChars = scene.chunks.reduce((a, c) => a + (c.text || '').length, 0) || 1;
        let acc = 0, idx = 0, inChunk = 0;
        for (let k = 0; k < scene.chunks.length; k++) {
          const c = scene.chunks[k];
          const share = ((c.text || '').length / totalChars) * dur;
          if (local < acc + share || k === scene.chunks.length - 1) { idx = k; inChunk = Math.max(0, local - acc); break; }
          acc += share;
        }
        const c = scene.chunks[idx];
        const share = Math.max(0.6, ((c.text || '').length / totalChars) * dur);
        let shown = c.text;
        if (textCfg.mode === 'word') {
          const words = (c.text || '').split(/\s+/).filter(Boolean);
          const wTotal = words.reduce((a, w) => a + w.length, 0) || 1;
          let a2 = 0; let cut = words.length;
          for (let k = 0; k < words.length; k++) {
            const share2 = (words[k].length / wTotal) * share;
            if (inChunk < a2 + share2) { cut = k + 1; break; }
            a2 += share2;
          }
          shown = words.slice(0, Math.max(1, cut)).join(' ');
        }
        const alpha = Math.min(1, inChunk / 0.16) * (idx === scene.chunks.length - 1 ? 1 : Math.min(1, (share - inChunk) / 0.12));
        const pos = textCfg.pos === 'top' ? 0.30 : textCfg.pos === 'middle' ? 0.52 : 0.80;
        const y = H * pos;
        let widx = 0;
        if (textCfg.anim === 'karaoke') {
          const words = (c.text || '').split(/\s+/).filter(Boolean);
          const wTotal = words.reduce((a, w) => a + w.length, 0) || 1;
          let a3 = 0;
          for (let k = 0; k < words.length; k++) { const sh = (words[k].length / wTotal) * share; if (inChunk < a3 + sh) { widx = k; break; } a3 += sh; widx = Math.min(words.length - 1, k); }
          shown = c.text;
        }
        drawCaption(ctx, W, H, shown, { size: textCfg.size, color: textCfg.color, anim: textCfg.anim, weight: textCfg.weight, stroke: textCfg.stroke }, alpha, y, { tIn: inChunk / 0.28, wordIdx: widx });
        if (textCfg.translation && c.translation) {
          ctx.save();
          ctx.direction = 'ltr'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.globalAlpha = alpha * 0.92;
          const fs = Math.round(H * (textCfg.size || 0.040) * 0.62);
          ctx.font = '600 ' + fs + 'px "Segoe UI",Tahoma,sans-serif';
          const tl = wrap(ctx, c.translation, W * 0.84);
          let ty = y + (H * 0.040) * 1.5;
          for (const line of tl) {
            ctx.lineWidth = fs * 0.25; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(line, W / 2, ty);
            ctx.fillStyle = '#ffe9b0'; ctx.fillText(line, W / 2, ty);
            ty += fs * 1.25;
          }
          ctx.restore();
        }
      }

      if (onProgress) onProgress(Math.min(1, t / total));
      if (isStopped && isStopped()) { stopAll(); resolve(); return; }
      if (t >= total + 0.35) { stopAll(); resolve(); return; }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  await done;
  let blob = new Blob(chunks, { type: mime.split(';')[0] });
  try { await audioCtx.close(); } catch (e) {}
  if (!blob.size) throw new Error('التسجيل رجع فاضي. جرّب تاني.');
  let isMp4 = false;
  try {
    const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    isMp4 = head[4] === 0x66 && head[5] === 0x74 && head[6] === 0x79 && head[7] === 0x70;
  } catch (e) {}
  const ext = isMp4 ? 'mp4' : 'webm';
  if (!isMp4 && blob.type !== 'video/webm') blob = new Blob([blob], { type: 'video/webm' });
  return { blob, mime: isMp4 ? 'video/mp4' : 'video/webm', duration: total, ext };
}
