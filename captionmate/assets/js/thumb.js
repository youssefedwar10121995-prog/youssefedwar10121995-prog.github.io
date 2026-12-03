import { CM, t, h, $, toast, downloadBlob, slug, initChrome } from './common.js';
import * as store from './storage.js';
import { SIZES, FONTS, newDoc, textLayer, shapeLayer, imageLayer, loadImg, render, hitTest, onHandle, layerBox, readSafeImage, uid } from './editor-core.js';
import { THUMB_TEMPLATES } from './thumbtemplates.js';
import { generateImages, blobToDataUrl } from './providers.js';
import { getKey, getSelection } from './keys.js';
import { errText } from './errors.js';

const STYLES = ['cinematic', 'professional', 'educational', 'news', 'tech', 'gaming', 'sports', 'business', 'documentary', 'minimal', 'realistic', 'creative'];
const STYLE_PROMPT = { cinematic: 'cinematic lighting, dramatic, film still', professional: 'clean professional studio look', educational: 'clear, bright, friendly educational look', news: 'news broadcast look, serious', tech: 'modern technology look, sleek', gaming: 'energetic gaming look, vivid neon', sports: 'dynamic sports action look', business: 'corporate business look', documentary: 'documentary photography, natural', minimal: 'minimal, lots of empty space, simple shapes', realistic: 'photorealistic', creative: 'creative artistic illustration' };
const KINDS = ['yt', 'edu', 'news', 'tech', 'gaming', 'sports', 'business'];

let doc = newDoc(), imgsData = {}, imgs = {}, sel = null, hist = [], hi = -1, canvas, ctx, showSafe = false, sizeKey = 'yt', editingItemId = null, refs = { person: null, product: null, reference: null };

const snap = () => JSON.stringify(doc);
function commit() { hist = hist.slice(0, hi + 1); hist.push(snap()); if (hist.length > 80) hist.shift(); hi = hist.length - 1; updUndo(); }
function restore(s) { doc = JSON.parse(s); if (!doc.layers.some((l) => l.id === sel)) sel = null; redraw(); buildProps(); updUndo(); }
function undo() { if (hi > 0) { hi--; restore(hist[hi]); } }
function redo() { if (hi < hist.length - 1) { hi++; restore(hist[hi]); } }
function updUndo() { const u = $('#undoBtn'), r = $('#redoBtn'); if (u) u.disabled = hi <= 0; if (r) r.disabled = hi >= hist.length - 1; }

async function ensureImg(id) { if (!imgs[id] && imgsData[id]) imgs[id] = await loadImg(imgsData[id]); }
async function addImgData(dataUrl) { const id = uid(); imgsData[id] = dataUrl; await ensureImg(id); return id; }
function redraw() { if (!canvas) return; render(ctx, doc, doc.w, doc.h, imgs, sel, { safe: showSafe }); }

function setSize(key, custom) {
  const [w, hh] = custom || SIZES[key];
  doc.w = w; doc.h = hh; sizeKey = key; canvas.width = w; canvas.height = hh;
  $('#canvasWrap').style.aspectRatio = `${w} / ${hh}`; $('#sizeInfo').textContent = `${w}×${hh}`;
}
function resizeTo(key) { setSize(key); redraw(); commit(); }

function selected() { return doc.layers.find((l) => l.id === sel); }
function select(id) { sel = id; redraw(); buildProps(); buildLayers(); }

