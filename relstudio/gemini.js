// Gemini API client: script writing, voice catalogue, text-to-speech.
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

// Order matters: pinned flagship, then Google's hot-swapping alias, then the lite models as real fallbacks.
export const TEXT_MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];
export const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'];

function keyUrl(path, key) { return BASE + path + (path.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(key); }

async function readError(r) {
  let t = '';
  try { t = await r.text(); } catch (e) { t = ''; }
  let msg = t;
  try { const j = JSON.parse(t); msg = (j.error && (j.error.message || j.error.status)) || t; } catch (e) { /* keep raw */ }
  return { status: r.status, message: String(msg).slice(0, 400) };
}

// ---------- errors, retry and recovery ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- logger hook ----------
let logger = null;
export function setLogger(fn) { logger = fn; }
function lg(tag, msg) { if (logger) { try { logger(tag, msg); } catch (e) {} } }

// ---------- cancellation + hard timeouts ----------
let cancelled = false;
const inflight = new Set();
export function resetCancel() { cancelled = false; }
export function wasCancelled() { return cancelled; }
export function cancelAll() {
  cancelled = true;
  try { inflight.forEach((c) => { try { c.abort(); } catch (e) {} }); } catch (e) {}
  inflight.clear();
}

function mkResp(status, text, meta) {
  const m = meta || {};
  return {
    ok: status >= 200 && status < 300,
    status: status,
    _meta: m,
    text: () => Promise.resolve(text || ''),
    json: () => Promise.resolve(JSON.parse(text || '{}')),
    headers: { get: (k) => (m.headers && m.headers[k.toLowerCase()]) || null }
  };
}

let httpSeq = 0;
const httpWait = new Map();
export function nativeAvailable() { return !!(typeof window !== 'undefined' && window.AndroidBridge && window.AndroidBridge.httpRequest); }

if (typeof window !== 'undefined') {
  window.__rsHttpDone = function (id, r) {
    const w = httpWait.get(id);
    if (!w) return;
    httpWait.delete(id);
    clearTimeout(w.to);
    try { w.resolve(mkResp((r && r.status) || 0, (r && r.body) || '', r || {})); }
    catch (e) { w.reject(new GErr('network', 'رد غير مفهوم من الشبكة.')); }
  };
}

function nativeCall(method, url, headers, body, ms) {
  if (!nativeAvailable()) return null;
  const B = window.AndroidBridge;
  const id = 'h' + (++httpSeq) + 'x' + Date.now();
  return new Promise((resolve, reject) => {
    const limit = Math.max(3000, ms || 45000);
    const to = setTimeout(() => {
      httpWait.delete(id);
      try { B.httpCancel(id); } catch (e) {}
      reject(new GErr('timeout', 'جوجل ماردّش في ' + Math.round(limit / 1000) + ' ثانية من الشبكة دي.'));
    }, limit + 6000);
    httpWait.set(id, { resolve: resolve, reject: reject, to: to });
    try {
      B.httpRequest(id, method, url, JSON.stringify(headers || {}), body == null ? '' : String(body), limit);
    } catch (e) {
      clearTimeout(to);
      httpWait.delete(id);
      reject(new GErr('network', 'الواجهة الأصلية مش قادرة تفتح اتصال.'));
    }
  });
}

async function httpDo(method, url, headers, body, ms) {
  if (cancelled) throw new GErr('cancelled', 'اتلغى.');
  const limit = Math.max(3000, ms || 45000);
  const nat = nativeCall(method, url, headers, body, limit);
  if (nat) {
    const r = await nat;
    const m = r._meta || {};
    lg('NET', method + ' native status=' + r.status + ' ms=' + (m.ms || '?') + ' conn=' + (m.connectMs || '?') + (m.error ? (' ERR ' + m.error + ' ' + (m.detail || '')) : ''));
    if (m.error === 'timeout') throw new GErr('timeout', 'جوجل ماردّش في ' + Math.round(limit / 1000) + ' ثانية من الشبكة دي.');
    if (m.error) {
      const d = String(m.detail || '');
      let why = 'خطأ شبكة غير معروف';
      if (/onnect|imeout|unreachable|EHOSTUNREACH|ENETUNREACH/i.test(d)) why = 'الاتصال اتقطع قبل ما يوصل لجوجل';
      else if (/SSL|TLS|certificate|Cert/i.test(d)) why = 'مشكلة في تأمين الاتصال';
      else if (/nknownHost|DNS/i.test(d)) why = 'اسم السيرفر مش بيتحل (DNS)';
      lg('NET', 'detail=' + d.slice(0, 160));
      throw new GErr('network', 'مفيش اتصال بجوجل من الشبكة دي — ' + why + '.');
    }
    return r;
  }
  const ctl = new AbortController();
  inflight.add(ctl);
  const id = setTimeout(() => { try { ctl.abort(); } catch (e) {} }, limit);
  try {
    const o = { method: method, headers: headers || {}, signal: ctl.signal };
    if (body != null) o.body = String(body);
    const t0 = Date.now();
    const res = await fetch(url, o);
    const txt = await res.text();
    lg('NET', method + ' fetch status=' + res.status + ' ms=' + (Date.now() - t0));
    return mkResp(res.status, txt, { via: 'fetch', headers: { 'retry-after': res.headers.get('retry-after') } });
  } catch (e) {
    if (cancelled) throw new GErr('cancelled', 'اتلغى.');
    if (e && (e.name === 'AbortError' || /abort/i.test(String(e.message || '')))) {
      throw new GErr('timeout', 'جوجل ماردّش في ' + Math.round(limit / 1000) + ' ثانية. النت عندك ممكن يكون ضعيف — جرّب تاني.');
    }
    throw new GErr('network', 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.');
  } finally {
    clearTimeout(id);
    inflight.delete(ctl);
  }
}


export class GErr extends Error {
  constructor(code, ar, meta) { super(ar); this.name = 'GErr'; this.code = code; this.ar = ar; this.meta = meta || {}; }
}

const isQuotaMsg = (status, m) => status === 429 || /quota|RESOURCE_EXHAUSTED|rate limit|exceeded/i.test(String(m || ''));
const isBusyMsg = (status, m) => [500, 502, 503, 504].includes(status) ||
  /high demand|overloaded|unavailable|temporar|try again|internal error|deadline|backend error/i.test(String(m || ''));

function arFromStatus(status, msg) {
  const m = String(msg || '');
  if (/API key not valid|API_KEY_INVALID|invalid api key/i.test(m)) return 'المفتاح مش صحيح. راجع المفتاح في الإعدادات.';
  if (isQuotaMsg(status, m)) return 'المفتاح وصل حده المسموح. الحصة المجانية بتتجدد بعد منتصف الليل بتوقيت المحيط الهادي (حوالي ١٠ الصبح بتوقيت مصر). لو معاك مفتاح تاني من حساب جوجل تاني، ضيفه من الإعدادات.';
  if (isBusyMsg(status, m)) return 'جوجل عنده زحمة على الموديل دلوقتي. هستنى ثانية وأجرّب تاني.';
  if (status === 403) return 'جوجل رافض المفتاح ده. اتأكد إنه مفتاح Gemini من Google AI Studio ومفعّل عليه الاستخدام.';
  if (status === 404) return 'الموديل مش متاح على المفتاح ده.';
  if (status === 400) return 'الطلب فيه حاجة جوجل مش قبلها. جرّب تغيّر الموضوع أو اللهجة أو المدة.';
  if (status === 413) return 'الطلب أكبر من المسموح. قصّر الفيديو أو قلّل المشاهد.';
  if (status === 401) return 'المفتاح مرفوض. امسحه من الإعدادات والزق مفتاح جديد.';
  if (status === 0) return 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.';
  return 'جوجل رجّع خطأ (' + status + '). جرّب تاني بعد شوية.';
}

// Every provider failure leaves here as Arabic text. Nothing raw in English reaches the screen.
export function friendly(err) {
  if (err && err.code === 'all_models') return 'جوجل مشغول جدًا على كل الموديلات دلوقتي. استنى دقيقة وجرّب تاني — الشغل اللي عملته محفوظ.';
  if (err && err.code === 'bad_json') return 'رد جوجل جه مش مفهوم. جرّب تضغط الزرار تاني.';
  if (err && err.code === 'empty_audio') return 'جوجل رجّع رد من غير صوت. جرّب تاني أو غيّر الصوت.';
  if (err && err.ar) return err.ar;
  if (err && err.code === 'timeout') return err.ar || 'جوجل ماردّش في الوقت المحدد. جرّب تاني.';
  if (err && err.code === 'cancelled') return 'اتلغى.';
  const m = String((err && err.message) || err || '');
  if (/API key not valid|API_KEY_INVALID/i.test(m)) return 'المفتاح مش صحيح. راجع المفتاح في الإعدادات.';
  if (/quota|RESOURCE_EXHAUSTED|429/i.test(m)) return 'جوجل مشغول أو حصة المفتاح خلصت. هستنى شوية وأجرّب تاني.';
  if (/high demand|overload|unavailable|503|temporar/i.test(m)) return 'جوجل عنده زحمة على الموديل دلوقتي. هستنى ثانية وأجرّب تاني.';
  if (/PERMISSION_DENIED|403/i.test(m)) return 'جوجل رافض المفتاح ده. اتأكد إنه مفتاح Gemini من Google AI Studio.';
  if (/not found|NOT_FOUND|404/i.test(m)) return 'الموديل مش متاح على المفتاح ده.';
  if (/fetch|network|Failed to fetch|Load failed/i.test(m)) return 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.';
  return 'حصلت مشكلة في الاتصال بجوجل. جرّب تاني بعد شوية.';
}

// One POST with backoff on busy/network, a typed error for the caller to act on.
async function postJSON(url, body, tries = 3, ms = 45000) {
  let lastStatus = 0; let lastMsg = '';
  for (let i = 0; i < tries; i++) {
    if (cancelled) throw new GErr('cancelled', 'اتلغى.');
    let r;
    try {
      r = await httpDo('POST', url, { 'Content-Type': 'application/json' }, JSON.stringify(body), ms);
    } catch (e) {
      if (e && (e.code === 'timeout' || e.code === 'cancelled')) throw e;
      if (i < tries - 1) { await sleep(700 * Math.pow(2, i)); continue; }
      throw new GErr('network', 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.');
    }
    if (r.ok) { lg('HTTP', url.replace(/key=[^&]+/, 'key=***').slice(-46) + ' -> 200'); return r; }
    const err = await readError(r);
    lg('HTTP', url.replace(/key=[^&]+/, 'key=***').slice(-46) + ' -> ' + err.status + ' ' + String(err.message).slice(0, 140));
    lastStatus = err.status; lastMsg = err.message;
    if (isQuotaMsg(err.status, err.message)) {
      if (i < tries - 1) {
        lg('429', 'retry once in 2000ms');
        await sleep(2000);
        lastStatus = err.status; lastMsg = err.message;
        continue;
      }
      throw new GErr('quota', arFromStatus(err.status, err.message), err);
    }
    if (isBusyMsg(err.status, err.message)) throw new GErr('busy', arFromStatus(err.status, err.message), err);
    throw new GErr('fatal', arFromStatus(err.status, err.message), err);
  }
  throw new GErr('busy', arFromStatus(lastStatus, lastMsg));
}

function deepAudio(json) {
  let best = null;
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    for (const k of Object.keys(node)) {
      const v = node[k];
      if (typeof v === 'string' && v.length > 2000 && /^[A-Za-z0-9+/=\s]+$/.test(v.slice(0, 200))) {
        if (!best || v.length > best.length) best = v;
      } else if (v && typeof v === 'object') walk(v);
    }
  };
  walk(json);
  return best;
}

function b64ToBytes(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function pcmToWav(bytes, sampleRate = 24000) {
  if (bytes.length > 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
    return new Blob([bytes], { type: 'audio/wav' });
  }
  const dataLen = bytes.length - (bytes.length % 2);
  const buf = new ArrayBuffer(44 + dataLen);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, dataLen, true);
  new Uint8Array(buf, 44).set(bytes.subarray(0, dataLen));
  return new Blob([buf], { type: 'audio/wav' });
}

// ---------- script ----------
export function scriptSchema() {
  const scene = {
    type: 'object',
    properties: {
      narration: { type: 'string' },
      onscreen: { type: 'string' },
      image_prompt: { type: 'string' },
      is_prayer: { type: 'boolean' },
      chunks: {
        type: 'array',
        items: { type: 'object', properties: { text: { type: 'string' }, translation: { type: 'string' } }, required: ['text', 'translation'] },
      },
    },
    required: ['narration', 'onscreen', 'image_prompt', 'chunks'],
  };
  return {
    type: 'object',
    properties: {
      hook: { type: 'string' },
      style_bible: { type: 'string' },
      scenes: { type: 'array', items: scene },
      title: { type: 'string' },
      description: { type: 'string' },
      hashtags: { type: 'string' },
    },
    required: ['hook', 'style_bible', 'scenes', 'title', 'description', 'hashtags'],
  };
}

export const TOPIC_TYPES = {
  general: 'فيديو عام: هوك + فكرة + أمثلة + خلاصة عملية.',
  religious: 'فيديو ديني مسيحي: سؤال أو قصة، إجابة من الكتاب المقدس، وآخر مشهد دعاء قصير.',
  story: 'فيديو قصة: بداية وصراع وتحول ودرس واضح في الآخر.',
  educational: 'فيديو تعليمي: مشكلة، شرح مبسط بمثال، وخطوات عملية.',
  promo: 'فيديو ترويجي: مشكلة، الحل، فايدة ملموسة، ودعوة واضحة للخطوة الجاية.',
  motivational: 'فيديو تحفيزي: وجع المشاهد، تحول، وجملة قوية يفتكرها.',
};

export function scriptPrompt(o) {
  const { topic, dialectPrompt, sceneCount, seconds, format, styleTokens, translation, translationName, topicType, tone } = o;
  const ratio = format === 'vertical' ? '9:16 vertical' : '16:9 horizontal';
  const tr = translation && translation !== 'none' ? ('ترجمة ' + (translationName || 'إنجليزية')) : 'بدون ترجمة (سيب translation فاضي)';
  const typeRule = TOPIC_TYPES[topicType] || TOPIC_TYPES.general;
  const toneRule = tone ? ('نبرة الكلام: ' + tone + '.') : '';
  const prayerRule = topicType === 'religious' ? '6) آخر مشهد يكون دعاء قصير ختامي مناسب للموضوع، وحدد "is_prayer": true عليه فقط.' : '6) آخر مشهد يكون خلاصة أو دعوة للخطوة الجاية، ومن غير أي دعاء.';
  return `انت كاتب سكربتات محترف لفيديوهات قصيرة على السوشيال ميديا.
نوع الفيديو: ${typeRule} ${toneRule}
اكتب باللهجة: ${dialectPrompt}. ممنوع الفصحى إلا لو اللهجة المطلوبة فصحى.

الموضوع: ${topic}
النوع: فيديو ${ratio}، مدته حوالي ${seconds} ثانية، عدد المشاهد ${sceneCount}.
الترجمة المطلوبة: ${tr}.

قواعد إلزامية:
1) أول جملة في أول مشهد = هوك قوي جدًا في أول ٣ ثواني: سؤال مباشر أو "هل كنت تعرف إن..." أو رقم مفاجئ. ممنوع أي مقدمة ترحيب.
2) كل مشهد: "narration" جملة أو جملتين قصار (٨–١٤ كلمة) منطوقة باللهجة، طبيعية زي الكلام مش مكتوبة.
3) "onscreen": ٢–٥ كلمات قوية تظهر على الشاشة (نفس لهجة السكربت).
4) "style_bible": فقرة إنجليزية واحدة (٤٠–٦٠ كلمة) فيها وصف ثابت لا يتغير: الشخصيات (السن، الشكل، الشعر، الملابس)، والحقبة الزمنية، والمكان، والبالتة اللونية، ونوع الإضاءة، والكاميرا. لازم يتكرر حرفيًا في أول كل برومبت.
5) "image_prompt" لكل مشهد بالإنجليزية، ٥٥–٨٥ كلمة، بالترتيب ده: (أ) نفس وصف الشخصيات والعالم من style_bible حرفيًا، (ب) الحدث بالتفصيل المطابق لجملة الراوي بالحرف، (ج) المكان والخلفية بتفاصيل، (د) التكوين وزاوية الكاميرا والعدسة، (هـ) الإضاءة والبالتة، (و) ${styleTokens}. ممنوع نص أو حروف أو لوجو أو علامة مائية داخل الصورة. ممنوع وصف عام ("a man", "a scene")؛ لازم تفاصيل محددة تقدر ترسمها.
${prayerRule}
7) "chunks": قسّم "narration" لمقاطع ٣–٦ كلمات، لكل مقطع "text" (بنفس لهجة السكربت) و"translation" (ترجمة المقطع للغة المطلوبة؛ لو الترجمة مش مطلوبة سيبه فاضي "").
8) title و description بالعربي، و hashtags بسيطة (٤–٦ هاشتاجات).
ارجع JSON بس، بدون أي كلام حواليه.`;
}

export async function generateScript({ key, model, opts }) {
  const models = [model, ...TEXT_MODELS.filter((m) => m !== model)];
  const deadline = Date.now() + 100000;
  let last = null;
  for (const m of models) {
    if (cancelled) throw new GErr('cancelled', 'اتلغى.');
    if (Date.now() > deadline) break;
    try {
      const r = await postJSON(keyUrl(`/models/${m}:generateContent`, key), {
        contents: [{ role: 'user', parts: [{ text: scriptPrompt(opts) }] }],
        generationConfig: { temperature: 0.95, maxOutputTokens: 4096, responseMimeType: 'application/json', responseSchema: scriptSchema() },
      }, 3, 45000);
      const j = await r.json();
      const txt = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map((p) => p.text || '').join('');
      const clean = txt.trim().replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```\s*$/, '');
      let data = null;
      try { data = JSON.parse(clean); } catch (e) { const m2 = clean.match(/\{[\s\S]*\}/); if (m2) { try { data = JSON.parse(m2[0]); } catch (e2) {} } }
      if (!data || !Array.isArray(data.scenes) || !data.scenes.length) throw new GErr('bad_json', 'رد جوجل جه مش مفهوم. جرّب تضغط الزرار تاني.');
      return { data, model: m };
    } catch (e) {
      lg('MODEL', m + ' failed: ' + ((e && e.message) || e));
      if (e instanceof GErr && (e.code === 'quota' || e.code === 'network' || e.code === 'timeout' || e.code === 'cancelled')) throw e;
      if (e instanceof GErr && e.code === 'fatal' && e.meta && (e.meta.status === 400 || e.meta.status === 401 || e.meta.status === 403)) throw e;
      last = e;
    }
  }
  throw new GErr('all_models', 'جوجل مش راضي يكمّل دلوقتي.' + (last ? (' آخر رد: ' + friendly(last)) : '') + ' جرّب تاني بعد دقيقة — شغلك محفوظ.');
}

// ---------- religious-text check ----------
export function verifyPrompt(scenes, topicType) {
  const list = scenes.map((s, i) => (i + 1) + ') ' + s.narration).join('\n');
  const religious = topicType === 'religious';
  return `انت مراجع ${religious ? 'ديني' : 'معلومات'} دقيق. راجع السكربت ده قبل التصوير.
لكل مشهد فيه آية أو اقتباس أو معلومة دينية أو تاريخية:
${religious ? '- لو فيه اقتباس أو آية: تأكد من نصها بالحرف ومنسوبها من نص الكتاب المقدس المنشور (ترجمة فان دايك) أو مصدر رسمي.' : '- تأكد من كل رقم وتاريخ واسم ومعلومة من مصدر موثوق.'}
- لو فيها رقم أو تاريخ أو اسم: تأكد منه.
- verdict لازم يكون واحد من: "سليم" أو "مش متأكد" أو "غلط".
- لو "غلط": اكتب التصحيح في correction.
- اكتب reference (سفر إصحاح:عدد بأرقام إنجليزية) و source (رابط مصدر لو موجود).
- ممنوع تأكيد حاجة مش متأكد منها: لو مش لاقي النص بالحرف اكتب "مش متأكد".
- المشاهد اللي مفيهاش معلومة دينية (زي الدعاء الختامي) خليها "سليم" وclaim = "دعاء".
السكربت:
${list}
ارجع JSON بس بالشكل ده:
{"items":[{"scene":1,"claim":"...","verdict":"سليم","correction":"","reference":"","source":""}]}`;
}

export async function verifyScript({ key, scenes, topicType }) {
  const models = [TEXT_MODELS[0], TEXT_MODELS[1], TEXT_MODELS[3]].filter(Boolean);
  let last = null;
  for (const m of models) {
    for (const useTools of [true, false]) {
      const body = {
        contents: [{ role: 'user', parts: [{ text: verifyPrompt(scenes, topicType) }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: 'application/json' },
      };
      if (useTools) body.tools = [{ google_search: {} }];
      try {
        const r = await postJSON(keyUrl(`/models/${m}:generateContent`, key), body, 3);
        const j = await r.json();
        const txt = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map((p) => p.text || '').join('');
        const m2 = txt.match(/\{[\s\S]*\}/);
        if (!m2) throw new GErr('bad_json', 'رد جوجل جه مش مفهوم. جرّب تضغط الزرار تاني.');
        const data = JSON.parse(m2[0]);
        if (data && Array.isArray(data.items)) return data;
        throw new GErr('bad_json', 'رد جوجل جه مش مفهوم. جرّب تضغط الزرار تاني.');
      } catch (e) {
        if (e instanceof GErr && (e.code === 'quota' || e.code === 'network')) throw e;
        last = e;
      }
    }
  }
  throw new GErr('all_models', 'جوجل مشغول جدًا على كل الموديلات دلوقتي. استنى دقيقة وجرّب تاني.');
}

// ---------- speech ----------
export async function synthesize({ key, text, voice, style, model, strict, models }) {
  const styles = style ? [style] : [];
  const base = (models && models.length) ? models : TTS_MODELS;
  const order = strict && model ? [model] : [model || base[0], ...base.filter((m) => m !== (model || base[0]))];
  let last = null;
  // Newer Interactions API first.
  for (const m of order) {
    try {
      const r = await postJSON(keyUrl('/interactions', key), {
        model: m,
        input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: styles.length ? [{ type: 'speech_metadata', style }] : [] }] }],
        response_format: { type: 'audio', mime_type: 'audio/wav' },
        generation_config: { speech_config: [{ voice }] },
      }, 2, 110000);
      const j = await r.json();
      const b64 = deepAudio(j);
      if (b64) return { blob: pcmToWav(b64ToBytes(b64)), model: m, api: 'interactions' };
      last = new GErr('empty_audio', 'جوجل رجّع رد من غير صوت. جرّب تاني أو غيّر الصوت.');
    } catch (e) {
      lg('TTS', m + ' failed: ' + ((e && e.message) || e));
      if (e instanceof GErr && (e.code === 'quota' || e.code === 'network' || e.code === 'timeout' || e.code === 'cancelled')) throw e;
      if (e instanceof GErr && e.code === 'fatal' && e.meta && (e.meta.status === 400 || e.meta.status === 401 || e.meta.status === 403)) throw e;
      last = e;
    }
  }
  // Classic generateContent path.
  for (const m of order) {
    try {
      const r = await postJSON(keyUrl(`/models/${m}:generateContent`, key), {
        contents: [{ parts: [{ text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
      }, 2, 110000);
      const j = await r.json();
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const inline = parts.map((p) => p.inlineData && p.inlineData.data).find(Boolean);
      if (inline) return { blob: pcmToWav(b64ToBytes(inline)), model: m, api: 'generateContent' };
      last = new GErr('empty_audio', 'جوجل رجّع رد من غير صوت. جرّب تاني أو غيّر الصوت.');
    } catch (e) {
      if (e instanceof GErr && (e.code === 'quota' || e.code === 'network' || e.code === 'timeout' || e.code === 'cancelled')) throw e;
      last = e;
    }
  }
  throw last || new GErr('all_models', 'الصوت مش راضي يتولد دلوقتي. استنى دقيقة وجرّب تاني.');
}

// ---------- voices ----------
export async function fetchVoices(key) {
  let r;
  try { r = await httpDo('GET', keyUrl('/voices?page_size=1000', key), {}, null, 30000); }
  catch (e) { throw new GErr('network', 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.'); }
  if (!r.ok) { const err = await readError(r); throw new GErr(isQuotaMsg(err.status, err.message) ? 'quota' : 'fatal', arFromStatus(err.status, err.message), err); }
  const j = await r.json();
  const arr = j.voices || j.items || j.data || (Array.isArray(j) ? j : []);
  return arr.map((v) => ({
    id: v.id || v.voiceId || v.voice_id || v.name || '',
    name: v.displayName || v.display_name || v.name || v.id || '',
    lang: (v.languageCode || v.language_code || v.language || '').toString(),
    accent: (v.accent || v.region || '').toString(),
    gender: (v.gender || '').toString(),
    desc: (v.description || '').toString(),
  })).filter((v) => v.id);
}

export async function ping() {
  const t0 = Date.now();
  const r = await httpDo('GET', BASE + '/models?pageSize=1', {}, null, 15000);
  return { ms: Date.now() - t0, status: r.status };
}

// نداء تحقق سريع قبل أي شغل: أي رد HTTP معناه الشبكة شغالة، والمهلة القصيرة تكشف الانقطاع فورًا.
export async function preflight(key, ms) {
  const t0 = Date.now();
  const r = await httpDo('GET', keyUrl('/models?pageSize=1', key), {}, null, ms || 12000);
  return { status: r.status, ms: Date.now() - t0, via: (r._meta && r._meta.via) || 'fetch', connectMs: (r._meta && r._meta.connectMs) || 0 };
}

export async function diag(key) {
  const out = [];
  const run = async (name, fn) => {
    const t0 = Date.now();
    try {
      const r = await fn();
      const m = r._meta || {};
      let raw = '';
      if (r.status !== 200) {
        try { const b = await r.text(); raw = (JSON.parse(b).error || {}).message || String(b).slice(0, 160); } catch (e) { raw = ''; }
      }
      out.push({ name: name, ok: r.status === 200, ms: Date.now() - t0, status: r.status, raw: raw, via: m.via || '', connectMs: m.connectMs || 0, err: r.status === 200 ? '' : arFromStatus(r.status, raw) });
    } catch (e) {
      out.push({
        name: name, ok: false, ms: Date.now() - t0,
        status: (e && e.meta && e.meta.status) || 0,
        raw: (e && e.meta && e.meta.message) || '',
        err: friendly(e), code: (e && e.code) || '', via: '', connectMs: 0
      });
    }
  };
  await run('قائمة الموديلات (GET)', () => httpDo('GET', keyUrl('/models?pageSize=1', key), {}, null, 12000));
  let models = [];
  try { models = await pickModels(key); } catch (e) { models = TEXT_MODELS.slice(); }
  const tries = (models.length ? models : TEXT_MODELS).slice(0, 3);
  for (const m of tries) {
    await run('نص قصير: ' + m, () => postJSON(keyUrl('/models/' + m + ':generateContent', key), { contents: [{ parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 8 } }, 1, 12000));
  }
  return { rows: out, models: models.slice(0, 10), totalModels: models.length };
}

export async function listModels(key) {
  const r = await httpDo('GET', keyUrl('/models?pageSize=1000', key), {}, null, 20000);
  const body = await r.text();
  let raw = '';
  try { raw = (JSON.parse(body).error || {}).message || ''; } catch (e) { raw = String(body).slice(0, 200); }
  if (r.status !== 200) return { status: r.status, raw: raw, models: [] };
  let j = {};
  try { j = JSON.parse(body); } catch (e) { j = {}; }
  const all = j.models || [];
  const usable = all.filter((m) => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0)
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((n) => n && !/embedding|aqa|imagen|veo|tts|image/i.test(n));
  return { status: 200, raw: '', models: usable, total: all.length };
}

export async function pickTTS(key) {
  const cacheKey = 'rs_tts_v2';
  const day = new Date().toISOString().slice(0, 10);
  try {
    const c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (c && c.day === day && c.models && c.models.length) return c.models;
  } catch (e) { }
  let found = [];
  try {
    const r = await httpDo('GET', keyUrl('/models?pageSize=1000', key), {}, null, 20000);
    if (r.status === 200) {
      const j = await r.json();
      found = (j.models || []).map((m) => String(m.name || '').replace(/^models\//, '')).filter((n) => /tts/i.test(n));
    }
  } catch (e) { lg('TTSLIST', 'failed: ' + ((e && e.message) || e)); }
  if (!found.length) return TTS_MODELS.slice();
  const out = [];
  for (const p of TTS_MODELS) if (found.indexOf(p) >= 0) out.push(p);
  for (const n of found) if (out.indexOf(n) < 0 && /^gemini-3/.test(n)) out.push(n);
  for (const n of found) if (out.indexOf(n) < 0 && !/^gemini-2/.test(n)) out.push(n);
  try { localStorage.setItem(cacheKey, JSON.stringify({ day: day, models: out })); } catch (e) { }
  lg('TTSLIST', 'found ' + out.length + ': ' + out.slice(0, 5).join(','));
  return out;
}

export async function pickModels(key) {
  const cacheKey = 'rs_models_v2';
  const day = new Date().toISOString().slice(0, 10);
  try {
    const c = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (c && c.day === day && c.models && c.models.length) return c.models;
  } catch (e) { }
  let found = [];
  try {
    const r = await listModels(key);
    found = r.models || [];
    lg('MODELS', 'list status=' + r.status + ' usable=' + found.length + (r.raw ? (' raw=' + r.raw.slice(0, 90)) : ''));
  } catch (e) {
    lg('MODELS', 'list failed: ' + ((e && e.message) || e));
  }
  if (!found.length) return TEXT_MODELS.slice();
  const pref = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.5-flash-lite-latest', 'gemini-3.5-flash-latest',
    'gemini-3.1-flash-lite', 'gemini-3.1-flash', 'gemini-3.8-flash', 'gemini-3.8-flash-lite'];
  const out = [];
  for (const p of pref) if (found.indexOf(p) >= 0) out.push(p);
  for (const n of found) if (out.indexOf(n) < 0 && /^gemini-3/.test(n)) out.push(n);
  for (const n of found) if (out.indexOf(n) < 0 && /flash/.test(n) && !/^gemini-2/.test(n)) out.push(n);
  for (const n of found) if (out.indexOf(n) < 0 && !/^gemini-2/.test(n)) out.push(n);
  try { localStorage.setItem(cacheKey, JSON.stringify({ day: day, models: out })); } catch (e) { }
  return out;
}

function pickJSON(j) {
  const txt = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).map((p) => p.text || '').join('');
  const clean = txt.trim().replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```\s*$/, '');
  try { return JSON.parse(clean); } catch (e) {
    const m2 = clean.match(/\{[\s\S]*\}/);
    if (m2) { try { return JSON.parse(m2[0]); } catch (e2) { } }
    return null;
  }
}

export function planSchema() {
  return {
    type: 'object',
    properties: {
      hook: { type: 'string' },
      title: { type: 'string' },
      description: { type: 'string' },
      hashtags: { type: 'string' },
      style_bible: { type: 'string' },
      scenes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            narration: { type: 'string' },
            onscreen: { type: 'string' },
            is_prayer: { type: 'boolean' }
          },
          required: ['narration', 'onscreen', 'is_prayer']
        }
      }
    },
    required: ['hook', 'title', 'description', 'hashtags', 'style_bible', 'scenes']
  };
}

