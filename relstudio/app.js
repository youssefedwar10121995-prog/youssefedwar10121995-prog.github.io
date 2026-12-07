import {
  STUDIO_VOICES, VISUAL_STYLES, TEXT_MODES, POSITIONS, TRANSLATIONS, EXPORTS,
  LANGUAGES, ARABIC_VARIANTS, languageLabel, scriptLanguageRule, dialectOf, METHODS, RHYTHMS, TRANSLATIONS_FULL,
} from './catalog.js';
import * as G from './gemini.js';
import { renderVideo, pickMime } from './render.js';
import * as YT from './youtube.js';

const KEY_STORE = 'rs_key_v1';
const KEYS_STORE = 'rs_keys_v1';
const PROJ_STORE = 'rs_project_v1';
const DB_NAME = 'rs_blobs';

const S = {
  tab: 'video',
  key: '',
  status: { text: '', kind: '' },
  busy: '',
  progress: 0,
  library: null,
  libraryErr: '',
  hearing: '',
  vLang: '',
  vq: '',
  project: newProject(),
  result: null,
};

function newProject() {
  return {
    id: 'p' + Date.now(),
    topic: '',
    seconds: 60,
    exports: EXPORTS.filter((e) => e.on).map((e) => e.id),
    results: [],
    lang: 'ar-eg',
    voice: 'Achird',
    voiceLabel: 'أتشيرد',
    styleId: 'cinematic',
    topicType: 'general',
    tone: '',
    method: 'code',
    rhythm: 'medium',
    text: { mode: 'word', size: 0.040, pos: 'bottom', color: '#ffffff', translation: 'en' },
    music: { mode: 'none', volume: 0.16 },
    review: null,
    scenes: [],
    style_bible: '',
    hook: '',
    meta: { title: '', description: '', hashtags: '' },
    audioModel: '',
    format: 'auto',
  };
}

