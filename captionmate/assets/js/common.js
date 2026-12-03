import { pref, isAvailable } from './storage.js';
export const CM = window.__CM || { lang: 'en', dir: 'ltr', dict: {}, page: '', base: '/', langs: [] };
export const t = (k, v) => { let s = CM.dict[k] ?? k; if (v) s = s.replace(/\{(\w+)\}/g, (_, n) => v[n] ?? ''); return s; };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v; else if (v === true) el.setAttribute(k, ''); else el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}
export const link = (page) => `${CM.base}${CM.lang}/${page ? page + '/' : ''}`;

let toastBox;
export function toast(msg, kind = 'ok') {
  if (!toastBox) { toastBox = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.append(toastBox); }
  const el = h('div', { class: 'toast ' + kind }, msg);
  toastBox.append(el);
  setTimeout(() => el.classList.add('out'), kind === 'err' ? 6000 : 2800);
  setTimeout(() => el.remove(), kind === 'err' ? 6400 : 3200);
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t('cs.copied')); return true; } catch { /* fall through */ }
  try {
    const ta = h('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove();
    if (ok) { toast(t('cs.copied')); return true; }
  } catch { /* fall through */ }
  toast(t('cs.copyFail'), 'err'); return false;
}
export function downloadBlob(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
export const downloadText = (text, name) => downloadBlob(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }), name);
// ASCII-only file names: some browsers and file systems mangle non-Latin names.
export const slug = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'captionmate';

function applyTheme(mode) {
  const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.themeMode = mode;
}

export async function initChrome() {
  applyTheme(pref.get('theme', 'auto'));
  const tb = $('#themeBtn');
  if (tb) tb.addEventListener('click', () => {
    const order = ['auto', 'light', 'dark']; const cur = pref.get('theme', 'auto');
    const nx = order[(order.indexOf(cur) + 1) % 3]; pref.set('theme', nx); applyTheme(nx);
    tb.setAttribute('data-mode', nx); tb.title = t('theme.' + nx); tb.querySelector('span').textContent = t('theme.' + nx);
  });
  if (tb) { const m = pref.get('theme', 'auto'); tb.setAttribute('data-mode', m); tb.title = t('theme.' + m); tb.querySelector('span').textContent = t('theme.' + m); }
  const ls = $('#langSel');
  if (ls) ls.addEventListener('change', () => {
    pref.set('lang', ls.value);
    const rest = location.pathname.replace(CM.base, '/').split('/').filter(Boolean).slice(1).join('/');
    location.href = `${CM.base}${ls.value}/${rest ? rest + '/' : ''}${location.search}`;
  });
  const mb = $('#menuBtn'), nav = $('#mainNav');
  if (mb) mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); });
  // offline banner
  const bar = h('div', { class: 'offline-bar', role: 'status', hidden: true }, t('g.offline'));
  document.body.prepend(bar);
  const upd = () => { bar.hidden = navigator.onLine; };
  addEventListener('online', () => { upd(); toast(t('g.online')); }); addEventListener('offline', upd); upd();
  // service worker
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register(CM.base + 'sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
    // ask the worker to keep this page and the main pages of this language for offline use
    const urls = [...new Set([location.pathname, ...$$('#mainNav a').map((a) => a.getAttribute('href'))])];
    reg.active?.postMessage({ cache: urls });
  }).catch(() => {});
  // storage check
  if (!(await isAvailable()) && !['home', 'help', 'privacy', 'terms', 'limits'].includes(CM.page)) {
    const m = $('main'); if (m) m.prepend(h('div', { class: 'notice warn' }, t('g.noStorage')));
  }
  // first time hint
  if (CM.page === 'content' && !pref.get('seenHint', false)) {
    const hint = h('div', { class: 'notice info' }, t('g.firstTime'), ' ', h('button', { class: 'btn small', onclick: () => { pref.set('seenHint', true); hint.remove(); } }, t('g.dismiss')));
    $('main')?.prepend(hint);
  }
  window.__cmReady = true;
}