export function sceneSchema() {
  return {
    type: 'object',
    properties: {
      image_prompt: { type: 'string' },
      chunks: {
        type: 'array',
        items: {
          type: 'object',
          properties: { text: { type: 'string' }, translation: { type: 'string' } },
          required: ['text', 'translation']
        }
      }
    },
    required: ['image_prompt', 'chunks']
  };
}

export function planPrompt(o) {
  const { topic, dialectPrompt, sceneCount, seconds, format, translation, translationName, topicType, tone } = o;
  const ratio = format === 'vertical' ? '9:16 vertical' : format === 'square' ? '1:1 square' : '16:9 horizontal';
  const tr = translation && translation !== 'none' ? ('ترجمة ' + (translationName || 'إنجليزية')) : 'بدون ترجمة (سيب translation فاضي)';
  const typeRule = TOPIC_TYPES[topicType] || TOPIC_TYPES.general;
  const toneRule = tone ? ('نبرة الكلام: ' + tone + '.') : '';
  const prayerRule = topicType === 'religious' ? 'آخر مشهد يكون دعاء قصير ختامي، وحدد "is_prayer": true عليه فقط.' : 'آخر مشهد يكون خلاصة أو دعوة للخطوة الجاية، ومن غير أي دعاء.';
  return 'انت كاتب سكربتات محترف لفيديوهات قصيرة على السوشيال ميديا.\n' +
    'نوع الفيديو: ' + typeRule + ' ' + toneRule + '\n' +
    'اكتب باللهجة: ' + dialectPrompt + '. ممنوع الفصحى إلا لو اللهجة المطلوبة فصحى.\n\n' +
    'الموضوع: ' + topic + '\n' +
    'النوع: فيديو ' + ratio + '، مدته حوالي ' + seconds + ' ثانية، عدد المشاهد ' + sceneCount + '.\n' +
    'الترجمة المطلوبة: ' + tr + '.\n\n' +
    'قواعد إلزامية:\n' +
    '1) أول جملة في أول مشهد = هوك قوي جدًا في أول ٣ ثواني. ممنوع أي مقدمة ترحيب.\n' +
    '2) كل مشهد: "narration" جملة أو جملتين قصار (٨–١٤ كلمة) منطوقة باللهجة، طبيعية زي الكلام.\n' +
    '3) "onscreen": ٢–٥ كلمات قوية تظهر على الشاشة بنفس اللهجة.\n' +
    '4) "style_bible": فقرة إنجليزية واحدة (٤٠–٦٠ كلمة) فيها وصف ثابت لا يتغير: الشخصيات (السن، الشكل، الشعر، الملابس)، والحقبة، والمكان، والبالتة اللونية، ونوع الإضاءة، والكاميرا.\n' +
    '5) ' + prayerRule + '\n' +
    '6) title و description بالعربي، و hashtags بسيطة (٤–٦ هاشتاجات).\n' +
    'ارجع JSON بس، بدون أي كلام حواليه.';
}

