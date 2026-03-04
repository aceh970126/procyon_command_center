const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || res.statusText);
  }
  return res.json();
}

export interface Clan {
  id: string;
  name: string;
}

export const api = {
  getClans: () => request<Clan[]>('/clans'),
  createClan: (name: string) =>
    request<Clan>('/clans', { method: 'POST', body: JSON.stringify({ name: name.trim() }) }),
  getClanNames: () => request<string[]>('/warriors/clans'),
  getWarriors: (params?: { clan?: string; sortBy?: string; sortOrder?: string }) => {
    const q = new URLSearchParams();
    if (params?.clan) q.set('clan', params.clan);
    if (params?.sortBy) q.set('sortBy', params.sortBy);
    if (params?.sortOrder) q.set('sortOrder', params.sortOrder);
    return request<Warrior[]>(`/warriors?${q}`);
  },
  getHoard: () => request<{ energy: number }>('/hoard'),
  recruit: (clan: string, name: string) =>
    request<Warrior>('/rituals/recruit', { method: 'POST', body: JSON.stringify({ clan, name }) }),
  promote: (warriorId: string) =>
    request<Warrior>(`/rituals/promote/${warriorId}`, { method: 'POST' }),
  encourage: (warriorId: string) =>
    request<Warrior>(`/rituals/encourage/${warriorId}`, { method: 'POST' }),
  combatTraining: (warriorId: string) =>
    request<Warrior>(`/rituals/combat-training/${warriorId}`, { method: 'POST' }),
};

export interface Warrior {
  id: string;
  name: string;
  clan: string;
  rank: string;
  state: string;
  strength: number;
  agility: number;
  morale: number;
  perks: string[];
}
