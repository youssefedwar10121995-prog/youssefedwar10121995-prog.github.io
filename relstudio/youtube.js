// YouTube upload with the owner's own one-time Google grant (OAuth 2.0 + PKCE).
// Nothing leaves the device except the request to Google with his own token.
const SCOPE = 'https://www.googleapis.com/auth/youtube.upload';
const TOK = 'rs_yt_token_v1';
const CID = 'rs_yt_client_v1';

const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = new TextEncoder();

export function redirectUri() { return location.origin + location.pathname; }
export function clientId() { try { return localStorage.getItem(CID) || ''; } catch (e) { return ''; } }
export function setClientId(id) { try { localStorage.setItem(CID, id.trim()); } catch (e) {} }
export function tokens() { try { return JSON.parse(localStorage.getItem(TOK) || 'null'); } catch (e) { return null; } }
function saveTokens(t) { try { localStorage.setItem(TOK, JSON.stringify(t)); } catch (e) {} }
export function disconnect() { try { localStorage.removeItem(TOK); } catch (e) {} }

function oauthMsg(status) {
  if (status === 400) return 'جوجل رفض الربط. اتأكد إن الـ Client ID صح وإن الرابط المسموح مطابق.';
  if (status === 401 || status === 403) return 'جوجل رفض الصلاحية. اربط يوتيوب تاني من الزرار.';
  if (status >= 500) return 'جوجل مشغول دلوقتي. جرّب الربط تاني بعد شوية.';
  return 'الربط بيوتيوب فشل (' + status + '). جرّب تاني.';
}

function uploadMsg(status) {
  if (status === 401) return 'الجلسة انتهت. اربط يوتيوب تاني.';
  if (status === 403) return 'يوتيوب رفض الرفع. اتأكد إن القناة مسموح لها الرفع من التطبيق ده.';
  if (status === 400) return 'يوتيوب رفض الفيديو. جرّب تصدّر بصيغة MP4 من الإعدادات وارفع تاني.';
  if (status === 404) return 'مش لاقي الفيديو على يوتيوب. جرّب ترفعه تاني.';
  if (status >= 500) return 'يوتيوب مشغول دلوقتي. جرّب الرفع تاني بعد شوية.';
  return 'الرفع على يوتيوب فشل (' + status + '). جرّب تاني.';
}

export async function beginAuth() {
  const cid = clientId();
  if (!cid) throw new Error('محتاج الـ Client ID بتاعك الأول.');
  const verifier = b64u(crypto.getRandomValues(new Uint8Array(48)));
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(verifier));
  try { sessionStorage.setItem('rs_yt_verifier', verifier); } catch (e) {}
  const p = new URLSearchParams({
    client_id: cid, redirect_uri: redirectUri(), response_type: 'code', scope: SCOPE,
    code_challenge: b64u(new Uint8Array(digest)), code_challenge_method: 'S256',
    access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true',
  });
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p.toString();
}

export async function finishAuth(code) {
  let verifier = '';
  try { verifier = sessionStorage.getItem('rs_yt_verifier') || ''; } catch (e) {}
  const body = new URLSearchParams({
    client_id: clientId(), code, code_verifier: verifier,
    grant_type: 'authorization_code', redirect_uri: redirectUri(),
  });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  if (!r.ok) throw new Error(oauthMsg(r.status));
  const j = await r.json();
  saveTokens({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3500) * 1000 });
  return true;
}

async function accessToken() {
  const t = tokens();
  if (!t) throw new Error('يوتيوب مش مربوط.');
  if (t.exp && Date.now() < t.exp - 60000) return t.access;
  if (!t.refresh) throw new Error('الربط انتهى. اربط يوتيوب تاني.');
  const body = new URLSearchParams({ client_id: clientId(), refresh_token: t.refresh, grant_type: 'refresh_token' });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  if (!r.ok) throw new Error('تجديد الجلسة فشل. اربط يوتيوب تاني.');
  const j = await r.json();
  saveTokens({ ...t, access: j.access_token, exp: Date.now() + (j.expires_in || 3500) * 1000 });
  return j.access_token;
}

export async function uploadVideo({ blob, title, description, tags, privacy }) {
  const token = await accessToken();
  const meta = {
    snippet: { title: (title || 'فيديو').slice(0, 100), description: (description || '').slice(0, 4900), tags: (tags || []).slice(0, 15), categoryId: '22' },
    status: { privacyStatus: privacy || 'unlisted', selfDeclaredMadeForKids: false },
  };
  const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': blob.type || 'video/*' },
    body: JSON.stringify(meta),
  });
  if (!init.ok) throw new Error(uploadMsg(init.status));
  const location = init.headers.get('Location');
  if (!location) throw new Error('مفيش رابط رفع من يوتيوب.');
  const up = await fetch(location, { method: 'PUT', headers: { 'Content-Type': blob.type || 'video/*' }, body: blob });
  if (!up.ok) throw new Error(uploadMsg(up.status));
  const j = await up.json();
  return { id: j.id, url: j.id ? 'https://youtu.be/' + j.id : '' };
}