export function scenePrompt(o) {
  const { styleBible, narration, onscreen, styleTokens, dialectPrompt, translation, translationName } = o;
  const tr = translation && translation !== 'none' ? ('ترجمة ' + (translationName || 'إنجليزية')) : 'بدون ترجمة (سيبه "")';
  return 'عندك مشهد واحد من فيديو. اكتب لي حاجتين بس، JSON بس بدون كلام حواليه.\n\n' +
    'وصف العالم الثابت (style bible) — لازم يتكرر حرفيًا في أول البرومبت: ' + styleBible + '\n\n' +
    'كلام الراوي في المشهد: ' + narration + '\n' +
    'النص اللي على الشاشة: ' + onscreen + '\n' +
    'اللهجة: ' + dialectPrompt + '\n\n' +
    '1) "image_prompt": بالإنجليزية، ٥٥–٨٥ كلمة، بالترتيب: (أ) نفس وصف العالم من style bible حرفيًا، (ب) الحدث بالتفصيل المطابق لكلام الراوي بالحرف، (ج) المكان والخلفية بتفاصيل، (د) التكوين وزاوية الكاميرا والعدسة، (هـ) الإضاءة والبالتة، (و) ' + styleTokens + '. ممنوع نص أو حروف أو لوجو أو علامة مائية داخل الصورة. ممنوع وصف عام؛ لازم تفاصيل محددة تقدر ترسمها.\n' +
    '2) "chunks": قسّم كلام الراوي لمقاطع ٣–٦ كلمات، لكل مقطع "text" (بنفس اللهجة) و"translation" (' + tr + ').\n' +
    'ارجع JSON بس.';
}

