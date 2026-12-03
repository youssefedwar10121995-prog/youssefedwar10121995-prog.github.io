import { CM, t, h, $, toast, copyText, downloadText, slug, initChrome } from './common.js';
import * as store from './storage.js';
import { generateLocal, PLATFORMS, CONTENT_LANGS, fitTotal, publishedLength } from './localgen.js';
import { generateText, parseJsonLoose, ProviderError } from './providers.js';
import { getKey, getSelection, scrub } from './keys.js';
import { errText } from './errors.js';

const LANG_NAMES = { ar: 'Arabic', en: 'English', fr: 'French', es: 'Spanish', de: 'German', pt: 'Portuguese', tr: 'Turkish', it: 'Italian', hi: 'Hindi', id: 'Indonesian' };
const NATIVE = Object.fromEntries(CM.langs.map((l) => [l.code, l.name]));
const TYPES = ['video_title', 'video_desc', 'post', 'promo_comment', 'marketing', 'shorts_title', 'product_desc', 'ad_copy', 'hook', 'cta', 'hashtags', 'keywords'];
const TONES = ['professional', 'simple', 'marketing', 'educational', 'entertaining', 'formal', 'friendly', 'creative'];
const SECTIONS = ['title', 'description', 'hashtags', 'keywords', 'cta'];
const POST_TYPES = ['post', 'promo_comment', 'marketing', 'ad_copy'];

const state = { results: [], meta: null, seed: 0 };
const sel = (id, opts, val) => h('select', { id }, opts.map(([v, l]) => h('option', { value: v, selected: v === val }, l)));
const field = (label, el, id) => h('div', { class: 'field' }, h('label', { for: id }, label), el);

function secToText(sec, s) { return Array.isArray(s[sec]) ? (sec === 'keywords' ? s[sec].join(', ') : s[sec].join(' ')) : (s[sec] || ''); }
function textToSec(sec, txt) { return sec === 'hashtags' ? txt.split(/\s+/).filter(Boolean) : sec === 'keywords' ? txt.split(/[,،\n]+/).map((x) => x.trim()).filter(Boolean) : txt; }

function buildForm(root) {
  const last = store.pref.get('cs_form', {});
  const q = new URLSearchParams(location.search);
  const v = (k, d) => q.get(k) ?? last[k] ?? d;
  const form = h('form', { id: 'csForm', class: 'card form-grid', novalidate: true, onsubmit: (e) => { e.preventDefault(); run(); } },
    field(t('cs.platform'), sel('platform', Object.entries(PLATFORMS).map(([k, p]) => [k, p.label]), v('platform', 'youtube')), 'platform'),
    field(t('cs.lang'), sel('clang', CONTENT_LANGS.map((c) => [c, NATIVE[c] || c]), v('clang', CM.lang)), 'clang'),
    field(t('cs.type'), sel('type', TYPES.map((x) => [x, t('type.' + x)]), v('type', 'video_title')), 'type'),
    field(t('cs.tone'), sel('tone', TONES.map((x) => [x, t('tone.' + x)]), v('tone', 'professional')), 'tone'),
    h('div', { class: 'field wide' }, h('label', { for: 'topic' }, t('cs.topic')), h('textarea', { id: 'topic', rows: 2, maxlength: 500, placeholder: t('cs.topic.ph') }, v('topic', ''))),
    field(t('cs.audience'), h('input', { id: 'audience', type: 'text', maxlength: 120, placeholder: t('cs.audience.ph'), value: v('audience', '') }), 'audience'),
    field(t('cs.length'), sel('length', ['short', 'medium', 'long'].map((x) => [x, t('len.' + x)]), v('length', 'medium')), 'length'),
    field(t('cs.count'), sel('count', [1, 2, 3, 4, 5, 6].map((n) => [String(n), String(n)]), String(v('count', '3'))), 'count'),
    field(t('cs.mode'), sel('mode', [['local', t('cs.mode.local')], ['ai', t('cs.mode.ai')]], v('mode', 'local')), 'mode'),
    h('div', { class: 'field wide actions' }, h('button', { class: 'btn primary', type: 'submit', id: 'genBtn' }, t('cs.generate')), h('span', { id: 'status', class: 'muted', role: 'status' })),
  );
  root.append(form);
}
const read = () => Object.fromEntries(['platform', 'clang', 'type', 'tone', 'topic', 'audience', 'length', 'count', 'mode'].map((k) => [k, $('#' + k).value]));

