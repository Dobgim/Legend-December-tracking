// Shipment data and admin login, served by the site's own Node.js API (/api).
import type { Shipment } from './types';

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function api<T>(path: string, init: RequestInit = {}, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`/api${path}`, {
      ...init,
      credentials: 'same-origin',
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
    });
    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
    return data;
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw new ApiError('Server request timed out. Check your connection and try again.', 0);
    if (err instanceof ApiError) throw err;
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

const enc = encodeURIComponent;

export interface CustomerUser {
  id: string;
  fullName: string;
  email: string;
}

export async function registerCustomer(fullName: string, email: string, password: string): Promise<CustomerUser> {
  return (
    await api<{ user: CustomerUser }>('/customer/signup', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    })
  ).user;
}

export async function loginCustomer(email: string, password: string): Promise<CustomerUser> {
  return (
    await api<{ user: CustomerUser }>('/customer/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  ).user;
}

export async function getCustomerSession(): Promise<CustomerUser | null> {
  const session = await api<{ authenticated: boolean; user: CustomerUser | null }>('/customer/session');
  return session.authenticated ? session.user : null;
}

export async function logoutCustomer(): Promise<void> {
  await api('/customer/logout', { method: 'POST', body: '{}' });
}

export async function getAllShipments(): Promise<Shipment[]> {
  return (await api<{ shipments: Shipment[] }>('/shipments')).shipments;
}

/** Public tracking lookup. Returns null when the tracking ID does not exist. */
export async function getShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  try {
    return (await api<{ shipment: Shipment }>(`/track/${enc(clean)}`)).shipment;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function getAdminShipment(id: string): Promise<Shipment | null> {
  const clean = id.trim();
  if (!clean) return null;
  try {
    return (await api<{ shipment: Shipment }>(`/shipments/${enc(clean)}`)).shipment;
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function saveShipment(shipment: Shipment): Promise<void> {
  await api(`/shipments/${enc(shipment.id)}`, { method: 'PUT', body: JSON.stringify(shipment) });
}

export async function deleteShipment(id: string): Promise<void> {
  await api(`/shipments/${enc(id)}`, { method: 'DELETE' });
}

export function generateTrackingId(): string {
  const year = new Date().getFullYear();
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let suffix = '';
  while (suffix.length < 7) {
    const random = crypto.getRandomValues(new Uint8Array(16));
    for (const byte of random) {
      if (byte < 252) suffix += alphabet[byte % alphabet.length];
      if (suffix.length === 7) break;
    }
  }
  return `PCL-${year}-${suffix}`;
}

/** Signs the admin in. Returns an error message, or null on success. */
export async function loginAdmin(user: string, pass: string): Promise<string | null> {
  try {
    await api('/auth/login', { method: 'POST', body: JSON.stringify({ username: user, password: pass }) });
    return null;
  } catch (err) {
    return (err as Error).message;
  }
}

export async function logoutAdmin() {
  await api('/auth/logout', { method: 'POST', body: '{}' });
}

export async function hasAdminSession(): Promise<boolean> {
  return (await api<{ authenticated: boolean }>('/auth/session')).authenticated;
}

/** Changes the admin password. Returns an error message, or null on success. */
export async function changeAdminPassword(currentPassword: string, newPassword: string): Promise<string | null> {
  try {
    await api('/auth/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) });
    return null;
  } catch (err) {
    return (err as Error).message;
  }
}