export async function planScript({ key, model, models: chain, opts }) {
  const base = (chain && chain.length) ? chain : TEXT_MODELS;
  const models = model ? [model].concat(base.filter((m) => m !== model)) : base.slice();
  const deadline = Date.now() + 90000;
  let last = null;
  let quotaTried = false;
  for (const m of models) {
    if (cancelled) throw new GErr('cancelled', 'اتلغى.');
    if (Date.now() > deadline) break;
    try {
      const r = await postJSON(keyUrl('/models/' + m + ':generateContent', key), {
        contents: [{ role: 'user', parts: [{ text: planPrompt(opts) }] }],
        generationConfig: { temperature: 0.95, maxOutputTokens: 2048, responseMimeType: 'application/json', responseSchema: planSchema() }
      }, 2, 40000);
      const j = await r.json();
      const data = pickJSON(j);
      if (!data || !Array.isArray(data.scenes) || !data.scenes.length) throw new GErr('bad_json', 'رد جوجل جه مش مفهوم. جرّب تضغط الزرار تاني.');
      return { data: data, model: m };
    } catch (e) {
      lg('PLAN', m + ' failed: ' + ((e && e.message) || e));
      if (e instanceof GErr && e.code === 'quota') { if (quotaTried) throw e; quotaTried = true; last = e; continue; }
      if (e instanceof GErr && (e.code === 'network' || e.code === 'timeout' || e.code === 'cancelled')) throw e;
      if (e instanceof GErr && e.code === 'fatal' && e.meta && (e.meta.status === 400 || e.meta.status === 401 || e.meta.status === 403)) throw e;
      last = e;
    }
  }
  throw new GErr('all_models', 'جوجل مش راضي يكتب المخطط دلوقتي.' + (last ? (' آخر رد: ' + friendly(last)) : '') + ' جرّب تاني بعد دقيقة.');
}