async function aiGenerate(f, n) {
  const selc = getSelection();
  const prov = selc.text?.provider, model = selc.text?.model;
  if (!prov || !model || !getKey(prov)) throw new ProviderError('nokey', 0);
  const sys = 'You write social media content. Reply with JSON only, no commentary.';
  const typeName = f.type.replace('_', ' ');
  const prompt = `Write ${n} different suggestions of type "${typeName}" for ${PLATFORMS[f.platform].label}.
Language of the content: ${LANG_NAMES[f.clang]} (write every field in this language, keep brand and proper names unchanged).
Topic: ${f.topic}
Writing style: ${f.tone}. Length: ${f.length}. Target audience: ${f.audience || 'general audience'}.
Rules: respect the platform's norms and limits (title up to ${PLATFORMS[f.platform].titleMax} characters, at most ${PLATFORMS[f.platform].tags} hashtags). Keywords must be directly related to the topic; do not add unrelated keywords to increase the count. Do not make guaranteed-result claims.
Return exactly this JSON shape: {"suggestions":[{"title":"","description":"","hashtags":["#tag"],"keywords":["word"],"cta":""}]}
Use an empty string or empty array for a field that does not apply to this content type.`;
  const txt = await generateText(prov, model, { system: sys, prompt, json: true });
  const j = parseJsonLoose(txt);
  const arr = Array.isArray(j) ? j : j.suggestions;
  if (!Array.isArray(arr) || !arr.length) throw new ProviderError('parse', 200);
  const arrS = (x) => (Array.isArray(x) ? x.map(String) : typeof x === 'string' ? x.split(/[,\s]+/).filter(Boolean) : []);
  return arr.slice(0, n).map((s) => ({
    title: String(s.title || ''), description: String(s.description || ''), cta: String(s.cta || ''),
    hashtags: arrS(s.hashtags).map((x) => (x.startsWith('#') ? x : '#' + x)), keywords: arrS(s.keywords),
  }));
}

async function run(only) {
  const f = read();
  const st = $('#status'), btn = $('#genBtn');
  if (!f.topic.trim()) { st.textContent = t('cs.noTopic'); toast(t('cs.noTopic'), 'err'); $('#topic').focus(); return; }
  store.pref.set('cs_form', f);
  st.textContent = ''; btn.disabled = true; btn.textContent = t('cs.working'); btn.setAttribute('aria-busy', 'true');
  const n = only != null ? 1 : parseInt(f.count, 10);
  try {
    let list, source = 'local', model = '';
    if (f.mode === 'ai') {
      const selc = getSelection(); model = selc.text?.model || '';
      const out = await aiGenerateWrap(f, n); list = out; source = 'ai';
      if (PLATFORMS[f.platform]?.total) list.forEach((x) => fitTotal(x, PLATFORMS[f.platform].total));
    } else {
      state.seed += 1;
      list = generateLocal({ platform: f.platform, lang: f.clang, topic: f.topic, type: f.type, tone: f.tone, length: f.length, audience: f.audience, count: n, seed: (state.seed - 1) * 3 + (only ?? 0) }).suggestions;
    }
    list.forEach((s) => { s.source = source; s.model = model; });
    if (only != null) state.results[only] = list[0]; else state.results = list;
    state.meta = { ...f, source, model };
    render();
    $('#results').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  } catch (e) {
    const m = errText(e, t);
    st.textContent = m; toast(m, 'err');
    if (f.mode === 'ai' && e.kind === 'nokey') st.append(' ', h('a', { href: CM.base + CM.lang + '/ai-settings/' }, t('nav.ai')));
  } finally { btn.disabled = false; btn.textContent = t('cs.generate'); btn.removeAttribute('aria-busy'); }
}
async function aiGenerateWrap(f, n) { const r = await aiGenerate(f, n); return r; }

