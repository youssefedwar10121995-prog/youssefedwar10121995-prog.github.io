// Gemini API client: script writing, voice catalogue, text-to-speech.
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

export const TEXT_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash'];
export const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview'];

function keyUrl(path, key) { return BASE + path + (path.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(key); }

async function readError(r) {
  let t = '';
  try { t = await r.text(); } catch (e) { t = ''; }
  let msg = t;
  try { const j = JSON.parse(t); msg = (j.error && (j.error.message || j.error.status)) || t; } catch (e) { /* keep raw */ }
  return { status: r.status, message: String(msg).slice(0, 400) };
}

function friendly(err) {
  const m = String(err && err.message || err);
  if (/API key not valid|API_KEY_INVALID|invalid.*key/i.test(m)) return 'المفتاح مش صحيح. راجع المفتاح في الإعدادات.';
  if (/quota|RESOURCE_EXHAUSTED|429/i.test(m)) return 'خلصت حصة اليوم من المفتاح ده. جرّب مفتاح تاني أو استنى بكرة.';
  if (/PERMISSION_DENIED|403/i.test(m)) return 'جوجل رافض المفتاح ده (403). اتأكد إن المفتاح من Google AI Studio ومفعّل عليه الـ Gemini API.';
  if (/not found|NOT_FOUND|404/i.test(m)) return 'الموديل مش متاح على المفتاح ده.';
  if (/fetch|network|Failed to fetch/i.test(m)) return 'مفيش اتصال بجوجل. اتأكد من النت وجرّب تاني.';
  return m;
}
export { friendly };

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
  let last = null;
  for (const m of models) {
    const r = await fetch(keyUrl(`/models/${m}:generateContent`, key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: scriptPrompt(opts) }] }],
        generationConfig: { temperature: 0.95, maxOutputTokens: 4096, responseMimeType: 'application/json', responseSchema: scriptSchema() },
      }),
    });
    if (!r.ok) { last = await readError(r); if ([400, 404].includes(r.status)) continue; throw new Error(friendly(last)); }
    const j = await r.json();
    const txt = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map((p) => p.text || '').join('');
    try { return { data: JSON.parse(txt), model: m }; } catch (e) { throw new Error('رد الموديل مش JSON صالح. جرّب تاني.'); }
  }
  throw new Error(friendly(last || { message: 'كل الموديلات رفضت الطلب' }));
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
  const models = [TEXT_MODELS[0], TEXT_MODELS[1]];
  let last = null;
  for (const m of models) {
    for (const useTools of [true, false]) {
      const body = {
        contents: [{ role: 'user', parts: [{ text: verifyPrompt(scenes, topicType) }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 4096, responseMimeType: 'application/json' },
      };
      if (useTools) body.tools = [{ google_search: {} }];
      const r = await fetch(keyUrl(`/models/${m}:generateContent`, key), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) { last = await readError(r); if ([400, 404].includes(r.status)) break; continue; }
      const j = await r.json();
      const txt = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts || []).map((p) => p.text || '').join('');
      const m2 = txt.match(/\{[\s\S]*\}/);
      if (!m2) { last = { message: 'رد المراجعة مش مفهوم' }; continue; }
      try {
        const data = JSON.parse(m2[0]);
        if (data && Array.isArray(data.items)) return data;
      } catch (e) { last = { message: 'رد المراجعة مش JSON' }; }
    }
  }
  throw new Error(friendly(last || { message: 'المراجعة فشلت' }));
}

// ---------- speech ----------
export async function synthesize({ key, text, voice, style, model }) {
  const styles = style ? [style] : [];
  // Newer Interactions API first.
  for (const m of [model || TTS_MODELS[0], ...TTS_MODELS.slice(1)]) {
    try {
      const r = await fetch(keyUrl('/interactions', key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: m,
          input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: styles.length ? [{ type: 'speech_metadata', style }] : [] }] }],
          response_format: { type: 'audio', mime_type: 'audio/wav' },
          generation_config: { speech_config: [{ voice }] },
        }),
      });
      if (r.ok) {
        const j = await r.json();
        const b64 = deepAudio(j);
        if (b64) return { blob: pcmToWav(b64ToBytes(b64)), model: m, api: 'interactions' };
      } else if (r.status === 429) { throw new Error(friendly(await readError(r))); }
    } catch (e) { if (/حص[ة]|429/.test(String(e.message))) throw e; }
  }
  // Classic generateContent path.
  let last = null;
  for (const m of [model || TTS_MODELS[0], ...TTS_MODELS.slice(1)]) {
    const r = await fetch(keyUrl(`/models/${m}:generateContent`, key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
      }),
    });
    if (!r.ok) { last = await readError(r); if ([400, 404].includes(r.status)) continue; throw new Error(friendly(last)); }
    const j = await r.json();
    const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
    const inline = parts.map((p) => p.inlineData && p.inlineData.data).find(Boolean);
    if (inline) return { blob: pcmToWav(b64ToBytes(inline)), model: m, api: 'generateContent' };
    last = { message: 'مفيش صوت في الرد' };
  }
  throw new Error(friendly(last || { message: 'الصوت فشل' }));
}

// ---------- voices ----------
export async function fetchVoices(key) {
  const r = await fetch(keyUrl('/voices?page_size=1000', key), { headers: { 'Content-Type': 'application/json' } });
  if (!r.ok) throw new Error(friendly(await readError(r)));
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

export async function validateKey(key) {
  if (!key || key.length < 20) return { ok: false, msg: 'المفتاح قصير — الصق المفتاح كامل.' };
  try {
    const r = await fetch(keyUrl('/models/' + TEXT_MODELS[0] + ':generateContent', key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 8 } }),
    });
    if (r.ok) return { ok: true, msg: 'المفتاح شغال ✓' };
    return { ok: false, msg: friendly(await readError(r)) };
  } catch (e) { return { ok: false, msg: friendly(e) }; }
}

export async function testKey({ key, voice }) {
  const out = [];
  try {
    const r = await fetch(keyUrl('/models/' + TEXT_MODELS[0] + ':generateContent', key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'قل: تمام' }] }], generationConfig: { maxOutputTokens: 20 } }),
    });
    out.push(r.ok ? { what: 'السكربت', ok: true } : { what: 'السكربت', ok: false, msg: friendly(await readError(r)) });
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