// ---------- pointer interaction ----------
function pt(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * (doc.w / r.width), (e.clientY - r.top) * (doc.h / r.height)]; }
function bindCanvas() {
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = pt(e);
    const cur = selected();
    if (cur && onHandle(ctx, cur, doc.w, doc.h, x, y)) { drag = { mode: 'resize', L: cur, x, y, ow: cur.w, oh: cur.h }; }
    else { const L = hitTest(ctx, doc, doc.w, doc.h, x, y); if (L) { select(L.id); drag = { mode: 'move', L, x, y, ox: L.x, oy: L.y }; } else select(null); }
    if (drag) canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return; const [x, y] = pt(e), L = drag.L, dx = (x - drag.x) / doc.w, dy = (y - drag.y) / doc.h;
    if (drag.mode === 'move') { L.x = drag.ox + dx; L.y = drag.oy + dy; } else { L.w = Math.max(0.05, drag.ow + dx); if (L.type !== 'text') L.h = Math.max(0.03, drag.oh + dy); }
    redraw();
  });
  const end = () => { if (drag) { drag = null; commit(); buildProps(); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    const L = selected(); if (!L) return; const st = e.shiftKey ? 0.02 : 0.005;
    const mv = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (mv) { e.preventDefault(); L.x += mv[0]; L.y += mv[1]; redraw(); commit(); }
    if (e.key === 'Delete') delLayer();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
  });
}

// ---------- layers ----------
function addLayer(L) { doc.layers.push(L); sel = L.id; redraw(); buildProps(); buildLayers(); commit(); }
function delLayer() { const i = doc.layers.findIndex((l) => l.id === sel); if (i < 0) return; doc.layers.splice(i, 1); sel = null; redraw(); buildProps(); buildLayers(); commit(); }
function move(dir) { const i = doc.layers.findIndex((l) => l.id === sel); const j = i + dir; if (i < 0 || j < 0 || j >= doc.layers.length) return; [doc.layers[i], doc.layers[j]] = [doc.layers[j], doc.layers[i]]; redraw(); buildLayers(); commit(); }
function buildLayers() {
  const box = $('#layerList'); if (!box) return; box.replaceChildren();
  [...doc.layers].reverse().forEach((L) => box.append(h('button', { type: 'button', class: 'layer-row' + (L.id === sel ? ' on' : ''), onclick: () => select(L.id) },
    L.type === 'text' ? '“' + (L.text || '…').slice(0, 24) + '”' : L.type === 'image' ? '🖼 ' + t('th.addImage') : L.type === 'rect' ? '▭ ' + t('th.addRect') : '◯ ' + t('th.addEllipse'))));
}
const num = (id, label, min, max, step, val, on, fmt) => {
  const out = h('output', {}, fmt ? fmt(val) : val);
  const inp = h('input', { id, type: 'range', min, max, step, value: val });
  inp.addEventListener('input', () => { out.textContent = fmt ? fmt(+inp.value) : inp.value; on(+inp.value, false); });
  inp.addEventListener('change', () => on(+inp.value, true));
  return h('div', { class: 'field row' }, h('label', { for: id }, label), inp, out);
};
function prop(label, el, id) { return h('div', { class: 'field row' }, h('label', { for: id }, label), el); }
function buildProps() {
  const box = $('#props'); if (!box) return; box.replaceChildren();
  const L = selected();
  if (!L) { box.append(h('p', { class: 'muted' }, t('th.noLayer'))); return; }
  const ch = (key, v, final = true) => { L[key] = v; redraw(); if (final) commit(); };
  if (L.type === 'text') {
    const ta = h('textarea', { id: 'pText', rows: 3, dir: 'auto', 'aria-label': t('th.addText') }); ta.value = L.text;
    ta.addEventListener('input', () => { L.text = ta.value; redraw(); buildLayersLight(); }); ta.addEventListener('change', () => commit());
    box.append(ta,
      prop(t('th.font'), h('select', { id: 'pFont', onchange: (e) => ch('font', e.target.value) }, FONTS.map(([v, n]) => h('option', { value: v, selected: v === L.font }, n))), 'pFont'),
      num('pSize', t('th.fontSize'), 2, 30, 0.5, Math.round(L.fs * 200) / 2, (v, f) => ch('fs', v / 100 * 1, f), (v) => v),
      prop(t('th.color'), h('input', { id: 'pColor', type: 'color', value: L.color, oninput: (e) => ch('color', e.target.value, false), onchange: () => commit() }), 'pColor'),
      prop(t('th.bold'), h('input', { id: 'pBold', type: 'checkbox', checked: L.bold, onchange: (e) => ch('bold', e.target.checked) }), 'pBold'),
      prop(t('th.align'), h('select', { id: 'pAlign', onchange: (e) => ch('align', e.target.value) }, ['left', 'center', 'right'].map((a) => h('option', { value: a, selected: a === L.align }, a))), 'pAlign'),
      prop(t('th.outline'), h('input', { id: 'pStroke', type: 'color', value: L.stroke, oninput: (e) => ch('stroke', e.target.value, false), onchange: () => commit() }), 'pStroke'),
      num('pStrokeW', t('th.outline'), 0, 0.5, 0.01, L.strokeW, (v, f) => ch('strokeW', v, f)),
      prop(t('th.textBgOn'), h('input', { id: 'pBgOn', type: 'checkbox', checked: L.bgOn, onchange: (e) => ch('bgOn', e.target.checked) }), 'pBgOn'),
      prop(t('th.textBg'), h('input', { id: 'pBgColor', type: 'color', value: L.bgColor, oninput: (e) => ch('bgColor', e.target.value, false), onchange: () => commit() }), 'pBgColor'),
      num('pBgAlpha', t('th.opacity'), 0, 1, 0.05, L.bgAlpha, (v, f) => ch('bgAlpha', v, f)));
  } else if (L.type === 'rect' || L.type === 'ellipse') {
    box.append(prop(t('th.fill'), h('input', { id: 'pFill', type: 'color', value: L.fill, oninput: (e) => ch('fill', e.target.value, false), onchange: () => commit() }), 'pFill'),
      num('pOp', t('th.opacity'), 0.05, 1, 0.05, L.opacity, (v, f) => ch('opacity', v, f)));
  } else box.append(num('pOp', t('th.opacity'), 0.05, 1, 0.05, L.opacity, (v, f) => ch('opacity', v, f)));
  box.append(h('div', { class: 'btn-row' },
    h('button', { class: 'btn small', type: 'button', onclick: () => move(1) }, t('th.up')),
    h('button', { class: 'btn small', type: 'button', onclick: () => move(-1) }, t('th.down')),
    h('button', { class: 'btn small danger', type: 'button', onclick: delLayer }, t('th.delete'))));
}
function buildLayersLight() { buildLayers(); }

