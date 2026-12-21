// Every asynchronous auth operation belongs to the session that started it.
// The epoch also distinguishes logout/re-login with the same JWT.
let epoch = 0;

export function captureAdminSession() {
  return { epoch, token: localStorage.getItem('adminToken') };
}

export type AdminSession = ReturnType<typeof captureAdminSession>;

export function isCurrentAdminSession(session: AdminSession) {
  return session.epoch === epoch && session.token === localStorage.getItem('adminToken');
}

export function beginAdminLogin() {
  epoch++;
  return captureAdminSession();
}

export function setAdminToken(token: string | null) {
  epoch++;
  if (token) localStorage.setItem('adminToken', token);
  else localStorage.removeItem('adminToken');
}

export function replaceAdminToken(session: AdminSession, token: string) {
  if (!isCurrentAdminSession(session)) return false;
  setAdminToken(token);
  return true;
}

export function expireAdminSession(session: AdminSession) {
  if (!session.token || !isCurrentAdminSession(session)) return false;
  setAdminToken(null);
  window.dispatchEvent(new CustomEvent('auth:expired'));
  return true;
}
