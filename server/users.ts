import { hashSecret, verifySecret, type SessionClaims } from './security';

/**
 * Akun petugas. Prototype: dibaca dari env COMPLAINT_USERS (JSON) atau akun demo di mode pengembangan.
 * Produksi: ganti dengan SSO/IdP instansi (mis. OIDC) dan MFA. Jangan pernah menaruh akun di frontend.
 *
 * Format COMPLAINT_USERS:
 * [{"id":"off-1","name":"Petugas A","role":"officer","password":"..."},
 *  {"id":"kom-1","name":"Komite Wilayah A","role":"committee","password":"...","projectIds":["proj-wilayah-a"]}]
 */
interface StaffUser {
  id: string;
  username: string;
  name: string;
  role: SessionClaims['role'];
  passwordHash: string;
  projectIds?: string[];
}

interface RawUser {
  id: string;
  username?: string;
  name: string;
  role: SessionClaims['role'];
  password: string;
  projectIds?: string[];
}

const DEMO_USERS: RawUser[] = [
  { id: 'officer-demo', username: 'petugas', name: 'Petugas Pengaduan (Demo)', role: 'officer', password: 'demo-petugas-2026' },
  { id: 'committee-demo', username: 'komite', name: 'Komite Manfaat Wilayah A (Demo)', role: 'committee', password: 'demo-komite-2026', projectIds: ['proj-wilayah-a'] },
  { id: 'regulator-demo', username: 'regulator', name: 'Regulator/Auditor (Demo)', role: 'regulator', password: 'demo-regulator-2026' },
];

function loadUsers(): StaffUser[] {
  let raw: RawUser[] = [];
  if (process.env.COMPLAINT_USERS) {
    try {
      raw = JSON.parse(process.env.COMPLAINT_USERS);
    } catch {
      console.error('[complaints] COMPLAINT_USERS bukan JSON yang valid.');
    }
  } else if (process.env.NODE_ENV !== 'production') {
    console.warn('[complaints] Memakai akun DEMO. Jangan dipakai di production.');
    raw = DEMO_USERS;
  }
  return raw.map((u) => ({
    id: u.id,
    username: (u.username || u.id).toLowerCase(),
    name: u.name,
    role: u.role,
    projectIds: u.projectIds,
    passwordHash: hashSecret(u.password),
  }));
}

const USERS = loadUsers();

export function authenticate(username: string, password: string): StaffUser | null {
  const u = USERS.find((x) => x.username === username.trim().toLowerCase());
  if (!u) {
    verifySecret(password, hashSecret('dummy')); // samakan waktu respons
    return null;
  }
  return verifySecret(password, u.passwordHash) ? u : null;
}

export function demoAccountsEnabled(): boolean {
  return !process.env.COMPLAINT_USERS && process.env.NODE_ENV !== 'production';
}