// ---------- background / adjustments ----------
function buildBg() {
  const b = doc.bg, box = $('#bgPanel'); box.replaceChildren();
  const set = (k, v, f = true) => { b[k] = v; redraw(); if (f) commit(); };
  box.append(
    prop(t('th.bgColor'), h('input', { id: 'bgC1', type: 'color', value: b.c1, oninput: (e) => { b.c1 = e.target.value; if (b.kind === 'image') { /* keep image */ } else if (b.kind === 'gradient') { /* gradient */ } redraw(); }, onchange: () => commit() }), 'bgC1'),
    prop(t('th.bgGradient'), h('input', { id: 'bgC2', type: 'color', value: b.c2, oninput: (e) => { b.c2 = e.target.value; if (b.kind === 'color') b.kind = 'gradient'; redraw(); }, onchange: () => commit() }), 'bgC2'),
    h('div', { class: 'btn-row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { b.kind = 'color'; b.img = null; redraw(); commit(); buildBg(); } }, t('th.remove')),
      h('label', { class: 'btn small' }, t('th.upload'), h('input', { id: 'bgUpload', type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true, onchange: (e) => pickImage(e, async (url) => { const id = await addImgData(url); b.img = id; b.kind = 'image'; b.zoom = 1; b.px = 0.5; b.py = 0.5; redraw(); commit(); buildBg(); }) }))));
  if (b.kind === 'image' && b.img) box.append(h('h4', {}, t('th.crop')),
    num('cropZ', t('th.zoom'), 1, 3, 0.05, b.zoom, (v, f) => set('zoom', v, f), (v) => Math.round(v * 100) + '%'),
    num('cropX', t('th.posX'), 0, 1, 0.01, b.px, (v, f) => set('px', v, f), (v) => Math.round(v * 100) + '%'),
    num('cropY', t('th.posY'), 0, 1, 0.01, b.py, (v, f) => set('py', v, f), (v) => Math.round(v * 100) + '%'));
  const a = doc.adj;
  box.append(num('adjB', t('th.bright'), -60, 60, 1, a.bright, (v, f) => { a.bright = v; redraw(); if (f) commit(); }),
    num('adjC', t('th.contrast'), -60, 60, 1, a.contrast, (v, f) => { a.contrast = v; redraw(); if (f) commit(); }),
    prop(t('th.tint'), h('input', { id: 'tintC', type: 'color', value: a.tint, oninput: (e) => { a.tint = e.target.value; redraw(); }, onchange: () => commit() }), 'tintC'),
    num('tintA', t('th.tintAmt'), 0, 80, 1, a.tintAmt, (v, f) => { a.tintAmt = v; redraw(); if (f) commit(); }));
}

async function pickImage(e, cb) {
  const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
  try { const url = await readSafeImage(f); await cb(url); toast(t('th.imgOk')); }
  catch (err) { toast(err.code === 'big' ? t('th.imgTooBig', { n: err.n }) : t('th.imgBad'), 'err'); }
}

// ---------- templates ----------
function applyTemplate(tp, title) {
  const d = tp.build();
  const keepSize = [doc.w, doc.h];
  doc = d; doc.w = keepSize[0]; doc.h = keepSize[1];
  const text = (title || '').trim() || t('th.sample');
  doc.layers.forEach((l) => { if (l.type === 'text') l.text = l.text.replace('{title}', text); });
  if (doc.h > doc.w) doc.layers.forEach((l) => { if (l.type === 'text') { l.fs *= 0.8; } });
  sel = null; redraw(); buildProps(); buildLayers(); buildBg(); commit();
}

// ---------- AI ----------
async function aiRun() {
  const sc = getSelection();
  const useRefs = Object.values(refs).some(Boolean);
  const svc = useRefs && $('#useRefs').checked ? 'edit' : 'image';
  const choice = sc[svc] || (svc === 'edit' ? null : null);
  const st = $('#aiStatus'), btn = $('#aiBtn');
  if (!choice?.provider || !choice?.model || !getKey(choice.provider)) { st.textContent = t('th.noImageKey'); st.append(' ', h('a', { href: CM.base + CM.lang + '/ai-settings/' }, t('nav.ai'))); return; }
  const topic = $('#aiTopic').value.trim(), desc = $('#aiDesc').value.trim(), colors = $('#aiColors').value.trim(), style = $('#aiStyle').value;
  if (!topic && !desc) { st.textContent = t('cs.noTopic'); return; }
  const prompt = `Create a background image for a video thumbnail${topic ? ' about: ' + topic : ''}. ${desc} Style: ${STYLE_PROMPT[style]}. ${colors ? 'Preferred colors: ' + colors + '.' : ''} Important: do not include any text, letters, numbers, captions, watermarks or logos anywhere in the image. Keep a calm area where a headline can be added later.${useRefs && svc === 'edit' ? ' Use the attached images as references for the people, product or style.' : ''}`;
  btn.disabled = true; st.textContent = t('th.generating'); $('#aiOut').replaceChildren();
  try {
    const refBlobs = svc === 'edit' ? Object.values(refs).filter(Boolean) : [];
    const blobs = await generateImages(choice.provider, choice.model, { prompt, width: doc.w, height: doc.h, n: parseInt($('#aiN').value, 10) || 1, images: refBlobs });
    st.textContent = t('th.genOk');
    for (const b of blobs) {
      const url = await blobToDataUrl(b);
      $('#aiOut').append(h('figure', { class: 'ai-res' }, h('img', { src: url, alt: '' }), h('button', { class: 'btn small', type: 'button', onclick: async () => { const id = await addImgData(url); doc.bg = { ...doc.bg, kind: 'image', img: id, zoom: 1, px: 0.5, py: 0.5 }; ensurePhrase(); redraw(); commit(); buildBg(); buildLayers(); toast(t('th.genOk')); } }, t('th.useBg'))));
    }
  } catch (e) { const m = t('th.genFail', { e: errText(e, t) }); st.textContent = m; toast(m, 'err'); }
  finally { btn.disabled = false; }
}
function ensurePhrase() { const p = $('#aiPhrase').value.trim(); if (p && !doc.layers.some((l) => l.type === 'text')) doc.layers.push(textLayer({ text: p, y: 0.6 })); }

// ---------- output ----------
function exportCanvas(type) {
  const c = document.createElement('canvas'); c.width = doc.w; c.height = doc.h;
  const cx = c.getContext('2d');
  render(cx, doc, doc.w, doc.h, imgs, null, {});
  if (type === 'image/jpeg') { const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const x2 = c2.getContext('2d'); x2.fillStyle = '#fff'; x2.fillRect(0, 0, c.width, c.height); x2.drawImage(c, 0, 0); return new Promise((r) => c2.toBlob(r, type, 0.93)); }
  return new Promise((r) => c.toBlob(r, type));
}
const fname = (ext) => `${slug($('#aiTopic')?.value || doc.layers.find((l) => l.type === 'text')?.text)}-${doc.w}x${doc.h}.${ext}`;
async function download(type) {
  try { const b = await exportCanvas(type); if (!b) throw new Error('empty'); downloadBlob(b, fname(type === 'image/png' ? 'png' : 'jpg')); toast(t('th.downloaded')); }
  catch { toast(t('g.error', { e: 'export' }), 'err'); }
}
async function save() {
  try {
    const blob = await exportCanvas('image/png');
    const payload = { doc, imgsData: Object.fromEntries(Object.entries(imgsData).filter(([id]) => doc.bg.img === id || doc.layers.some((l) => l.img === id))), sizeKey };
    const rec = await store.put('items', { id: editingItemId || undefined, kind: 'thumbnail', lang: CM.lang, platform: sizeKey, text: doc.layers.find((l) => l.type === 'text')?.text || '', blob, editorDoc: payload, projectId: $('#projSel')?.value || '' });
    editingItemId = rec.id; toast(t('th.saved'));
  } catch { toast(t('g.saveFail'), 'err'); }
}
async function preview() {
  const b = await exportCanvas('image/png'); const url = URL.createObjectURL(b);
  const dlg = $('#previewDlg'); const im = $('#previewImg'); im.src = url; im.width = doc.w; im.height = doc.h;
  dlg.showModal(); dlg.addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
}

async function loadDoc(payload, itemId) {
  doc = payload.doc; imgsData = payload.imgsData || {}; imgs = {};
  for (const id of Object.keys(imgsData)) await ensureImg(id);
  sizeKey = payload.sizeKey || 'yt'; editingItemId = itemId || null;
  setSize(sizeKey, [doc.w, doc.h]); $('#sizeSel').value = SIZES[sizeKey] ? sizeKey : 'yt';
  sel = null; hist = []; hi = -1; redraw(); buildBg(); buildProps(); buildLayers(); commit();
}

function refPicker(key, label) {
  const name = h('span', { class: 'muted' });
  const inp = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true, id: 'ref_' + key, onchange: (e) => pickImage(e, async (url) => { refs[key] = await (await fetch(url)).blob(); name.textContent = e.target.files?.[0]?.name || ' ✓'; name.textContent = ' ✓'; }) });
  return h('div', { class: 'ref-row' }, h('label', { class: 'btn small', for: 'ref_' + key }, `${label}: ${t('th.upload')}`), inp, name,
    h('button', { class: 'btn small', type: 'button', onclick: () => { refs[key] = null; name.textContent = ''; } }, t('th.remove')));
}

