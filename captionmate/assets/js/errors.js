import { scrub } from './keys.js';
export function errText(e, t) {
  if (e && e.kind) {
    switch (e.kind) {
      case 'auth': return t('ai.err.401');
      case 'quota': return t('ai.err.429');
      case 'offline': return t('ai.err.offline');
      case 'network': return t('ai.err.network');
      case 'parse': return t('ai.err.parse');
      case 'noimage': return t('ai.err.noImage');
      case 'nokey': return t('cs.noKey');
      case 'http': return t('ai.err.generic', { s: e.status || '?' }) + (e.detail ? ' ' + scrub(e.detail) : '');
    }
  }
  return t('g.error', { e: scrub(e?.message || String(e)) });
}
