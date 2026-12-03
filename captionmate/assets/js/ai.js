import { CM, t, h, $, toast, initChrome } from './common.js';
import { PROVIDERS, getKey, setKey, deleteKey, keyMode, maskKey, getSelection, setSelection, keyStatus, setKeyStatus } from './keys.js';
import { checkKey } from './providers.js';
import { errText } from './errors.js';

const models = {}; // provider -> {text,image,edit}
const svcEls = {};
async function start() {
  await initChrome();
  const root = $('#app');
  const sc = getSelection();
  root.append(h('p', { class: 'notice info' }, t('ai.costNote')), h('p', { class: 'muted' }, t('ai.cors') + ' ' + t('ai.keyPrivacy')));
  const grid = h('div', { class: 'grid' }); root.append(grid);
  for (const p of PROVIDERS) grid.append(providerCard(p));
  root.append(h('h2', {}, t('ai.models')), serviceCard('text'), serviceCard('image'), serviceCard('edit'));

  function statusText(p) { const s = keyStatus()[p]; if (!getKey(p)) return ['none', t('ai.st.none')]; if (s === 'ok') return ['ok', t('ai.st.ok')]; if (s === 'bad') return ['bad', t('ai.st.bad')]; if (s === 'err') return ['err', t('ai.st.err')]; return ['unchecked', t('ai.st.unchecked')]; }
  function providerCard(p) {
    const st = h('span', { class: 'badge st' }); const msg = h('p', { class: 'muted', role: 'status' });
    const upd = () => { const [k, txt] = statusText(p); st.className = 'badge st ' + k; st.textContent = txt; };
    const inp = h('input', { id: 'key_' + p, type: 'password', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', placeholder: getKey(p) ? maskKey(getKey(p)) : t('ai.key.ph'), 'aria-label': `${t('ai.key')} ${t('ai.p.' + p)}` });
    const rem = h('input', { id: 'rem_' + p, type: 'checkbox', checked: keyMode(p) === 'device' });
    const warn = h('p', { class: 'notice warn', hidden: keyMode(p) !== 'device' }, t('ai.rememberWarn'));
    rem.addEventListener('change', () => { warn.hidden = !rem.checked; });
    const show = h('button', { class: 'btn small', type: 'button', onclick: () => { inp.type = inp.type === 'password' ? 'text' : 'password'; show.textContent = inp.type === 'password' ? t('ai.show') : t('ai.hide'); } }, t('ai.show'));
    const verify = h('button', { class: 'btn primary', type: 'button', id: 'verify_' + p, onclick: async () => {
      const v = inp.value.trim() || getKey(p);
      if (!v) { msg.textContent = t('ai.keyEmpty'); return; }
      if (inp.value.trim()) { try { setKey(p, v, rem.checked); } catch { toast(t('g.saveFail'), 'err'); return; } inp.value = ''; inp.placeholder = maskKey(v); }
      st.className = 'badge st'; st.textContent = t('ai.st.checking'); msg.textContent = '';
      try { models[p] = await checkKey(p, getKey(p)); setKeyStatus(p, 'ok'); msg.textContent = `${t('ai.st.ok')}: ${models[p].text.length} / ${models[p].image.length}`; toast(t('ai.keyKept').replace(/.*/, rem.checked ? t('ai.keyLocal') : t('ai.keyKept'))); }
      catch (e) { setKeyStatus(p, e.kind === 'auth' ? 'bad' : 'err'); msg.textContent = errText(e, t); }
      upd(); refreshServices();
    } }, inp.value || getKey(p) ? t('ai.verify') : t('ai.verify'));
    const del = h('button', { class: 'btn danger', type: 'button', id: 'del_' + p, onclick: () => { deleteKey(p); setKeyStatus(p, ''); delete models[p]; inp.value = ''; inp.placeholder = t('ai.key.ph'); rem.checked = false; warn.hidden = true; msg.textContent = t('ai.keyDeleted'); upd(); refreshServices(); } }, t('ai.delete'));
    upd();
    return h('article', { class: 'card', 'data-provider': p }, h('div', { class: 'item-head' }, h('h3', {}, t('ai.p.' + p)), st), h('div', { class: 'field' }, h('label', { for: 'key_' + p }, t('ai.key')), h('div', { class: 'row' }, inp, show)),
      h('label', { class: 'chk' }, rem, t('ai.remember')), warn, h('div', { class: 'btn-row' }, verify, del), msg);
  }

  function serviceCard(svc) {
    const provSel = h('select', { id: 'sp_' + svc, onchange: () => { fillModels(svc); } }, h('option', { value: '' }, t('ai.notSet')), PROVIDERS.map((p) => h('option', { value: p, selected: sc[svc]?.provider === p }, t('ai.p.' + p))));
    const modelSel = h('select', { id: 'sm_' + svc }); const manual = h('input', { id: 'mm_' + svc, type: 'text', placeholder: t('ai.model.manual'), value: sc[svc]?.model || '', autocomplete: 'off' });
    const cur = h('p', { class: 'muted', id: 'cur_' + svc });
    svcEls[svc] = { provSel, modelSel, manual, cur };
    const save = h('button', { class: 'btn', type: 'button', id: 'ss_' + svc, onclick: () => {
      const provider = provSel.value; const model = manual.value.trim() || modelSel.value;
      const s = getSelection(); if (!provider) delete s[svc]; else s[svc] = { provider, model }; setSelection(s); showCur(svc); toast(t('ai.selSaved'));
    } }, t('ai.saveSel'));
    modelSel.addEventListener('change', () => { manual.value = modelSel.value; });
    const el = h('article', { class: 'card' }, h('h3', {}, t('ai.svc.' + svc)), h('div', { class: 'field' }, h('label', { for: 'sp_' + svc }, t('ai.useProvider')), provSel),
      h('div', { class: 'field' }, h('label', { for: 'sm_' + svc }, svc === 'text' ? t('ai.textModel') : svc === 'image' ? t('ai.imageModel') : t('ai.editModel')), modelSel), h('div', { class: 'field' }, manual), save, cur);
    fillModels(svc, true); showCur(svc); return el;
  }
  function fillModels(svc, keepManual) {
    const { provSel, modelSel, manual } = svcEls[svc]; const list = models[provSel.value]?.[svc] || [];
    modelSel.replaceChildren(h('option', { value: '' }, list.length ? '—' : t('ai.model.none')), ...list.map((m) => h('option', { value: m, selected: m === manual.value }, m)));
    if (!keepManual) manual.value = '';
  }
  function showCur(svc) { const s = getSelection()[svc]; svcEls[svc].cur.textContent = s?.provider ? `${t('ai.current')}: ${t('ai.p.' + s.provider)} / ${s.model || '—'}` : `${t('ai.current')}: ${t('ai.notSet')}`; }
  function refreshServices() { for (const s of ['text', 'image', 'edit']) fillModels(s, true); }
  // re-list models for keys already present in this session
  for (const p of PROVIDERS) if (getKey(p) && keyStatus()[p] === 'ok') checkKey(p, getKey(p)).then((m) => { models[p] = m; refreshServices(); }).catch(() => {});
}
if (CM.page === 'ai') start();
