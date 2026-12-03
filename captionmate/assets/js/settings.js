import { CM, t, h, $, toast, downloadText, initChrome } from './common.js';
import * as store from './storage.js';

async function start() {
  await initChrome();
  const root = $('#app');
  const usage = h('span', { class: 'muted' });
  store.usage().then((u) => { if (u?.usage != null) usage.textContent = `${t('set.storage')}: ${(u.usage / 1048576).toFixed(1)} MB`; });
  let deferred = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
  root.append(
    h('section', { class: 'card' }, h('h2', {}, t('ui.language')), h('div', { class: 'btn-row' }, CM.langs.map((l) => h('a', { class: 'btn small' + (l.code === CM.lang ? ' primary' : ''), href: `${CM.base}${l.code}/settings/`, hreflang: l.code, lang: l.code }, l.name)))),
    h('section', { class: 'card' }, h('h2', {}, t('set.data')), usage, h('p', { class: 'muted' }, t('set.exportNoKeys')),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', id: 'exportBtn', type: 'button', onclick: async () => { try { downloadText(JSON.stringify(await store.exportAll()), 'captionmate-backup.json'); } catch { toast(t('g.saveFail'), 'err'); } } }, t('set.export')),
        h('label', { class: 'btn' }, t('set.import'), h('input', { id: 'importInp', type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
          const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
          try { if (f.size > 50 * 1048576) throw new Error('big'); await store.importAll(JSON.parse(await f.text())); toast(t('set.imported')); } catch { toast(t('set.importBad'), 'err'); } } })),
        h('button', { class: 'btn', type: 'button', onclick: async () => { try { const ok = await navigator.storage.persist(); toast(ok ? '✓' : '—'); } catch { /* unsupported */ } } }, t('set.persist')),
        h('button', { class: 'btn danger', id: 'wipeBtn', type: 'button', onclick: async () => { if (confirm(t('set.wipeConfirm'))) { try { await store.wipeAll(); toast(t('set.wiped')); } catch { toast(t('g.saveFail'), 'err'); } } } }, t('set.wipe')))),
    h('section', { class: 'card' }, h('h2', {}, t('set.install')), h('p', { class: 'muted' }, t('set.installHint')), h('button', { id: 'installBtn', class: 'btn', hidden: true, type: 'button', onclick: () => deferred?.prompt() }, t('set.install'))));
}
if (CM.page === 'settings') start();
