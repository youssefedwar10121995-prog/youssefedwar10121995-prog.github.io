import { CM, t, h, $, toast, copyText, downloadBlob, downloadText, slug, initChrome } from './common.js';
import * as store from './storage.js';

const KINDS = ['title', 'description', 'post', 'hashtags', 'keywords', 'cta', 'thumbnail'];
const urls = [];
async function start() {
  await initChrome();
  const root = $('#app');
  const f = { q: '', kind: '', lang: '', project: '' };
  let items = [], projects = [];
  const list = h('div', { class: 'grid' }), bar = h('div', { class: 'card form-grid' });
  const load = async () => { try { items = await store.all('items'); projects = await store.all('projects'); } catch { items = []; projects = []; } drawBar(); draw(); };
  const sel = (id, label, opts, key) => h('div', { class: 'field' }, h('label', { for: id }, label), h('select', { id, onchange: (e) => { f[key] = e.target.value; draw(); if (key === 'project') drawBar(); } }, opts.map(([v, l]) => h('option', { value: v, selected: f[key] === v }, l))));
  function drawBar() {
    bar.replaceChildren(
      h('div', { class: 'field' }, h('label', { for: 'libQ' }, t('lib.search')), h('input', { id: 'libQ', type: 'search', value: f.q, oninput: (e) => { f.q = e.target.value; draw(); } })),
      sel('libKind', t('lib.kind'), [['', t('lib.allKinds')], ...KINDS.map((k) => [k, t('kind.' + k)])], 'kind'),
      sel('libLang', t('lib.lang'), [['', t('lib.allLangs')], ...CM.langs.map((l) => [l.code, l.name])], 'lang'),
      sel('libProj', t('lib.project'), [['', t('lib.allProjects')], ...projects.map((p) => [p.id, p.name])], 'project'),
      h('div', { class: 'field actions' },
        h('button', { class: 'btn', type: 'button', id: 'newProj', onclick: async () => { const name = (globalThis.prompt ? prompt(t('lib.projectName')) : '') || ''; if (!name.trim()) return; await store.put('projects', { name: name.trim() }); await load(); } }, '＋ ' + t('lib.newProject')),
        f.project && h('button', { class: 'btn danger', type: 'button', onclick: async () => { if (confirm(t('lib.confirmDeleteProject'))) { await store.deleteProject(f.project); f.project = ''; await load(); toast(t('lib.deleted')); } } }, t('lib.deleteProject')),
        f.project && h('button', { class: 'btn', type: 'button', onclick: () => downloadProject() }, t('lib.downloadProject'))));
  }
  function downloadProject() {
    const its = items.filter((i) => i.projectId === f.project && i.kind !== 'thumbnail');
    const name = projects.find((p) => p.id === f.project)?.name;
    downloadText(its.map((i) => `[${t('kind.' + i.kind)}]\n${i.text}`).join('\n\n---\n\n'), slug(name) + '.txt');
  }
  function draw() {
    urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    list.replaceChildren();
    if (!items.length) { list.append(h('p', { class: 'empty' }, t('lib.empty'))); return; }
    const q = f.q.trim().toLowerCase();
    const res = items.filter((i) => (!f.kind || i.kind === f.kind) && (!f.lang || i.lang === f.lang) && (!f.project || i.projectId === f.project) && (!q || (i.text + ' ' + (i.topic || '')).toLowerCase().includes(q)));
    if (!res.length) { list.append(h('p', { class: 'empty' }, t('lib.noMatch'))); return; }
    for (const it of res) list.append(card(it));
  }
  function card(it) {
    const body = it.kind === 'thumbnail' && it.blob ? (() => { const u = URL.createObjectURL(it.blob); urls.push(u); return h('img', { class: 'thumb-prev', src: u, alt: it.text || t('kind.thumbnail'), loading: 'lazy' }); })() : h('div', { class: 'sec-text', dir: 'auto' }, it.text);
    const el = h('article', { class: 'card item', 'data-id': it.id }, h('div', { class: 'item-head' }, h('span', { class: 'badge' }, t('kind.' + it.kind)), h('span', { class: 'muted' }, [it.platform, it.lang, new Date(it.updated).toLocaleDateString(CM.lang)].filter(Boolean).join(' · '))), body);
    const actions = h('div', { class: 'btn-row' });
    if (it.kind === 'thumbnail') {
      actions.append(it.editorDoc && h('a', { class: 'btn small', href: `${CM.base}${CM.lang}/thumbnail-studio/?open=${encodeURIComponent(it.id)}` }, t('lib.openEditor')),
        h('button', { class: 'btn small', type: 'button', onclick: () => downloadBlob(it.blob, slug(it.text) + '.png') }, t('lib.download')));
    } else {
      actions.append(h('button', { class: 'btn small', type: 'button', onclick: () => copyText(it.text) }, t('cs.copy')),
        h('button', { class: 'btn small', type: 'button', onclick: () => edit(it, el, body) }, t('lib.edit')),
        h('button', { class: 'btn small', type: 'button', onclick: () => downloadText(it.text, slug(it.topic || it.kind) + '.txt') }, t('lib.download')));
    }
    actions.append(h('select', { 'aria-label': t('lib.moveTo'), onchange: async (e) => { await store.put('items', { ...it, projectId: e.target.value }); await load(); toast(t('lib.updated')); } }, h('option', { value: '' }, t('lib.noProject')), projects.map((p) => h('option', { value: p.id, selected: p.id === it.projectId }, p.name))),
      h('button', { class: 'btn small danger', type: 'button', onclick: async () => { if (confirm(t('lib.confirmDelete'))) { await store.del('items', it.id); await load(); toast(t('lib.deleted')); } } }, t('lib.delete')));
    el.append(actions); return el;
  }
  function edit(it, el, body) {
    const ta = h('textarea', { rows: 5, dir: 'auto' }); ta.value = it.text; body.replaceWith(ta);
    el.querySelector('.btn-row').replaceWith(h('div', { class: 'btn-row' },
      h('button', { class: 'btn small primary', type: 'button', onclick: async () => { try { await store.put('items', { ...it, text: ta.value }); await load(); toast(t('lib.updated')); } catch { toast(t('g.saveFail'), 'err'); } } }, t('lib.save')),
      h('button', { class: 'btn small', type: 'button', onclick: () => draw() }, t('lib.cancel'))));
  }
  root.append(bar, list); await load();
}
if (CM.page === 'library') start();