function build() {
  const root = $('#app'); root.replaceChildren();
  const q = new URLSearchParams(location.search);
  canvas = h('canvas', { id: 'cv', width: 1280, height: 720, role: 'img', 'aria-label': t('th.canvasLabel') }); ctx = canvas.getContext('2d');
  const sizeSel = h('select', { id: 'sizeSel', onchange: (e) => resizeTo(e.target.value) }, Object.entries(SIZES).map(([k, [w, hh]]) => h('option', { value: k }, `${t('size.' + k)} ${w}×${hh}`)));
  const left = h('div', { class: 'col stage' },
    h('div', { class: 'field row' }, h('label', { for: 'sizeSel' }, t('th.size')), sizeSel, h('span', { id: 'sizeInfo', class: 'muted', dir: 'ltr' }),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', id: 'safeChk', onchange: (e) => { showSafe = e.target.checked; redraw(); } }), t('th.showSafe'))),
    h('div', { id: 'canvasWrap', class: 'canvas-wrap' }, canvas),
    h('div', { class: 'btn-row' },
      h('button', { id: 'undoBtn', class: 'btn small', type: 'button', onclick: undo }, '↶ ' + t('th.undo')), h('button', { id: 'redoBtn', class: 'btn small', type: 'button', onclick: redo }, '↷ ' + t('th.redo')),
      h('button', { class: 'btn small', type: 'button', onclick: () => { addLayer(textLayer({ text: t('th.sample'), y: 0.4 })); } }, '＋ ' + t('th.addText')),
      h('button', { class: 'btn small', type: 'button', onclick: () => addLayer(shapeLayer('rect')) }, t('th.addRect')),
      h('button', { class: 'btn small', type: 'button', onclick: () => addLayer(shapeLayer('ellipse')) }, t('th.addEllipse')),
      h('label', { class: 'btn small' }, t('th.addImage'), h('input', { id: 'addImgInp', type: 'file', accept: 'image/png,image/jpeg,image/webp', hidden: true, onchange: (e) => pickImage(e, async (url) => { const id = await addImgData(url); addLayer(imageLayer(id)); }) }))),
    h('div', { class: 'btn-row' },
      h('button', { id: 'dlPng', class: 'btn primary', type: 'button', onclick: () => download('image/png') }, t('th.dlPng')),
      h('button', { id: 'dlJpg', class: 'btn', type: 'button', onclick: () => download('image/jpeg') }, t('th.dlJpg')),
      h('button', { id: 'prevBtn', class: 'btn', type: 'button', onclick: preview }, t('th.preview')),
      h('button', { id: 'saveBtn', class: 'btn', type: 'button', onclick: save }, t('th.saveProj'))));
  const tplList = h('div', { class: 'tpl-row' }, THUMB_TEMPLATES.map((tp) => h('button', { class: 'btn small', type: 'button', 'data-tpl': tp.id, onclick: () => applyTemplate(tp, $('#aiPhrase').value || $('#aiTopic').value) }, tp.name[CM.lang] || tp.name.en)));
  const right = h('div', { class: 'col panel' },
    h('details', { open: true, class: 'card' }, h('summary', {}, t('th.step1')),
      h('div', { class: 'field' }, h('label', { for: 'aiTopic' }, t('th.topic')), h('input', { id: 'aiTopic', type: 'text', maxlength: 200, value: q.get('topic') || '' })),
      h('div', { class: 'field' }, h('label', { for: 'aiDesc' }, t('th.desc')), h('textarea', { id: 'aiDesc', rows: 2, maxlength: 600, placeholder: t('th.desc.ph') })),
      h('div', { class: 'field' }, h('label', { for: 'aiKind' }, t('th.kind')), h('select', { id: 'aiKind' }, KINDS.map((k) => h('option', { value: k }, k === 'yt' ? t('type.video_title') : t('style.' + (k === 'edu' ? 'educational' : k)))))),
      h('div', { class: 'field' }, h('label', { for: 'aiStyle' }, t('th.style')), h('select', { id: 'aiStyle' }, STYLES.map((s) => h('option', { value: s }, t('style.' + s))))),
      h('div', { class: 'field' }, h('label', { for: 'aiColors' }, t('th.colors')), h('input', { id: 'aiColors', type: 'text', maxlength: 100 })),
      h('div', { class: 'field' }, h('label', { for: 'aiPhrase' }, t('th.phrase')), h('input', { id: 'aiPhrase', type: 'text', maxlength: 120, dir: 'auto', placeholder: t('th.phrase.ph') }))),
    h('details', { open: true, class: 'card' }, h('summary', {}, t('th.step2')),
      h('h4', {}, t('th.fromTemplate')), tplList,
      h('h4', {}, 'AI'), h('p', { class: 'muted' }, t('th.aiNote')),
      refPicker('person', t('th.person')), refPicker('product', t('th.product')), refPicker('reference', t('th.reference')),
      h('label', { class: 'chk' }, h('input', { type: 'checkbox', id: 'useRefs' }), t('th.edit')), h('p', { class: 'muted small' }, t('th.editNote')),
      h('div', { class: 'field row' }, h('label', { for: 'aiN' }, t('th.variants')), h('select', { id: 'aiN' }, [1, 2, 3, 4].map((n) => h('option', { value: n }, n)))),
      h('button', { id: 'aiBtn', class: 'btn primary', type: 'button', onclick: aiRun }, t('th.generate')), h('p', { id: 'aiStatus', class: 'muted', role: 'status' }), h('div', { id: 'aiOut', class: 'ai-grid' }),
      h('div', { id: 'bgPanel' })),
    h('details', { open: true, class: 'card' }, h('summary', {}, t('th.step3')), h('h4', {}, t('th.layers')), h('div', { id: 'layerList', class: 'layer-list' }), h('div', { id: 'props' })),
    h('p', { class: 'muted' }, h('button', { class: 'btn small', type: 'button', onclick: () => { doc = newDoc(doc.w, doc.h); imgsData = {}; imgs = {}; sel = null; hist = []; hi = -1; editingItemId = null; redraw(); buildBg(); buildProps(); buildLayers(); commit(); } }, t('th.newDoc'))));
  root.append(h('div', { class: 'studio' }, left, right),
    h('dialog', { id: 'previewDlg', class: 'dlg' }, h('div', { class: 'dlg-body' }, h('img', { id: 'previewImg', alt: '' })), h('button', { class: 'btn', type: 'button', onclick: () => $('#previewDlg').close() }, t('th.closePreview'))));
}

export async function start() {
  await initChrome();
  build(); bindCanvas(); setSize('yt'); buildBg(); buildProps(); buildLayers();
  try { const ps = await store.all('projects'); if (ps.length) $('#saveBtn').before(h('select', { id: 'projSel', 'aria-label': t('lib.project') }, h('option', { value: '' }, t('lib.noProject')), ps.map((p) => h('option', { value: p.id }, p.name)))); } catch { /* ignore */ }
  const q = new URLSearchParams(location.search);
  if (q.get('open')) { try { const it = await store.get('items', q.get('open')); if (it?.editorDoc) await loadDoc(it.editorDoc, it.id); } catch { toast(t('g.saveFail'), 'err'); } }
  else if (q.get('tpl')) { const tp = THUMB_TEMPLATES.find((x) => x.id === q.get('tpl')); if (tp) { if (tp.id === 'story') { $('#sizeSel').value = 'igstory'; setSize('igstory'); } applyTemplate(tp, q.get('topic') || ''); } }
  else { applyTemplate(THUMB_TEMPLATES[0], q.get('topic') || ''); }
  if (!hist.length) commit();
  redraw(); updUndo();
  window.__thumb = { get doc() { return doc; }, applyTemplate, resizeTo };
}
if (CM.page === 'thumb') start();
