// API key handling. Keys live in sessionStorage by default. They are written to localStorage only when
// the user explicitly ticks "remember on this device". They are never put in the DOM as text, logged,
// exported in backups, or sent anywhere except the chosen provider's API.
const SK = 'cm_key_';
const LK = 'cm_lkey_';
export const PROVIDERS = ['gemini', 'openai', 'openrouter'];

export function getKey(provider) {
  try { return sessionStorage.getItem(SK + provider) || localStorage.getItem(LK + provider) || ''; } catch { return ''; }
}
export function keyMode(provider) {
  try { if (sessionStorage.getItem(SK + provider)) return 'session'; if (localStorage.getItem(LK + provider)) return 'device'; } catch { /* blocked */ }
  return 'none';
}
export function setKey(provider, key, remember) {
  key = (key || '').trim();
  deleteKey(provider);
  if (!key) return;
  try { (remember ? localStorage : sessionStorage).setItem((remember ? LK : SK) + provider, key); } catch { throw new Error('storage-blocked'); }
}
export function deleteKey(provider) {
  try { sessionStorage.removeItem(SK + provider); localStorage.removeItem(LK + provider); } catch { /* blocked */ }
}
export const maskKey = (k) => (k ? (k.length > 8 ? k.slice(0, 3) + '…' + k.slice(-3) : '•••') : '');
/** Remove any occurrence of any stored key from a string (used before showing or logging errors). */
export function scrub(text) {
  let s = String(text ?? '');
  for (const p of PROVIDERS) { const k = getKey(p); if (k && k.length > 5) s = s.split(k).join('[key]'); }
  return s.replace(/(sk-[A-Za-z0-9_-]{8,}|AIza[0-9A-Za-z_-]{20,})/g, '[key]');
}

// Selection (non-secret): which provider/model is used for each service.
const SEL = 'cm_pref_sel';
export function getSelection() {
  try { return JSON.parse(localStorage.getItem(SEL) || '{}'); } catch { return {}; }
}
export function setSelection(sel) { try { localStorage.setItem(SEL, JSON.stringify(sel)); } catch { /* blocked */ } }
export function keyStatus() {
  try { return JSON.parse(sessionStorage.getItem('cm_keystatus') || '{}'); } catch { return {}; }
}
export function setKeyStatus(provider, status) {
  const s = keyStatus(); s[provider] = status; try { sessionStorage.setItem('cm_keystatus', JSON.stringify(s)); } catch { /* blocked */ }
}