export async function sceneDetail({ key, model, models: chain, opts }) {
  const base = (chain && chain.length) ? chain : TEXT_MODELS;
  const models = (model ? [model].concat(base.filter((m) => m !== model)) : base.slice()).slice(0, 3);
  let last = null;
  let quotaTried = false;
  for (const m of models) {
    if (cancelled) throw new GErr('cancelled', 'اتلغى.');
    try {
      const r = await postJSON(keyUrl('/models/' + m + ':generateContent', key), {
        contents: [{ role: 'user', parts: [{ text: scenePrompt(opts) }] }],
        generationConfig: { temperature: 0.9, maxOutputTokens: 1024, responseMimeType: 'application/json', responseSchema: sceneSchema() }
      }, 1, 40000);
      const j = await r.json();
      const data = pickJSON(j);
      if (!data || !data.image_prompt) throw new GErr('bad_json', 'رد جوجل جه مش مفهوم.');
      return { data: data, model: m };
    } catch (e) {
      lg('SCENE', m + ' failed: ' + ((e && e.message) || e));
      if (e instanceof GErr && e.code === 'quota') { if (quotaTried) throw e; quotaTried = true; last = e; continue; }
      if (e instanceof GErr && (e.code === 'network' || e.code === 'timeout' || e.code === 'cancelled')) throw e;
      if (e instanceof GErr && e.code === 'fatal' && e.meta && (e.meta.status === 400 || e.meta.status === 401 || e.meta.status === 403)) throw e;
      last = e;
    }
  }
  throw last || new GErr('all_models', 'المشهد مش راضي يتكتب دلوقتي.');
}

