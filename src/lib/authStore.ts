import { normalizePhone, readJson, removeKey, writeJson } from './storage';

export type UserRole = 'customer' | 'admin';

export interface UserSession {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
}

interface StoredCustomer extends UserSession {
  passwordHash: string;
  createdAt: string;
}

interface StoredAdmin {
  username: string;
  passwordHash: string;
  createdAt: string;
}

export type AuthErrorCode =
  | 'missing_fields'
  | 'phone_exists'
  | 'invalid_credentials'
  | 'admin_exists'
  | 'admin_not_setup'
  | 'weak_password'
  | 'password_mismatch';

export interface AuthResult {
  ok: boolean;
  user?: UserSession;
  error?: AuthErrorCode;
}

const USERS_KEY = 'tan_nhi_users';
const ADMIN_KEY = 'tan_nhi_admin_account';
const SESSION_KEY = 'tan_nhi_session';

function hashPassword(plain: string): string {
  const salted = `tan_nhi_dn_v1::${plain}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function readCustomers(): StoredCustomer[] {
  return readJson<StoredCustomer[]>(USERS_KEY, []);
}

function readAdmin(): StoredAdmin | null {
  return readJson<StoredAdmin | null>(ADMIN_KEY, null);
}

export function hasAdminAccount(): boolean {
  return readAdmin() !== null;
}

export function getCurrentSession(): UserSession | null {
  return readJson<UserSession | null>(SESSION_KEY, null);
}

export function logoutSession(): void {
  removeKey(SESSION_KEY);
}

export function registerCustomer(params: {
  name: string;
  phone: string;
  password: string;
}): AuthResult {
  const name = params.name.trim();
  const phone = normalizePhone(params.phone);
  const password = params.password.trim();

  if (!name || !phone || !password) {
    return { ok: false, error: 'missing_fields' };
  }

  const customers = readCustomers();
  if (customers.some((c) => normalizePhone(c.phone) === phone)) {
    return { ok: false, error: 'phone_exists' };
  }

  const newCustomer: StoredCustomer = {
    id: `CUS-${Date.now()}`,
    name,
    phone,
    passwordHash: hashPassword(password),
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  writeJson(USERS_KEY, [newCustomer, ...customers]);
  const session: UserSession = {
    id: newCustomer.id,
    name: newCustomer.name,
    phone: newCustomer.phone,
    role: 'customer',
  };
  writeJson(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function loginCustomer(params: { phone: string; password: string }): AuthResult {
  const phone = normalizePhone(params.phone);
  const password = params.password.trim();

  if (!phone || !password) {
    return { ok: false, error: 'missing_fields' };
  }

  const targetHash = hashPassword(password);
  const match = readCustomers().find(
    (c) => normalizePhone(c.phone) === phone && c.passwordHash === targetHash,
  );
  if (!match) {
    return { ok: false, error: 'invalid_credentials' };
  }

  const session: UserSession = {
    id: match.id,
    name: match.name,
    phone: match.phone,
    role: 'customer',
  };
  writeJson(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function setupAdminAccount(params: {
  username: string;
  password: string;
  confirmPassword: string;
}): AuthResult {
  if (hasAdminAccount()) {
    return { ok: false, error: 'admin_exists' };
  }

  const username = normalizePhone(params.username).toLowerCase();
  const password = params.password.trim();
  const confirmPassword = params.confirmPassword.trim();

  if (!username || !password || !confirmPassword) {
    return { ok: false, error: 'missing_fields' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'weak_password' };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: 'password_mismatch' };
  }

  writeJson<StoredAdmin>(ADMIN_KEY, {
    username,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  });

  const session: UserSession = {
    id: 'ADMIN-TAN-NHI',
    name: 'Admin Giặt Sấy Tấn Nhi',
    phone: username,
    role: 'admin',
  };
  writeJson(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function loginAdmin(params: { username: string; password: string }): AuthResult {
  const stored = readAdmin();
  if (!stored) {
    return { ok: false, error: 'admin_not_setup' };
  }

  const username = normalizePhone(params.username).toLowerCase();
  const password = params.password.trim();

  if (!username || !password) {
    return { ok: false, error: 'missing_fields' };
  }

  if (username !== stored.username || hashPassword(password) !== stored.passwordHash) {
    return { ok: false, error: 'invalid_credentials' };
  }

  const session: UserSession = {
    id: 'ADMIN-TAN-NHI',
    name: 'Admin Giặt Sấy Tấn Nhi',
    phone: stored.username,
    role: 'admin',
  };
  writeJson(SESSION_KEY, session);
  return { ok: true, user: session };
}

export function changeAdminPassword(params: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): AuthResult {
  const stored = readAdmin();
  if (!stored) {
    return { ok: false, error: 'admin_not_setup' };
  }

  const currentPassword = params.currentPassword.trim();
  const newPassword = params.newPassword.trim();
  const confirmPassword = params.confirmPassword.trim();

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { ok: false, error: 'missing_fields' };
  }
  if (hashPassword(currentPassword) !== stored.passwordHash) {
    return { ok: false, error: 'invalid_credentials' };
  }
  if (newPassword.length < 6) {
    return { ok: false, error: 'weak_password' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'password_mismatch' };
  }

  writeJson<StoredAdmin>(ADMIN_KEY, {
    ...stored,
    passwordHash: hashPassword(newPassword),
  });
  return { ok: true };
}