// ---------- storage ----------
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function db() {
  return new Promise((res, rej) => {
    if (!('indexedDB' in window)) return rej(new Error('no idb'));
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { try { r.result.createObjectStore('blobs'); } catch (e) {} };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function putBlob(k, blob) { try { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction('blobs', 'readwrite'); tx.objectStore('blobs').put(blob, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); } catch (e) {} }
async function getBlob(k) { try { const d = await db(); return await new Promise((res, rej) => { const tx = d.transaction('blobs', 'readonly'); const q = tx.objectStore('blobs').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); }); } catch (e) { return null; } }

// ---- multiple keys ----
function todayKey() { return new Date().toISOString().slice(0, 10); }
function keys() {
  let a = [];
  try { a = JSON.parse(lsGet(KEYS_STORE) || '[]'); } catch (e) { a = []; }
  if (!Array.isArray(a)) a = [];
  const old = lsGet(KEY_STORE);
  if (!a.length && old) { a = [{ key: old, used: {} }]; lsSet(KEYS_STORE, JSON.stringify(a)); }
  return a;
}
function saveKeys(a) { lsSet(KEYS_STORE, JSON.stringify(a)); }
function isDead(k) { return k.deadDay === todayKey(); }
function activeKey() {
  const a = keys();
  const live = a.find((k) => !isDead(k));
  return (live || a[0] || {}).key || '';
}
function markDead(key) {
  const a = keys(); const k = a.find((x) => x.key === key);
  if (k) { k.deadDay = todayKey(); saveKeys(a); }
}
function bumpKey(key, kind) {
  const a = keys(); const k = a.find((x) => x.key === key);
  if (k) { k.used = k.used || {}; k.used[kind] = (k.used[kind] || 0) + 1; saveKeys(a); }
}
const isQuota = (e) => (e && e.code === 'quota') || /حص[ة]|429|RESOURCE_EXHAUSTED|quota/i.test(String((e && e.message) || e));
const retryOtherKey = (e) => (e && (e.code === 'quota' || e.code === 'busy' || e.code === 'all_models'));
async function withKeys(kind, fn) {
  const a = keys().filter((k) => !isDead(k));
  if (!a.length) throw new Error('كل المفاتيح خلصت حصتها النهاردة. ضيف مفتاح جديد من الإعدادات.');
  let last = null;
  for (const k of a) {
    try {
      const out = await fn(k.key);
      bumpKey(k.key, kind);
      return out;
    } catch (e) {
      if (isQuota(e)) { markDead(k.key); last = e; setStatus('مفتاح خلصت حصته، بحوّل على اللي بعده...', 'warn'); continue; }
      if (retryOtherKey(e)) { last = e; setStatus('جوجل مشغول، بجرّب مفتاح تاني...', 'warn'); continue; }
      throw e;
    }
  }
  throw last || new Error('مفيش مفتاح شغال.');
}

function usageToday() {
  const d = new Date().toISOString().slice(0, 10);
  let u = {};
  try { u = JSON.parse(lsGet('rs_usage_v1') || '{}'); } catch (e) { u = {}; }
  if (u.date !== d) u = { date: d, text: 0, tts: 0, secs: 0 };
  return u;
}
function bumpUsage(kind, secs) {
  const u = usageToday();
  u[kind] = (u[kind] || 0) + 1;
  if (secs) u.secs = (u.secs || 0) + secs;
  lsSet('rs_usage_v1', JSON.stringify(u));
}
function usageLine() {
  const u = usageToday();
  const p = S.project;
  const est = p.scenes.length ? ('هيتبعت ' + p.scenes.length + ' طلب صوت + طلب نص واحد.') : '';
  return est + ' النهاردة استخدمت: ' + (u.text || 0) + ' نص و' + (u.tts || 0) + ' صوت.';
}

function saveProject() {
  const p = S.project;
  const light = { ...p, scenes: p.scenes.map((s) => ({ ...s, audioBlob: undefined, mediaBlob: undefined })) };
  lsSet(PROJ_STORE, JSON.stringify(light));
}
function normalize(p) {
  const d = newProject();
  const out = { ...d, ...p };
  out.text = { ...d.text, ...(p.text || {}) };
  out.music = { ...d.music, ...(p.music || {}) };
  out.meta = { ...d.meta, ...(p.meta || {}) };
  out.results = p.results || [];
  out.scenes = (p.scenes || []).map((s, i) => ({ i, mediaKind: 'none', chunks: [], ...s, i }));
  if (!out.exports || !out.exports.length) out.exports = d.exports;
  if (!out.topicType) out.topicType = 'general';
  return out;
}
async function loadProject() {
  const raw = lsGet(PROJ_STORE);
  if (!raw) return;
  try {
    const p = normalize(JSON.parse(raw));
    for (const s of p.scenes || []) {
      if (s.hasAudio) { const b = await getBlob(p.id + ':a:' + s.i); if (b) s.audioBlob = b; }
      if (s.mediaKind && s.mediaKind !== 'none') { const b = await getBlob(p.id + ':m:' + s.i); if (b) { s.mediaBlob = b; s.mediaUrl = URL.createObjectURL(b); } }
    }
    S.project = p;
  } catch (e) {}
}

// ---------- helpers ----------
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel) => document.querySelector(sel);
function setStatus(text, kind) {
  let t = String(text == null ? '' : text);
  if (kind === 'err' && /[A-Za-z]{4,}/.test(t)) t = 'حصلت مشكلة مؤقتة مع جوجل. جرّب تاني بعد شوية — شغلك محفوظ.';
  S.status = { text: t, kind: kind || '' }; const el = $('#rs-status'); if (el) { el.textContent = t; el.className = 'rs-status ' + (kind || ''); } }
function busy(name) { S.busy = name; render(); }

function selectedExports(p) {
  const ids = (p.exports && p.exports.length) ? p.exports : ['v1080'];
  return EXPORTS.filter((e) => ids.includes(e.id));
}
function primaryFormat(p) {
  const e = selectedExports(p)[0] || EXPORTS[0];
  return e.w > e.h ? 'landscape' : e.w === e.h ? 'square' : 'vertical';
}
function styleOf(id) { return VISUAL_STYLES.find((s) => s.id === id) || VISUAL_STYLES[0]; }
function rhythmOf(id) { return RHYTHMS.find((r) => r.id === id) || RHYTHMS[1]; }
function lookFor(p) {
  const st = styleOf(p.styleId);
  const rh = rhythmOf(p.rhythm);
  const look = { ...st.look, kenBurns: st.look.kenBurns ? Math.max(st.look.kenBurns, rh.kb) : 0, transitionLen: rh.trans };
  if (p.method === 'code' || p.method === 'text') look.forceProcedural = true;
  if (p.method === 'text') look.kenBurns = 0;
  return look;
}
function dialectForLang(lang) {
  if (lang.startsWith('ar')) {
    const v = ARABIC_VARIANTS.find((x) => x.id === lang.split('-')[1]) || ARABIC_VARIANTS[0];
    return v;
  }
  return null;
}

// ---------- actions ----------
async function doScript() {
  if (!activeKey()) { setStatus('ضيف مفتاح جوجل الأول من الإعدادات.', 'err'); return; }
  const p = S.project;
  if (!p.topic.trim()) { setStatus('اكتب الموضوع الأول.', 'err'); return; }
  busy('script'); setStatus('بيكتب السكربت والمشاهد...', '');
  try {
    const st = styleOf(p.styleId);
    const sceneCount = Math.max(4, Math.min(16, Math.round(p.seconds / 6)));
    const d = dialectForLang(p.lang);
    const dialectPrompt = d ? d.prompt : 'اللغة المختارة';
    const { data, model } = await withKeys('text', (key) => G.generateScript({
      key,
      model: G.TEXT_MODELS[0],
      opts: {
        topic: p.topic.trim(), dialectPrompt: dialectPrompt + '. ' + scriptLanguageRule(p.lang),
        sceneCount, seconds: p.seconds, format: primaryFormat(p), styleTokens: st.tokens,
        translation: p.text.translation,
        translationName: (TRANSLATIONS_FULL.find((x) => x.id === p.text.translation) || {}).code || '',
        topicType: p.topicType, tone: p.tone || '',
      },
    }));
    p.hook = data.hook || '';
    p.style_bible = data.style_bible || '';
    p.scenes = (data.scenes || []).map((s, i) => ({
      i, narration: s.narration || '', onscreen: s.onscreen || '', prompt: s.image_prompt || '',
      chunks: (s.chunks || []).filter((c) => c && c.text),
      isPrayer: !!s.is_prayer, hasAudio: false, mediaKind: 'none',
    }));
    p.meta = { title: data.title || '', description: data.description || '', hashtags: data.hashtags || '' };
    saveProject(); render();
    setStatus('تم. السكربت ' + p.scenes.length + ' مشهد.', 'ok');
  } catch (e) { setStatus(G.friendly(e), 'err'); }
  S.busy = ''; render();
}

async function doReview() {
  const p = S.project;
  if (!p.scenes.length) return;
  if (!activeKey()) { setStatus('ضيف مفتاح جوجل الأول.', 'err'); return; }
  S.busy = 'review'; render();
  setStatus('بيراجع النص والآيات...', '');
  try {
    const data = await withKeys('text', (key) => G.verifyScript({ key, scenes: p.scenes, topicType: p.topicType }));
    p.review = { at: Date.now(), items: data.items || [] };
    saveProject(); S.busy = ''; render();
    const bad = p.review.items.filter((x) => x.verdict === 'غلط').length;
    const unk = p.review.items.filter((x) => x.verdict === 'مش متأكد').length;
    setStatus(bad ? ('فيه ' + bad + ' حاجة غلط — صلّحها قبل التصوير.') : unk ? ('فيه ' + unk + ' حاجة محتاجة تتأكد منها.') : 'النص سليم.', bad ? 'err' : unk ? 'warn' : 'ok');
  } catch (e) { S.busy = ''; render(); setStatus('المراجعة فشلت: ' + G.friendly(e), 'err'); }
}

async function doAudio() {
  const p = S.project;
  if (!p.scenes.length) return;
  if (!activeKey()) { setStatus('ضيف مفتاح جوجل الأول.', 'err'); return; }
  S.busy = 'audio'; render();
  let done = 0;
  for (const s of p.scenes) {
    setStatus('بيسجل الصوت ' + (done + 1) + ' من ' + p.scenes.length + '...', '');
    S.progress = done / p.scenes.length; paintProgress();
    let attempt = 0;
    for (;;) {
      try {
        const style = s.isPrayer ? 'tender, calm, sincere prayer voice, slow' : 'natural storyteller, warm, clear Arabic delivery';
        const r = await withKeys('tts', (key) => G.synthesize({ key, text: s.narration, voice: p.voice, style }));
        s.audioBlob = r.blob; s.hasAudio = true; s.audioModel = r.model;
        await putBlob(p.id + ':a:' + s.i, r.blob);
        bumpUsage('tts');
        done++;
        break;
      } catch (e) {
        const msg = G.friendly(e);
        const quota = isQuota(e);
        if (quota && attempt < 2) {
          attempt++;
          setStatus('الحصة مزدحمة، هستنى ٣٠ ثانية وأكمل (' + attempt + '/2)...', 'warn');
          await new Promise((r) => setTimeout(r, 30000));
          continue;
        }
        setStatus('وقف عند المشهد ' + (s.i + 1) + ': ' + msg, 'err');
        S.busy = ''; render(); return;
      }
    }
  }
  S.progress = 1; paintProgress();
  saveProject(); S.busy = ''; render();
  setStatus('الصوت جاهز لكل المشاهد.', 'ok');
}

function paintProgress() {
  const b = $('#rs-progress i'); if (b) b.style.width = Math.round(S.progress * 100) + '%';
}

async function doRender() {
  const p = S.project;
  if (!p.scenes.length || !p.scenes.every((s) => s.audioBlob)) { setStatus('لازم الصوت يخلص الأول.', 'err'); return; }
  if (!p.scenes.length) return;
  S.busy = 'render'; p.results = []; render();
  const cv = $('#rs-canvas');
  if (!cv) { S.busy = ''; render(); return; }
  const st = styleOf(p.styleId);
  const look = lookFor(p);
  const textCfg = { ...p.text, translation: p.text.translation !== 'none' ? p.text.translation : '' };
  const list = selectedExports(p);
  const scenes = p.scenes.map((s) => ({
    audioBlob: s.audioBlob, onscreen: s.onscreen, chunks: s.chunks,
    media: s.mediaKind && s.mediaKind !== 'none' ? { kind: s.mediaKind, url: s.mediaUrl } : { kind: 'none' },
  }));
  try {
    for (let k = 0; k < list.length; k++) {
      const e = list[k];
      setStatus('بيسجل ' + e.ar + ' (' + (k + 1) + ' من ' + list.length + ')... سيب الشاشة مفتوحة.', '');
      S.progress = 0; paintProgress();
      const res = await renderVideo({
        scenes, look, textCfg, size: { w: e.w, h: e.h }, canvas: cv, format: p.format || 'auto',
        music: { mode: p.music.mode, volume: p.music.volume, blob: p.musicBlob },
        onProgress: (v) => { S.progress = v; paintProgress(); },
      });
      p.results.push({ id: e.id, label: e.ar, url: URL.createObjectURL(res.blob), size: res.blob.size, ext: res.ext, mime: res.mime, duration: res.duration });
      render();
    }
    S.busy = ''; render();
    setStatus('خلصت ' + list.length + ' مقاس.', 'ok');
  } catch (e) {
    S.busy = ''; render(); setStatus('التسجيل وقف: ' + (e.message || e), 'err');
  }
}

// ---------- views ----------
function tabs() {
  const items = [['video', 'الفيديو'], ['voices', 'الأصوات'], ['text', 'النص'], ['yt', 'يوتيوب'], ['settings', 'إعدادات']];
  return '<div class="rs-tabs">' + items.map(([id, label]) =>
    '<button class="rs-tab" data-act="tab" data-id="' + id + '" aria-current="' + (S.tab === id) + '">' + label + '</button>').join('') + '</div>';
}

function videoView() {
  const p = S.project;
  const st = styleOf(p.styleId);
  const d = dialectForLang(p.lang);
  return `
  <div class="rs-card">
    <h2>١. الموضوع</h2>
    <label class="rs-lbl">نوع الفيديو</label>
    <div class="rs-grid">
      ${[['general', 'عام'], ['religious', 'ديني'], ['story', 'قصة'], ['educational', 'تعليمي'], ['promo', 'ترويجي'], ['motivational', 'تحفيزي']].map(([id, ar]) => `<button class="rs-opt" data-act="ttype" data-id="${id}" aria-pressed="${p.topicType === id}"><b>${ar}</b></button>`).join('')}
    </div>
    <label class="rs-lbl">الفيديو عن إيه؟</label>
    <textarea data-bind="topic" placeholder="مثال: هل الكتاب المقدس اتغير؟">${esc(p.topic)}</textarea>
    <div class="rs-row">
      <div><label class="rs-lbl">المدة</label>
        <select data-bind="seconds">
          ${[45, 60, 90, 120, 180, 240].map((s) => `<option value="${s}" ${p.seconds === s ? 'selected' : ''}>${s} ثانية</option>`).join('')}
        </select></div>
    </div>
    <label class="rs-lbl">مقاسات التصدير (تقدر تختار أكتر من واحد)</label>
    <div class="rs-grid">
      ${EXPORTS.map((e) => `<button class="rs-opt" data-act="export" data-id="${e.id}" aria-pressed="${(p.exports || []).includes(e.id)}"><b>${e.ar}</b><span>${e.tag}</span></button>`).join('')}
    </div>
    <label class="rs-lbl">اللغة واللهجة</label>
    <select data-bind="lang">
      <optgroup label="عربي">
        ${ARABIC_VARIANTS.map((v) => `<option value="ar-${v.id}" ${p.lang === 'ar-' + v.id ? 'selected' : ''}>${v.ar}${v.supported ? '' : ' (نص فقط)'}</option>`).join('')}
      </optgroup>
      <optgroup label="لغات تانية">
        ${LANGUAGES.map((l) => `<option value="${esc(l.n)}" ${p.lang === l.n ? 'selected' : ''}>${esc(l.ar)}</option>`).join('')}
      </optgroup>
    </select>
    ${d && !d.supported ? `<div class="rs-note">جوجل بتدعم رسميًا ${ARABIC_VARIANTS.filter((x) => x.supported).map((x) => x.ar).join(' و ')} بس. السكربت هيتكتب بـ${d.ar}، بس نبرة الصوت مش مضمونة إنها تطلع ${d.ar} خالص.</div>` : ''}
    <div class="rs-row" style="margin-top:10px">
      <button class="rs-btn2" data-act="tab" data-id="voices">الصوت: ${esc(p.voiceLabel || p.voice)} — غيّر</button>
      <button class="rs-btn2" data-act="tab" data-id="text">النص والترجمة: ${esc((TEXT_MODES.find((t) => t.id === p.text.mode) || {}).ar || '')}</button>
    </div>
  </div>

  <div class="rs-card">
    <h2>٢. ستايل المشاهد</h2>
    <label class="rs-lbl">طريقة عمل المشاهد</label>
    <div class="rs-grid">
      ${METHODS.map((m) => `<button class="rs-opt" data-act="method" data-id="${m.id}" aria-pressed="${p.method === m.id}"><b>${m.ar}</b><span>${m.desc}</span></button>`).join('')}
    </div>
    <label class="rs-lbl">شكل الصور والرسم</label>
    <div class="rs-grid">
      ${VISUAL_STYLES.map((s) => `<button class="rs-opt" data-act="style" data-id="${s.id}" aria-pressed="${p.styleId === s.id}"><b>${s.name}</b><span>${s.desc}</span></button>`).join('')}
    </div>
    <label class="rs-lbl">إيقاع المونتاج</label>
    <div class="rs-grid">
      ${RHYTHMS.map((r) => `<button class="rs-opt" data-act="rhythm" data-id="${r.id}" aria-pressed="${p.rhythm === r.id}"><b>${r.ar}</b><span>${r.desc}</span></button>`).join('')}
    </div>
    <div class="rs-hr"></div>
    <button class="rs-btn" data-act="script" ${S.busy ? 'disabled' : ''}>${p.scenes.length ? 'اكتب السكربت تاني' : 'اكتب السكربت والمشاهد'}</button>
    <div id="rs-status" class="rs-status ${S.status.kind || ''}">${esc(S.status.text)}</div>
    ${S.busy === 'script' ? '<div class="rs-bar"><i style="width:35%"></i></div>' : ''}
  </div>

  ${p.scenes.length ? `
  <div class="rs-card">
    <h2>٣. السكربت (${p.scenes.length} مشهد)</h2>
    <div class="rs-muted">الهوك: ${esc(p.hook)}</div>
    <div class="rs-hr"></div>
    ${p.scenes.map((s) => `
      <div class="rs-scene">
        <header><span>مشهد ${s.i + 1}${s.isPrayer ? ' — دعاء' : ''}</span><span class="rs-pill">${s.hasAudio ? 'صوت ✓' : 'من غير صوت'}</span></header>
        <label class="rs-lbl">الكلام</label>
        <textarea data-bind="narration" data-i="${s.i}">${esc(s.narration)}</textarea>
        <label class="rs-lbl">نص على الشاشة</label>
        <input data-bind="onscreen" data-i="${s.i}" value="${esc(s.onscreen)}">
        <label class="rs-lbl">برومبت الصورة (انسخه في Flow أو أي مولّد)</label>
        <textarea class="rs-prompt" data-bind="prompt" data-i="${s.i}">${esc(s.prompt)}</textarea>
        <div class="rs-row" style="margin-top:6px">
          <button class="rs-btn2" data-act="copy" data-i="${s.i}">انسخ البرومبت</button>
          ${s.audioBlob ? `<audio controls src="${s.audioUrl || (s.audioUrl = URL.createObjectURL(s.audioBlob))}"></audio>` : ''}
        </div>
        <div class="rs-row" style="margin-top:8px">
          <label class="rs-btn2" style="text-align:center">ارفع المشهد (فيديو/صورة)
            <input type="file" accept="video/*,image/*" data-act="media" data-i="${s.i}" style="display:none">
          </label>
          <button class="rs-btn2" data-act="nomedia" data-i="${s.i}" aria-pressed="${s.mediaKind === 'none'}">خلفية متحركة بدون صورة</button>
        </div>
        <div class="rs-muted">${s.mediaKind && s.mediaKind !== 'none' ? (s.mediaKind === 'video' ? 'فيديو متحمّل ✓' : 'صورة متحمّلة ✓') : 'لسه مفيش مشهد — هيتعمل بخلفية متحركة'}</div>
      </div>`).join('')}
    <div class="rs-hr"></div>
    <h3>${p.topicType === 'religious' ? 'مراجعة النص والآيات قبل التصوير' : 'مراجعة المعلومات قبل التصوير'}</h3>
    <button class="rs-btn2" data-act="review" ${S.busy ? 'disabled' : ''}>${p.topicType === 'religious' ? 'راجع النص والآيات' : 'راجع المعلومات'}</button>
    ${p.review ? `<div style="margin-top:8px">${(p.review.items || []).map((it) => `<div class="rs-scene" style="margin:6px 0"><header><span>مشهد ${it.scene} — ${esc(it.claim || '')}</span><span class="rs-pill" style="${it.verdict === 'غلط' ? 'color:#f0b0a0' : it.verdict === 'مش متأكد' ? 'color:#f0d9a8' : 'color:#a8f0c0'}">${esc(it.verdict || '')}</span></header>
      ${it.reference ? `<div class="rs-muted">المرجع: ${esc(it.reference)}</div>` : ''}
      ${it.correction ? `<div class="rs-muted">التصحيح: ${esc(it.correction)}</div>` : ''}
      ${it.source ? `<div class="rs-muted" style="word-break:break-all">المصدر: ${esc(it.source)}</div>` : ''}</div>`).join('')}</div>` : '<div class="rs-muted">لسه ما اتراجعش. المراجعة بتستخدم بحث جوجل وبتديك مرجع لكل آية.</div>'}
    <div class="rs-hr"></div>
    <button class="rs-btn" data-act="audio" ${S.busy ? 'disabled' : ''}>ولّد الصوت (${esc(p.voiceLabel || p.voice)})</button>
    <div class="rs-muted">${esc(usageLine())}</div>
    ${S.busy === 'audio' ? '<div class="rs-bar" id="rs-progress"><i style="width:0%"></i></div>' : ''}
  </div>

  <div class="rs-card">
    <h2>٤. حزمة النشر</h2>
    <div class="rs-muted">العنوان والوصف والهاشتاجات — جاهزين للنسخ لكل منصة.</div>
    <label class="rs-lbl">العنوان</label><textarea data-bind="meta.title">${esc(p.meta.title)}</textarea>
    <label class="rs-lbl">الوصف</label><textarea data-bind="meta.description">${esc(p.meta.description)}</textarea>
    <label class="rs-lbl">الهاشتاجات</label><textarea data-bind="meta.hashtags">${esc(p.meta.hashtags)}</textarea>
    <div class="rs-hr"></div>
    <label class="rs-lbl">نسخة فيسبوك / ريلز (قصيرة)</label>
    <textarea readonly>${esc((p.hook ? p.hook + '\n\n' : '') + (p.meta.hashtags || ''))}</textarea>
    <label class="rs-lbl">نسخة يوتيوب</label>
    <textarea readonly>${esc((p.meta.title || '') + '\n\n' + (p.meta.description || '') + '\n\n' + (p.meta.hashtags || ''))}</textarea>
  </div>

  <div class="rs-card">
    <h2>٥. التجميع</h2>
    <div class="rs-muted">${(METHODS.find((m) => m.id === p.method) || {}).ar || ''} / ${st.name} / ${(RHYTHMS.find((r) => r.id === p.rhythm) || {}).ar || ''} — الصوت: ${esc(p.voiceLabel || p.voice)} — النص: ${esc((TEXT_MODES.find((t) => t.id === p.text.mode) || {}).ar || '')}</div>
    <div class="rs-hr"></div>
    ${(p.results || []).length ? "" : '<canvas id="rs-canvas" class="rs-canvas" width="540" height="960"></canvas>'}
    <div style="margin-top:10px"><button class="rs-btn" data-act="render" ${S.busy ? 'disabled' : ''}>جمّع الفيديو</button></div>
    <div class="rs-bar" id="rs-progress"><i style="width:0%"></i></div>
    ${(p.results || []).length ? `<div class="rs-card" style="background:#0f151c">
        ${p.results.map((r, idx) => `<div style="margin-bottom:12px">
          <div class="rs-muted">${esc(r.label)} — ${(r.size / 1048576).toFixed(1)} ميجا — ${r.duration.toFixed(1)} ثانية — ${esc(r.ext.toUpperCase())}</div>
          <video controls playsinline src="${r.url}" style="width:100%;border-radius:12px;margin-top:6px"></video>
          <div class="rs-row" style="margin-top:8px">
            <a class="rs-btn" style="text-decoration:none;text-align:center;display:block" href="${r.url}" download="فيديو-${r.id}.${r.ext}">احفظ ${esc(r.label)}</a>
            <button class="rs-btn2" data-act="share" data-r="${idx}">شارك</button>
            <button class="rs-btn2" data-act="cover" data-r="${idx}">احفظ صورة الغلاف</button>
            ${YT.tokens() ? `<button class="rs-btn2" data-act="ytupload" data-r="${idx}">ارفع على يوتيوب</button>` : ''}
          </div></div>`).join('')}
      </div>` : ''}
  </div>` : ''}
  `;
}

function sampleText() {
  const p = S.project;
  const c = (p.scenes[0] && p.scenes[0].chunks && p.scenes[0].chunks[0] && p.scenes[0].chunks[0].text) || '';
  if (c) return c;
  return p.lang && p.lang.indexOf('ar') === 0 ? 'أهلاً بيك. ده صوتي في الفيديو، قولي رأيك.' : 'Hi, this is how I will sound in your video.';
}

async function ensureLibrary(force) {
  if (S.library && !force) return;
  if (!force) {
    try { const c = JSON.parse(lsGet('rs_lib_v1') || 'null'); if (c && c.voices && c.voices.length) { S.library = c.voices; render(); return; } } catch (e) {}
  }
  if (!activeKey()) { S.libraryErr = 'ضيف مفتاح جوجل من الإعدادات عشان أنزّل قايمة الأصوات.'; render(); return; }
  S.libraryErr = '';
  try {
    const v = await G.fetchVoices(activeKey());
    S.library = v;
    lsSet('rs_lib_v1', JSON.stringify({ at: Date.now(), voices: v }));
  } catch (e) { S.libraryErr = G.friendly(e); }
  render();
}

function voiceRow(v, name, desc, sub) {
  const on = S.project.voice === v.id;
  return `<div class="rs-vrow">
    <button class="rs-voice" data-act="voice" data-id="${esc(v.id)}" data-label="${esc(name)}" aria-pressed="${on}">
      <span><b>${esc(name)}</b>${on ? ' <span class="rs-badge">مختار</span>' : ''}<small>${esc(desc)}</small></span>
      <small>${esc(sub)}</small></button>
    <button class="rs-hear" data-act="hear" data-id="${esc(v.id)}" aria-label="اسمع الصوت قبل ما تختار">${S.hearing === v.id ? '…' : '▶'}</button>
  </div>`;
}

function voicesView() {
  const p = S.project;
  const all = S.library || [];
  const projLang = p.lang.startsWith('ar') ? 'ar' : p.lang.slice(0, 2).toLowerCase();
  const langOpts = Array.from(new Set(all.map((v) => (v.lang || '').slice(0, 2).toLowerCase()).filter(Boolean))).sort();
  const q = (S.vq || '').trim().toLowerCase();
  let lib = all.filter((v) => {
    const l = (v.lang || '').toLowerCase();
    if (S.vLang === 'all') return true;
    if (S.vLang) return l.indexOf(S.vLang) === 0;
    if (projLang === 'ar') return l.indexOf('ar') === 0 || /arab/i.test(v.lang + ' ' + v.accent);
    return l.indexOf(projLang) === 0;
  });
  if (q) lib = lib.filter((v) => (v.name + ' ' + v.id + ' ' + v.accent + ' ' + v.lang).toLowerCase().indexOf(q) > -1);
  const hearHint = 'دوس ▶ عشان تسمع الصوت قبل ما تختاره.';
  return `
  <div class="rs-card">
    <h2>الأصوات</h2>
    <div class="rs-muted">${hearHint} الصوت المختار دلوقتي: <b>${esc(p.voiceLabel || p.voice)}</b>.</div>
    <div class="rs-muted">اللغة الحالية: ${esc(languageLabel(p.lang))}. غيّر اللغة من تبويب الفيديو لو عايز لغة تانية.</div>
    <div class="rs-hr"></div>
    <h3>أصوات الاستوديو (${STUDIO_VOICES.length})</h3>
    <div class="rs-list">
      ${STUDIO_VOICES.map((v) => voiceRow(v, v.ar, v.desc, v.id)).join('')}
    </div>
    <div class="rs-hr"></div>
    <h3>مكتبة جوجل الموسّعة ${all.length ? '(' + lib.length + ' من ' + all.length + ')' : ''}</h3>
    ${S.libraryErr ? `<div class="rs-note">${esc(S.libraryErr)}</div>` : ''}
    <div class="rs-row" style="gap:8px;flex-wrap:wrap">
      <input data-bind="vq" placeholder="دوّر على اسم صوت" value="${esc(S.vq || '')}" style="flex:1;min-width:140px">
      <select data-bind="vlang">
        <option value="" ${S.vLang === '' ? 'selected' : ''}>لغة الفيديو</option>
        <option value="all" ${S.vLang === 'all' ? 'selected' : ''}>كل اللغات</option>
        ${langOpts.map((l) => `<option value="${l}" ${S.vLang === l ? 'selected' : ''}>${esc(languageLabel(l))}</option>`).join('')}
      </select>
    </div>
    <div class="rs-row" style="margin-top:8px"><button class="rs-btn2" data-act="loadvoices">${all.length ? 'حدّث المكتبة من جوجل' : 'نزّل قايمة الأصوات من جوجل'}</button></div>
    <div class="rs-list">
      ${lib.slice(0, 400).map((v) => voiceRow(v, v.name, [v.accent, v.gender, v.desc].filter(Boolean).join(' — ').slice(0, 90), v.id)).join('') || '<div class="rs-muted">مفيش أصوات مطابقة. غيّر الفلتر أو نزّل المكتبة.</div>'}
    </div>
  </div>`;
}

function textView() {
  const t = S.project.text;
  return `
  <div class="rs-card">
    <h2>النص والترجمة</h2>
    <label class="rs-lbl">طريقة عرض الكلام</label>
    <div class="rs-grid">
      ${TEXT_MODES.map((m) => `<button class="rs-opt" data-act="textmode" data-id="${m.id}" aria-pressed="${t.mode === m.id}"><b>${m.ar}</b><span>${m.desc}</span></button>`).join('')}
    </div>
    <div class="rs-row">
      <div><label class="rs-lbl">الموضع</label>
        <select data-bind="text.pos">${POSITIONS.map((x) => `<option value="${x.id}" ${t.pos === x.id ? 'selected' : ''}>${x.ar}</option>`).join('')}</select></div>
      <div><label class="rs-lbl">حجم الخط</label>
        <select data-bind="text.size">
          <option value="0.032" ${t.size == 0.032 ? 'selected' : ''}>صغير</option>
          <option value="0.040" ${t.size == 0.040 ? 'selected' : ''}>متوسط</option>
          <option value="0.050" ${t.size == 0.050 ? 'selected' : ''}>كبير</option>
        </select></div>
      <div><label class="rs-lbl">الترجمة</label>
        <select data-bind="text.translation">${TRANSLATIONS_FULL.map((x) => `<option value="${x.id}" ${t.translation === x.id ? 'selected' : ''}>${x.ar}</option>`).join('')}</select></div>
    </div>
    <div class="rs-note">لو غيّرت الترجمة، أعد كتابة السكربت عشان الترجمة تتولد مع المقاطع.</div>
  </div>`;
}

function ytView() {
  const t = YT.tokens();
  return `
  <div class="rs-card">
    <h2>الربط بيوتيوب</h2>
    <div class="rs-muted">الربط بيحصل بإذن منك مرة واحدة على صفحة جوجل — التطبيق مش بيشوف باسوردك. التوكن بيتخزن على تليفونك بس.</div>
    <label class="rs-lbl">Client ID (من Google Cloud بتاعك — مرة واحدة)</label>
    <input data-bind="ytcid" value="${esc(YT.clientId())}" placeholder="....apps.googleusercontent.com" autocomplete="off">
    <div class="rs-muted">محتاج كمان تضيف الرابط ده في Authorized redirect URIs: <b style="word-break:break-all">${esc(YT.redirectUri())}</b></div>
    <div class="rs-row" style="margin-top:10px">
      <button class="rs-btn" data-act="ytsave">احفظ الـ Client ID</button>
      <button class="rs-btn2" data-act="ytconnect">${t ? 'اربط من جديد' : 'اربط يوتيوب'}</button>
      ${t ? '<button class="rs-btn2" data-act="ytdisconnect">افصل</button>' : ''}
    </div>
    <div id="rs-yt" class="rs-status ${t ? 'ok' : ''}">${t ? 'يوتيوب مربوط على الجهاز ده.' : 'لسه مش مربوط.'}</div>
  </div>
  <div class="rs-card">
    <h2>الرفع</h2>
    <div class="rs-muted">بعد ما تجمّع الفيديو، زرار «ارفع على يوتيوب» بيظهر مع النتيجة في تبويب الفيديو. الفيديو بيرفع «غير مدرج» افتراضيًا وتقدر تنشره من يوتيوب.</div>
  </div>`;
}

function settingsView() {
  return `
  <div class="rs-card">
    <h2>مفتاح جوجل (Gemini)</h2>
    <div class="rs-muted">المفتاح بيتخزن على تليفونك بس، ومش بيتبعت لأي حد غير جوجل. اعمله من Google AI Studio.</div>
    <label class="rs-lbl">الصق مفتاحك هنا</label>
    <input data-bind="onekey" placeholder="AIza..." autocomplete="off">
    <div class="rs-row" style="margin-top:10px">
      <button class="rs-btn" data-act="saveone">تحقق واحفظ</button>
    </div>
    <div class="rs-muted">المفتاح بيتبعت لجوجل مرة واحدة للتأكد إنه شغال، وبيتخزن على تليفونك بس.</div>
    <div class="rs-muted">لو معندكش مفتاح: افتح <b>aistudio.google.com/apikey</b> من المتصفح، سجّل دخول بجوجل، واضغط Create API key، وانسخه والصقه هنا. مجاني.</div>
    <div id="rs-test" class="rs-status"></div>
    <div class="rs-hr"></div>
    <label class="rs-lbl">أو ضيف مفاتيح كتير مرة واحدة (مفتاح في كل سطر)</label>
    <textarea data-bind="newkeys" placeholder="AIza...&#10;AIza..."></textarea>
    <div class="rs-row" style="margin-top:10px">
      <button class="rs-btn2" data-act="addkeys">ضيف المفاتيح</button>
      <button class="rs-btn2" data-act="testkey">اختبر المفتاح الشغال</button>
    </div>
    <div class="rs-hr"></div>
    <h3>المفاتيح عندك (${keys().length})</h3>
    ${keys().map((k, i) => `<div class="rs-voice" style="cursor:default">
      <span><b>${esc(k.key.slice(0, 6) + '…' + k.key.slice(-4))}</b>
      <small>نص: ${(k.used || {}).text || 0} — صوت: ${(k.used || {}).tts || 0}</small></span>
      <span>${isDead(k) ? '<span class="rs-badge" style="background:#40201c;color:#f0b0a0">خلصت حصته</span>' : (k.key === activeKey() ? '<span class="rs-badge">شغال دلوقتي</span>' : '<span class="rs-badge">احتياطي</span>')}
      <button class="rs-copy" data-act="delkey" data-i="${i}">امسح</button></span></div>`).join('') || '<div class="rs-muted">مفيش مفاتيح لسه.</div>'}
  </div>
  <div class="rs-card">
    <h2>صيغة الفيديو</h2>
    <div class="rs-muted">تلقائي بيختار MP4 لو تليفونك بيعرف، ولو مش بيعرف بيحوّل لوحده لـ WebM. لو منصة رفضت الملف، جرّب الصيغة التانية.</div>
    <div class="rs-grid">
      ${[['auto', 'تلقائي', 'أحسن حاجة متاحة على تليفونك'], ['mp4', 'MP4', 'يوتيوب وفيسبوك وانستجرام'], ['webm', 'WebM', 'أخف وأسرع، ومقبول في يوتيوب']].map(([id, ar, d]) => `<button class="rs-opt" data-act="fmt" data-id="${id}" aria-pressed="${(S.project.format || 'auto') === id}"><b>${ar}</b><span>${d}</span></button>`).join('')}
    </div>
  </div>
  <div class="rs-card">
    <h2>المشروع</h2>
    <div class="rs-muted">مشروعك بيتحفظ تلقائيًا على تليفونك. لو عايز نسخة تانية (مثلًا نسخة طويلة بالعرض) اعمل نسخة وعدّل فيها.</div>
    <div class="rs-row" style="margin-top:10px">
      <button class="rs-btn2" data-act="dup">اعمل نسخة من المشروع</button>
      <button class="rs-btn2" data-act="newproj">مشروع جديد</button>
    </div>
  </div>
  <div class="rs-card">
    <h2>عن التطبيق</h2>
    <div class="rs-muted">السكربت والصوت والصور بتيجي من جوجل بمفتاحك. التجميع بيحصل على تليفونك. مفيش سيرفر ولا اشتراك.</div>
  </div>`;
}

function render() {
  const root = $('#rs-app');
  const body = S.tab === 'video' ? videoView() : S.tab === 'voices' ? voicesView() : S.tab === 'text' ? textView() : S.tab === 'yt' ? ytView() : settingsView();
  root.innerHTML = `
    <div class="rs-wrap">
      <div class="rs-top">
        <div class="rs-brand">استوديو الفيديوهات<small>سكربت + صوت + مشاهد + تجميع</small></div>
        <span class="rs-badge">${esc(languageLabel(S.project.lang))}</span>
      </div>
      ${tabs()}
      ${body}
    </div>`;
  if (S.tab === 'text') drawPreview();
}

function drawPreview() {
  const c = $('#rs-prev'); if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a0f16'); g.addColorStop(1, '#1b2530');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const t = S.project.text;
  ctx.save();
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const size = Math.round(H * t.size);
  ctx.font = '700 ' + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif';
  const y = H * (t.pos === 'top' ? 0.30 : t.pos === 'middle' ? 0.52 : 0.80);
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText('كلمة من الكلام', W / 2, y); ctx.fillStyle = t.color; ctx.fillText('كلمة من الكلام', W / 2, y);
  if (t.translation !== 'none') {
    ctx.font = '600 ' + Math.round(size * 0.62) + 'px "Segoe UI",Tahoma,sans-serif';
    ctx.direction = 'ltr'; ctx.lineWidth = size * 0.15; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
    ctx.strokeText('A line of the speech', W / 2, y + size * 1.5); ctx.fillStyle = '#ffe9b0';
    ctx.fillText('A line of the speech', W / 2, y + size * 1.5);
  }
  ctx.restore();
}

// ---------- events ----------
document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const i = el.dataset.i != null ? Number(el.dataset.i) : null;
  if (act === 'tab') { S.tab = el.dataset.id; render(); if (S.tab === 'voices') ensureLibrary(false); return; }
  if (act === 'export') {
    const id = el.dataset.id;
    const set = new Set(S.project.exports || []);
    if (set.has(id)) set.delete(id); else set.add(id);
    if (!set.size) set.add('v1080');
    S.project.exports = EXPORTS.filter((e) => set.has(e.id)).map((e) => e.id);
    saveProject(); render(); return;
  }
  if (act === 'ttype') { S.project.topicType = el.dataset.id; saveProject(); render(); return; }
  if (act === 'style') { S.project.styleId = el.dataset.id; saveProject(); render(); return; }
  if (act === 'method') { S.project.method = el.dataset.id; saveProject(); render(); return; }
  if (act === 'rhythm') { S.project.rhythm = el.dataset.id; saveProject(); render(); return; }
  if (act === 'voice') { S.project.voice = el.dataset.id; S.project.voiceLabel = el.dataset.label || el.dataset.id; saveProject(); render(); return; }
  if (act === 'textmode') { S.project.text.mode = el.dataset.id; saveProject(); render(); return; }
  if (act === 'script') { await doScript(); return; }
  if (act === 'review') { await doReview(); return; }
  if (act === 'audio') { await doAudio(); return; }
  if (act === 'render') { await doRender(); return; }
  if (act === 'nomedia') { const s = S.project.scenes[i]; s.mediaKind = 'none'; s.mediaUrl = null; saveProject(); render(); return; }
  if (act === 'copy') {
    const s = S.project.scenes[i];
    try { await navigator.clipboard.writeText(s.prompt); setStatus('اتنسخ.', 'ok'); } catch (e) { setStatus('انسخه بإيدك من الخانة.', 'warn'); }
    return;
  }
  if (act === 'cover') {
    const r = (S.project.results || [])[Number(el.dataset.r || 0)];
    if (!r) return;
    try {
      const v = document.createElement('video');
      v.src = r.url; v.muted = true; v.playsInline = true;
      await new Promise((res) => { v.onloadeddata = res; v.onerror = res; });
      v.currentTime = Math.min(1.2, (v.duration || 1) / 2);
      await new Promise((res) => { v.onseeked = res; setTimeout(res, 1200); });
      const c = document.createElement('canvas');
      c.width = v.videoWidth || 1080; c.height = v.videoHeight || 1920;
      const x = c.getContext('2d');
      x.drawImage(v, 0, 0, c.width, c.height);
      const t = S.project.meta.title || S.project.topic || '';
      if (t) {
        x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const size = Math.round(c.height * 0.055);
        x.font = '800 ' + size + 'px "Noto Naskh Arabic","Segoe UI",Tahoma,sans-serif';
        const words = t.split(/\s+/); const lines = []; let line = '';
        for (const w of words) { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > c.width * 0.86 && line) { lines.push(line); line = w; } else line = test; }
        if (line) lines.push(line);
        let y = c.height * 0.82 - (lines.length - 1) * size * 0.65;
        for (const l of lines) {
          x.lineWidth = size * 0.28; x.strokeStyle = 'rgba(0,0,0,0.8)'; x.strokeText(l, c.width / 2, y);
          const g = x.createLinearGradient(0, y - size, 0, y + size); g.addColorStop(0, '#fff3d0'); g.addColorStop(1, '#e3b34a');
          x.fillStyle = g; x.fillText(l, c.width / 2, y);
          y += size * 1.3;
        }
      }
      const url = c.toDataURL('image/png');
      const a = document.createElement('a'); a.href = url; a.download = 'غلاف-' + r.id + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setStatus('الغلاف اتحفظ.', 'ok');
    } catch (e) { setStatus('الغلاف فشل: ' + (e.message || e), 'err'); }
    return;
  }
  if (act === 'share') {
    const r = (S.project.results || [])[Number(el.dataset.r || 0)];
    if (r && navigator.share && navigator.canShare) {
      try {
        const blob = await (await fetch(r.url)).blob();
        await navigator.share({ files: [new File([blob], 'video-' + r.id + '.' + r.ext, { type: r.mime })] });
      } catch (e) { setStatus('المشاركة مش متاحة هنا. استخدم «احفظ الفيديو».', 'warn'); }
    } else setStatus('استخدم «احفظ الفيديو».', 'warn');
    return;
  }
  if (act === 'ytsave') {
    YT.setClientId((($('[data-bind="ytcid"]') || {}).value) || '');
    $('#rs-yt').textContent = 'اتحفظ.'; $('#rs-yt').className = 'rs-status ok';
    return;
  }
  if (act === 'ytconnect') {
    try { await YT.beginAuth(); } catch (e) { $('#rs-yt').textContent = G.friendly(e); $('#rs-yt').className = 'rs-status err'; }
    return;
  }
  if (act === 'ytdisconnect') { YT.disconnect(); render(); return; }
  if (act === 'ytupload') {
    const r = (S.project.results || [])[Number(el.dataset.r || 0)];
    if (!r) return;
    setStatus('بيرفع على يوتيوب...', '');
    try {
      const blob = await (await fetch(r.url)).blob();
      const tags = (S.project.meta.hashtags || '').split(/[#,\s]+/).filter(Boolean).slice(0, 12);
      const out = await YT.uploadVideo({ blob, title: S.project.meta.title || S.project.topic, description: S.project.meta.description, tags, privacy: 'unlisted' });
      setStatus('اترفع على يوتيوب: ' + out.url, 'ok');
    } catch (e) { setStatus(G.friendly(e), 'err'); }
    return;
  }
  if (act === 'saveone') {
    const k = (($('[data-bind="onekey"]') || {}).value || '').trim();
    const out = $('#rs-test');
    out.textContent = 'بيتحقق من المفتاح...'; out.className = 'rs-status';
    const v = await G.validateKey(k);
    if (v.ok) {
      const a = keys();
      if (!a.some((x) => x.key === k)) a.push({ key: k, used: {} });
      saveKeys(a); S.key = activeKey();
      out.textContent = 'المفتاح شغال واتحفظ على تليفونك. تقدر تبدأ.';
      out.className = 'rs-status ok';
      render();
    } else {
      out.textContent = 'المفتاح مش شغال: ' + v.msg;
      out.className = 'rs-status err';
    }
    return;
  }
  if (act === 'fmt') { S.project.format = el.dataset.id; saveProject(); render(); return; }
  if (act === 'dup') {
    const p = JSON.parse(JSON.stringify({ ...S.project, scenes: S.project.scenes.map((x) => ({ ...x, audioBlob: undefined, mediaBlob: undefined, audioUrl: undefined, mediaUrl: undefined })), results: [] }));
    p.id = 'p' + Date.now();
    S.project = p; saveProject(); render(); setStatus('اتعملت نسخة. عدّل فيها براحتك.', 'ok'); return;
  }
  if (act === 'newproj') {
    if (confirm) { /* noop */ }
    S.project = newProject(); saveProject(); render(); setStatus('مشروع جديد.', 'ok'); return;
  }
  if (act === 'addkeys') {
    const raw = (($('[data-bind="newkeys"]') || {}).value || '').split(/[\s,]+/).filter((x) => x.length > 15);
    const a = keys();
    for (const k of raw) if (!a.some((x) => x.key === k)) a.push({ key: k, used: {} });
    saveKeys(a);
    S.key = activeKey();
    render();
    setStatus('المفاتيح اتضافت (' + a.length + ' مفتاح).', 'ok');
    return;
  }
  if (act === 'delkey') {
    const a = keys(); a.splice(Number(el.dataset.i), 1); saveKeys(a); render(); return;
  }
  if (act === 'savekey') {
    S.key = ($('[data-bind="key"]') || {}).value || '';
    lsSet(KEY_STORE, S.key);
    $('#rs-test').textContent = S.key ? 'اتحفظ على الجهاز.' : 'المفتاح فاضي.';
    $('#rs-test').className = 'rs-status ok';
    return;
  }
  if (act === 'testkey') {
    const k = ($('[data-bind="key"]') || {}).value || activeKey();
    const out = $('#rs-test'); out.textContent = 'بيختبر...'; out.className = 'rs-status';
    const res = await G.testKey({ key: k, voice: S.project.voice });
    out.innerHTML = res.map((r) => `<div>${r.ok ? '✓' : '✕'} ${esc(r.what)}${r.msg ? ': ' + esc(r.msg) : ''}</div>`).join('');
    out.className = 'rs-status ' + (res.every((r) => r.ok) ? 'ok' : 'warn');
    return;
  }
  if (act === 'hear') {
    const id = el.dataset.id;
    if (S.hearing) return;
    if (!activeKey()) { setStatus('ضيف مفتاح جوجل من الإعدادات عشان تسمع الصوت.', 'err'); return; }
    S.hearing = id; render();
    try {
      const txt = sampleText();
      const ck = 'sample:' + id + ':' + txt.slice(0, 24);
      let blob = await getBlob(ck);
      if (!blob) {
        const r = await withKeys('tts', (key) => G.synthesize({ key, text: txt, voice: id, style: 'natural, warm, clear' }));
        blob = r.blob;
        await putBlob(ck, blob);
      }
      S.hearing = ''; render();
      const url = URL.createObjectURL(blob);
      const au = new Audio(url);
      au.onended = () => URL.revokeObjectURL(url);
      au.play().catch(() => setStatus('المتصفح منع التشغيل. دوس ▶ تاني.', 'err'));
      setStatus('بيسمّعك الصوت…', '');
    } catch (e) { S.hearing = ''; render(); setStatus(G.friendly(e), 'err'); }
    return;
  }
  if (act === 'loadvoices') {
    if (!activeKey()) { setStatus('ضيف المفتاح الأول.', 'err'); return; }
    el.textContent = 'بينزّل...';
    return;
  }
});

