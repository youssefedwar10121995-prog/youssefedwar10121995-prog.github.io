// Direct browser -> provider calls. Three providers that document browser (CORS) access:
//  - Google Gemini  (generativelanguage.googleapis.com, x-goog-api-key header)
//  - OpenAI         (api.openai.com, Bearer)
//  - OpenRouter     (openrouter.ai/api/v1, Bearer)
// Services are separate: text, image generation, image editing. A provider's key is checked with its
// model-list endpoint, which also tells us which models exist for the account.
import { getKey, scrub } from './keys.js';

export class ProviderError extends Error {
  constructor(kind, status, detail) { super(kind); this.kind = kind; this.status = status; this.detail = detail; }
}
// kind: 'auth' | 'quota' | 'network' | 'offline' | 'parse' | 'noimage' | 'http' | 'nokey'

const G = 'https://generativelanguage.googleapis.com/v1beta';
const O = 'https://api.openai.com/v1';
const R = 'https://openrouter.ai/api/v1';

async function http(url, { method = 'GET', headers = {}, body, key, timeout = 120000, signal } = {}) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ProviderError('offline', 0);
  const ctl = new AbortController();
  const to = setTimeout(() => ctl.abort(), timeout);
  if (signal) signal.addEventListener('abort', () => ctl.abort());
  let res;
  try {
    res = await fetch(url, { method, headers, body, signal: ctl.signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
  } catch (e) {
    throw new ProviderError(ctl.signal.aborted ? 'network' : 'network', 0, scrub(e?.message));
  } finally { clearTimeout(to); }
  let text = '';
  try { text = await res.text(); } catch { /* ignore */ }
  if (!res.ok) {
    let msg = '';
    try { const j = JSON.parse(text); msg = j.error?.message || j.error || j.message || ''; } catch { msg = text.slice(0, 200); }
    msg = scrub(typeof msg === 'string' ? msg : JSON.stringify(msg)).slice(0, 300);
    if (res.status === 401 || res.status === 403) throw new ProviderError('auth', res.status, msg);
    if (res.status === 429) throw new ProviderError('quota', res.status, msg);
    // Gemini returns 400 for a bad key
    if (res.status === 400 && /api key|API_KEY_INVALID/i.test(text)) throw new ProviderError('auth', res.status, msg);
    throw new ProviderError('http', res.status, msg);
  }
  try { return JSON.parse(text); } catch { throw new ProviderError('parse', res.status); }
}

const need = (p) => { const k = getKey(p); if (!k) throw new ProviderError('nokey', 0); return k; };
const gH = (k) => ({ 'x-goog-api-key': k, 'content-type': 'application/json' });
const bH = (k) => ({ authorization: 'Bearer ' + k, 'content-type': 'application/json' });

// ---------- listing / key check ----------
export async function listModels(provider, keyOverride) {
  const k = keyOverride || need(provider);
  if (provider === 'gemini') {
    const out = []; let token = '';
    for (let i = 0; i < 5; i++) {
      const j = await http(`${G}/models?pageSize=200${token ? '&pageToken=' + encodeURIComponent(token) : ''}`, { headers: gH(k) });
      out.push(...(j.models || []));
      if (!j.nextPageToken) break; token = j.nextPageToken;
    }
    return classifyGemini(out);
  }
  if (provider === 'openai') {
    const j = await http(`${O}/models`, { headers: bH(k) });
    return classifyOpenAI((j.data || []).map((m) => m.id));
  }
  if (provider === 'openrouter') {
    // /key validates the key itself; /models lists the catalogue
    await http(`${R}/key`, { headers: bH(k) });
    const j = await http(`${R}/models`, { headers: bH(k) });
    return classifyOpenRouter(j.data || []);
  }
  throw new Error('unknown provider');
}
export async function checkKey(provider, key) { const m = await listModels(provider, key); return m; }

function classifyGemini(models) {
  const name = (m) => m.name.replace(/^models\//, '');
  const gen = models.filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'));
  const isImg = (n) => /image/i.test(n) && !/imagen/i.test(n);
  const bad = /embedding|tts|aqa|audio|live|robotics|computer-use|veo|learnlm|gemma-?\d?-?\w*-it$/i;
  const image = gen.map(name).filter(isImg);
  const text = gen.map(name).filter((n) => !isImg(n) && !bad.test(n) && /gemini/i.test(n));
  return { text, image, edit: image };
}
function classifyOpenAI(ids) {
  const image = ids.filter((i) => /^(gpt-image|dall-e)/i.test(i) || /image/i.test(i) && /^gpt/i.test(i));
  const text = ids.filter((i) => /^(gpt-|o\d|chatgpt)/i.test(i) && !/image|audio|realtime|transcribe|tts|embedding|moderation|search|codex|instruct$/i.test(i));
  const edit = image.filter((i) => !/dall-e-3/i.test(i));
  return { text, image, edit };
}
function classifyOpenRouter(models) {
  const out = (m) => m.architecture?.output_modalities || [];
  const inn = (m) => m.architecture?.input_modalities || [];
  const image = models.filter((m) => out(m).includes('image')).map((m) => m.id);
  const text = models.filter((m) => out(m).includes('text') && !out(m).includes('image')).map((m) => m.id);
  const edit = models.filter((m) => out(m).includes('image') && inn(m).includes('image')).map((m) => m.id);
  return { text, image, edit };
}

// ---------- text ----------
export async function generateText(provider, model, { system, prompt, json = false, signal } = {}) {
  const k = need(provider);
  if (!model) throw new ProviderError('http', 0, 'no model selected');
  if (provider === 'gemini') {
    const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }] };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (json) body.generationConfig = { responseMimeType: 'application/json' };
    const j = await http(`${G}/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: gH(k), body: JSON.stringify(body), signal });
    const t = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('');
    if (!t) throw new ProviderError('parse', 200);
    return t;
  }
  const url = provider === 'openai' ? `${O}/chat/completions` : `${R}/chat/completions`;
  const messages = [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: prompt }];
  const body = { model, messages };
  if (json && provider === 'openai') body.response_format = { type: 'json_object' };
  const j = await http(url, { method: 'POST', headers: bH(k), body: JSON.stringify(body), signal });
  const t = j.choices?.[0]?.message?.content;
  if (!t) throw new ProviderError('parse', 200);
  return typeof t === 'string' ? t : t.map((p) => p.text || '').join('');
}

export function parseJsonLoose(text) {
  let s = String(text).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) s = s.slice(a, b + 1);
  try { return JSON.parse(s); } catch { throw new ProviderError('parse', 200); }
}

// ---------- images ----------
const dataUrlToParts = (u) => { const m = /^data:([^;]+);base64,(.*)$/.exec(u); return m ? { mime: m[1], data: m[2] } : null; };
const b64ToBlob = (b64, mime = 'image/png') => { const bin = atob(b64); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: mime }); };
const urlToBlob = async (u) => { if (!/^(https:|blob:|data:)/.test(u)) throw new Error('blocked url'); return (await fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer' })).blob(); };

const GEMINI_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
export function nearestRatio(w, h, list = GEMINI_RATIOS) {
  const r = w / h; let best = list[0], bd = 1e9;
  for (const s of list) { const [a, b] = s.split(':').map(Number); const d = Math.abs(Math.log(a / b / r)); if (d < bd) { bd = d; best = s; } }
  return best;
}
export function openaiSize(w, h) { const r = w / h; return r > 1.2 ? '1536x1024' : r < 0.83 ? '1024x1536' : '1024x1024'; }

/**
 * Generate (or edit when `images` are given) and return an array of Blobs.
 * images: array of Blobs (reference / person / product). The prompt must NOT ask for text inside the image.
 */
export async function generateImages(provider, model, { prompt, width, height, n = 1, images = [], signal } = {}) {
  const k = need(provider);
  if (!model) throw new ProviderError('http', 0, 'no model selected');
  const blobs = [];
  if (provider === 'gemini') {
    const ratio = nearestRatio(width, height);
    const parts = [{ text: prompt }];
    for (const im of images) { const du = await blobToDataUrl(im); const p = dataUrlToParts(du); if (p) parts.push({ inlineData: { mimeType: p.mime, data: p.data } }); }
    for (let i = 0; i < n; i++) {
      const j = await http(`${G}/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', headers: gH(k), signal,
        body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: ratio } } }),
      });
      for (const p of j.candidates?.[0]?.content?.parts || []) {
        const d = p.inlineData || p.inline_data;
        if (d?.data) blobs.push(b64ToBlob(d.data, d.mimeType || d.mime_type || 'image/png'));
      }
    }
  } else if (provider === 'openai') {
    const size = openaiSize(width, height);
    if (images.length) {
      const fd = new FormData();
      fd.append('model', model); fd.append('prompt', prompt); fd.append('n', String(n)); fd.append('size', size);
      images.forEach((im, i) => fd.append('image[]', im, `ref${i}.png`));
      const j = await http(`${O}/images/edits`, { method: 'POST', headers: { authorization: 'Bearer ' + k }, body: fd, signal });
      for (const d of j.data || []) blobs.push(d.b64_json ? b64ToBlob(d.b64_json) : d.url ? await urlToBlob(d.url) : null);
    } else {
      const body = { model, prompt, n, size };
      const j = await http(`${O}/images/generations`, { method: 'POST', headers: bH(k), body: JSON.stringify(body), signal });
      for (const d of j.data || []) blobs.push(d.b64_json ? b64ToBlob(d.b64_json) : d.url ? await urlToBlob(d.url) : null);
    }
  } else if (provider === 'openrouter') {
    const content = [{ type: 'text', text: prompt }];
    for (const im of images) content.push({ type: 'image_url', image_url: { url: await blobToDataUrl(im) } });
    for (let i = 0; i < n; i++) {
      const j = await http(`${R}/chat/completions`, { method: 'POST', headers: bH(k), signal,
        body: JSON.stringify({ model, modalities: ['image', 'text'], messages: [{ role: 'user', content }] }) });
      for (const im of j.choices?.[0]?.message?.images || []) {
        const u = im.image_url?.url || im.url;
        if (u?.startsWith('data:')) { const p = dataUrlToParts(u); blobs.push(b64ToBlob(p.data, p.mime)); } else if (u) blobs.push(await urlToBlob(u));
      }
    }
  }
  const out = blobs.filter(Boolean);
  if (!out.length) throw new ProviderError('noimage', 200);
  return out;
}
export const blobToDataUrl = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });

export const SUGGESTED = {
  gemini: { text: 'gemini-flash-latest', image: '', edit: '' },
  openai: { text: '', image: '', edit: '' },
  openrouter: { text: '', image: '', edit: '' },
};
