import { CM, t, h, $, toast, copyText, initChrome } from './common.js';
import * as store from './storage.js';
import { THUMB_TEMPLATES } from './thumbtemplates.js';

const T = (cat, en, ar) => ({ cat, en, ar });
export const TEXT_TEMPLATES = [
  T('yt_title', '{topic}: a complete guide for {audience}', '{الموضوع}: دليل كامل لـ {الجمهور}'),
  T('yt_title', 'I tried {topic} for 30 days. Here is what happened', 'جربت {الموضوع} لمدة 30 يومًا. هذا ما حدث'),
  T('yt_title', '{number} mistakes to avoid with {topic}', '{رقم} أخطاء يجب تجنبها في {الموضوع}'),
  T('video_desc', 'In this video: {topic}.\n\n00:00 Intro\n00:30 {section 1}\n03:00 {section 2}\n\nSubscribe for more: {channel link}', 'في هذا الفيديو: {الموضوع}.\n\n00:00 المقدمة\n00:30 {القسم الأول}\n03:00 {القسم الثاني}\n\nاشترك لمزيد من المحتوى: {رابط القناة}'),
  T('video_desc', '{topic} explained simply.\nLinks mentioned: {links}\nFollow me: {social links}', 'شرح مبسط لـ {الموضوع}.\nالروابط المذكورة: {الروابط}\nتابعني: {حساباتك}'),
  T('fb_post', 'Quick question for {audience}: what is your biggest challenge with {topic}? Tell us below.', 'سؤال سريع لـ {الجمهور}: ما أكبر تحدٍّ يواجهك في {الموضوع}؟ اكتب لنا في التعليقات.'),
  T('fb_post', 'New on the page: {topic}. Read it here: {link}', 'جديد على الصفحة: {الموضوع}. اقرأه هنا: {الرابط}'),
  T('reels', '{topic} in 30 seconds', '{الموضوع} في 30 ثانية'),
  T('reels', 'Stop doing this with {topic}', 'توقف عن فعل هذا في {الموضوع}'),
  T('reels', 'Day {number} of {topic}: {result so far}', 'اليوم {رقم} من {الموضوع}: {النتيجة حتى الآن}'),
  T('edu', 'Lesson {number}: {topic}\nGoal: {goal}\nSteps: 1) {step 1} 2) {step 2} 3) {step 3}\nTry it and share your result.', 'الدرس {رقم}: {الموضوع}\nالهدف: {الهدف}\nالخطوات: 1) {الخطوة 1} 2) {الخطوة 2} 3) {الخطوة 3}\nجرّبه وشاركنا نتيجتك.'),
  T('edu', 'What is {topic}? A simple answer in three sentences: {sentence 1} {sentence 2} {sentence 3}', 'ما هو {الموضوع}؟ إجابة بسيطة في ثلاث جمل: {الجملة 1} {الجملة 2} {الجملة 3}'),
  T('product', '{product name}: {main benefit} for {audience}. Available now: {link}', '{اسم المنتج}: {الفائدة الرئيسية} لـ {الجمهور}. متوفر الآن: {الرابط}'),
  T('product', 'Why {product name}? 1) {feature 1} 2) {feature 2} 3) {feature 3}. Details: {link}', 'لماذا {اسم المنتج}؟ 1) {ميزة 1} 2) {ميزة 2} 3) {ميزة 3}. التفاصيل: {الرابط}'),
];
const CATS = ['yt_title', 'video_desc', 'fb_post', 'reels', 'edu', 'product', 'thumb', 'mine'];
const txt = (tp) => (CM.lang === 'ar' ? tp.ar : tp.en);

async function start() {
  await initChrome();
  const root = $('#app'); let cat = 'all', mine = [];
  try { mine = await store.all('templates'); } catch { /* storage unavailable */ }
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const list = h('div', { class: 'grid' });
  const draw = () => {
    tabs.replaceChildren(...['all', ...CATS].map((c) => h('button', { class: 'tab' + (c === cat ? ' on' : ''), role: 'tab', type: 'button', 'aria-selected': c === cat, onclick: () => { cat = c; draw(); } }, c === 'all' ? t('tp.all') : t('tp.cat.' + c))));
    list.replaceChildren();
    const show = (c) => cat === 'all' || cat === c;
    TEXT_TEMPLATES.filter((x) => show(x.cat)).forEach((tp) => list.append(card(txt(tp), t('tp.cat.' + tp.cat))));
    if (show('mine')) mine.forEach((m) => list.append(card(m.text, m.name || t('tp.cat.mine'), m)));
    if (show('thumb')) THUMB_TEMPLATES.forEach((tp) => list.append(h('article', { class: 'card tpl' }, h('h3', {}, tp.name[CM.lang] || tp.name.en), h('p', { class: 'muted' }, t('tp.cat.thumb')), h('a', { class: 'btn small primary', href: `${CM.base}${CM.lang}/thumbnail-studio/?tpl=${tp.id}` }, t('tp.openEditor')))));
  };
  function card(text, label, rec) {
    const ta = h('textarea', { rows: 4, dir: 'auto', 'aria-label': label }); ta.value = text;
    return h('article', { class: 'card tpl' }, h('h3', {}, rec ? rec.name : label), ta,
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn small primary', type: 'button', onclick: () => copyText(ta.value) }, t('tp.copy')),
        h('button', { class: 'btn small', type: 'button', onclick: async () => { try { const name = rec?.name || prompt0(label); const r = await store.put('templates', { id: rec?.id, name, text: ta.value }); mine = await store.all('templates'); toast(t('tp.saved')); draw(); } catch { toast(t('g.saveFail'), 'err'); } } }, t('tp.saveMine')),
        rec && h('button', { class: 'btn small danger', type: 'button', onclick: async () => { await store.del('templates', rec.id); mine = await store.all('templates'); draw(); } }, t('tp.delete'))));
  }
  const prompt0 = (label) => label + ' *';
  root.append(h('p', { class: 'muted' }, t('tp.intro')), CM.lang !== 'ar' && CM.lang !== 'en' ? h('p', { class: 'notice info' }, t('tp.otherLang')) : null, tabs, list,
    h('div', { class: 'btn-row' }, h('button', { class: 'btn', type: 'button', onclick: async () => { try { await store.put('templates', { name: t('tp.add'), text: '{topic}' }); mine = await store.all('templates'); cat = 'mine'; draw(); } catch { toast(t('g.saveFail'), 'err'); } } }, '＋ ' + t('tp.add'))));
  draw();
}
if (CM.page === 'templates') start();