document.addEventListener('input', (ev) => {
  const el = ev.target.closest('[data-bind]');
  if (!el) return;
  const path = el.dataset.bind;
  const i = el.dataset.i != null ? Number(el.dataset.i) : null;
  const val = el.value;
  if (path === 'key') { S.key = val; return; }
  if (path === 'vq') { S.vq = val; render(); return; }
  if (path === 'vlang') { S.vLang = val; render(); return; }
  if (path === 'topic') { S.project.topic = val; return; }
  if (path === 'seconds') { S.project.seconds = Number(val); saveProject(); return; }
  if (path === 'lang') { S.project.lang = val; saveProject(); render(); return; }
  if (path.startsWith('text.')) {
    const k = path.split('.')[1];
    S.project.text[k] = k === 'size' ? Number(val) : val;
    saveProject(); if (k !== 'color') { render(); }
    return;
  }
  if (path === 'music.mode') { S.project.music.mode = val; saveProject(); render(); return; }
  if (path.startsWith('meta.')) { S.project.meta[path.split('.')[1]] = val; saveProject(); return; }
  if (i != null) {
    const s = S.project.scenes[i];
    if (!s) return;
    if (path === 'narration') s.narration = val;
    if (path === 'onscreen') s.onscreen = val;
    if (path === 'prompt') s.prompt = val;
    saveProject();
  }
});