export async function validateKey(key) {
  if (!key || key.length < 20) return { ok: false, msg: 'المفتاح قصير — الصق المفتاح كامل.' };
  try {
    await postJSON(keyUrl('/models/' + TEXT_MODELS[0] + ':generateContent', key), {
      contents: [{ parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 8 },
    }, 2);
    return { ok: true, msg: 'المفتاح شغال ✓' };
  } catch (e) { return { ok: false, msg: friendly(e) }; }
}

export async function testKey({ key, voice }) {
  const out = [];
  try {
    await postJSON(keyUrl('/models/' + TEXT_MODELS[0] + ':generateContent', key), {
      contents: [{ parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 20 },
    }, 2);
    out.push({ what: 'السكربت', ok: true });
  } catch (e) { out.push({ what: 'السكربت', ok: false, msg: friendly(e) }); }
  try {
    const s = await synthesize({ key, text: 'بسم الله', voice: voice || 'Achird', style: 'calm' });
    out.push({ what: 'الصوت', ok: true, msg: 'الموديل: ' + s.model });
  } catch (e) { out.push({ what: 'الصوت', ok: false, msg: friendly(e) }); }
  try {
    const v = await fetchVoices(key);
    out.push({ what: 'مكتبة الأصوات', ok: v.length > 0, msg: v.length + ' صوت' });
  } catch (e) { out.push({ what: 'مكتبة الأصوات', ok: false, msg: friendly(e) }); }
  return out;
}
