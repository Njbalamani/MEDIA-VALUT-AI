const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

export function getToken() { return localStorage.getItem('mv_token') || ''; }
export function setToken(t: string) { localStorage.setItem('mv_token', t); }
export function clearToken() { localStorage.removeItem('mv_token'); localStorage.removeItem('mv_user'); }
export function setUser(u: any) { localStorage.setItem('mv_user', JSON.stringify(u)); }
export function getUser() { try { return JSON.parse(localStorage.getItem('mv_user')||'null'); } catch { return null; } }

async function req(path: string, opts: RequestInit = {}) {
  const headers: any = { ...(opts.headers || {}) };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(opts.body instanceof FormData) && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(data?.error || data?.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  login: (email: string, password: string) => req('/api/auth/login', { method:'POST', body: JSON.stringify({email,password}) }),
  register: (p: any) => req('/api/auth/register', { method:'POST', body: JSON.stringify(p) }),
  me: () => req('/api/auth/me'),
  dashboard: () => req('/api/dashboard'),
  assets: (q='') => req(`/api/assets${q?`?q=${encodeURIComponent(q)}`:''}`),
  asset: (id: number) => req(`/api/assets/${id}`),
  upload: (fd: FormData) => req('/api/assets', { method:'POST', body: fd }),
  addOwnership: (id:number, p:any) => req(`/api/assets/${id}/ownership`, { method:'POST', body: JSON.stringify(p) }),
  licenses: () => req('/api/licenses'),
  createLicense: (p:any) => req('/api/licenses', { method:'POST', body: JSON.stringify(p) }),
  licenseAction: (id:number, p:any) => req(`/api/licenses/${id}/action`, { method:'POST', body: JSON.stringify(p) }),
  royalties: () => req('/api/royalties'),
  createRoyalty: (p:any) => req('/api/royalties', { method:'POST', body: JSON.stringify(p) }),
  payRoyalty: (id:number) => req(`/api/royalties/${id}/pay`, { method:'POST' }),
  usage: () => req('/api/usage'),
  recordUsage: (p:any) => req('/api/usage', { method:'POST', body: JSON.stringify(p) }),
  audit: () => req('/api/audit'),
  aiHealth: () => req('/api/ai/health'),
  copyrights: () => req('/api/copyrights'),
  addCopyright: (p:any) => req('/api/copyrights', {method:'POST', body: JSON.stringify(p)}),
  incidents: () => req('/api/incidents'),
  resolveIncident: (id:number,p:any) => req(`/api/incidents/${id}/resolve`, {method:'POST', body: JSON.stringify(p)}),
  templates: () => req('/api/templates'),
  createTemplate: (p:any) => req('/api/templates', {method:'POST', body: JSON.stringify(p)}),
  notifications: () => req('/api/notifications'),
  readNotification: (id:number) => req(`/api/notifications/${id}/read`, {method:'POST'}),
  projects: () => req('/api/projects'),
  createProject: (p:any) => req('/api/projects', {method:'POST', body: JSON.stringify(p)}),
  verifyHash: (id:number, sha256:string) => req(`/api/assets/${id}/verify-hash`, {method:'POST', body: JSON.stringify({sha256})}),
  downloadUrl: (id:number) => `${BASE}/api/assets/${id}/download`,
  base: BASE,
};