document.addEventListener('change', async (ev) => {
  const mf = ev.target.closest('[data-act="musicfile"]');
  if (mf) {
    const f = mf.files && mf.files[0];
    if (f) { S.project.musicBlob = f; await putBlob(S.project.id + ':music', f); saveProject(); render(); setStatus('الموسيقى اتحمّلت.', 'ok'); }
    return;
  }
  const el = ev.target.closest('[data-act="media"]');
  if (!el) return;
  const i = Number(el.dataset.i);
  const f = el.files && el.files[0];
  if (!f) return;
  const s = S.project.scenes[i];
  s.mediaKind = f.type.startsWith('video') ? 'video' : 'image';
  s.mediaBlob = f;
  s.mediaUrl = URL.createObjectURL(f);
  await putBlob(S.project.id + ':m:' + i, f);
  saveProject(); render();
});

// ---------- boot ----------
(async function boot() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('code') && YT.clientId()) {
      await YT.finishAuth(q.get('code'));
      history.replaceState({}, '', location.pathname);
      S.status = { text: 'يوتيوب اتربط.', kind: 'ok' };
    }
  } catch (e) { S.status = { text: 'الربط فشل: ' + (e.message || e), kind: 'err' }; }
  S.key = lsGet(KEY_STORE) || '';
  await loadProject();
  S.project = normalize(S.project);
  render();
  const mime = pickMime();
  if (!mime) setStatus('المتصفح ده مش بيسجل فيديو. استخدم Chrome.', 'err');
  window.__rs = { S, doScript, doAudio, doRender, render };
})();