function secBlock(i, sec, s) {
  const val = secToText(sec, s);
  if (!val) return null;
  const view = h('div', { class: 'sec-text', dir: 'auto', 'data-sec': sec }, val);
  const head = h('div', { class: 'sec-head' }, h('strong', {}, t('cs.sec.' + sec)),
    (sec === 'title' || sec === 'description') && h('span', { class: 'muted' }, `${val.length} ${t('cs.chars')}`));
  const editBtn = h('button', { class: 'btn small', type: 'button' }, t('cs.edit'));
  const box = h('div', { class: 'sec' }, head, view,
    h('div', { class: 'sec-actions' },
      h('button', { class: 'btn small', type: 'button', onclick: () => copyText(secToText(sec, state.results[i])) }, t('cs.copySection')),
      editBtn,
      h('button', { class: 'btn small', type: 'button', onclick: () => saveSections(i, [sec]) }, t('cs.save'))));
  editBtn.addEventListener('click', () => {
    if (box.querySelector('textarea')) {
      const ta = box.querySelector('textarea');
      state.results[i][sec] = textToSec(sec, ta.value.trim());
      render(); return;
    }
    const ta = h('textarea', { rows: 4, dir: 'auto', 'aria-label': t('cs.sec.' + sec) }); ta.value = secToText(sec, state.results[i]);
    view.replaceWith(ta); editBtn.textContent = t('cs.done'); ta.focus();
  });
  return box;
}

function render() {
  const box = $('#results'); box.replaceChildren();
  if (!state.results.length) { box.append(h('p', { class: 'empty' }, t('cs.empty'))); return; }
  const m = state.meta;
  box.append(h('div', { class: 'res-head' },
    h('h2', {}, t('cs.results')),
    h('span', { class: 'badge ' + m.source }, m.source === 'ai' ? t('cs.badge.ai') : t('cs.badge.local')),
    h('button', { class: 'btn', type: 'button', onclick: () => run() }, t('cs.regen'))),
    h('p', { class: 'muted' }, m.source === 'ai' ? t('cs.aiNote', { model: m.model }) : t('cs.localNote')));
  state.results.forEach((s, i) => {
    const secs = SECTIONS.map((sec) => secBlock(i, sec, s)).filter(Boolean);
    const tot = PLATFORMS[m.platform]?.total, plen = tot ? publishedLength(s) : 0;
    box.append(h('article', { class: 'card result' }, ...secs,
      tot && h('p', { class: 'muted xcount' + (plen > tot ? ' over' : ''), 'data-xcount': plen }, `${plen}/${tot} ${t('cs.chars')}`),
      h('div', { class: 'card-actions' },
        h('button', { class: 'btn small primary', type: 'button', onclick: () => copyText(fullText(i)) }, t('cs.copyAll')),
        h('button', { class: 'btn small', type: 'button', onclick: () => saveSections(i, SECTIONS) }, t('cs.save')),
        h('button', { class: 'btn small', type: 'button', onclick: () => downloadText(fullText(i), `${slug(m.topic)}-${i + 1}.txt`) }, t('cs.download')),
        h('button', { class: 'btn small', type: 'button', onclick: () => run(i) }, t('cs.regen')))));
  });
}
const fullText = (i) => SECTIONS.map((sec) => { const v = secToText(sec, state.results[i]); return v ? `${t('cs.sec.' + sec)}\n${v}` : ''; }).filter(Boolean).join('\n\n');

async function saveSections(i, secs) {
  const s = state.results[i], m = state.meta;
  try {
    const groupId = store.uid('g');
    let n = 0;
    for (const sec of secs) {
      const text = secToText(sec, s); if (!text) continue;
      const kind = sec === 'description' && POST_TYPES.includes(m.type) ? 'post' : sec;
      await store.put('items', { kind, lang: m.clang, platform: m.platform, text, topic: m.topic, type: m.type, source: s.source, groupId, projectId: $('#projSel')?.value || '' });
      n++;
    }
    if (n) toast(t('cs.saved'));
  } catch { toast(t('g.saveFail'), 'err'); }
}

export async function start() {
  await initChrome();
  const root = $('#app'); root.replaceChildren();
  buildForm(root);
  try {
    const ps = await store.all('projects');
    if (ps.length) $('#csForm .actions').prepend(h('select', { id: 'projSel', 'aria-label': t('lib.project') }, h('option', { value: '' }, t('lib.noProject')), ps.map((p) => h('option', { value: p.id }, p.name))));
  } catch { /* storage unavailable: handled by chrome */ }
  root.append(h('section', { id: 'results', 'aria-live': 'polite' }));
  render();
  const q = new URLSearchParams(location.search);
  if (q.get('topic') && q.get('go')) run();
}
if (CM.page === 'content') start();
