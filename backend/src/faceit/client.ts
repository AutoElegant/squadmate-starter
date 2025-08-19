import type { FaceitPlayer, FaceitStats, FaceitHistoryItem } from './types.js';

const BASE = process.env.FACEIT_API_BASE || 'https://open.faceit.com/data/v4';
const API_KEY = process.env.FACEIT_API_KEY || '';
const GAME_ID = process.env.FACEIT_GAME_ID || 'cs2';

if (!API_KEY) {
  console.warn('[Faceit] WARNING: FACEIT_API_KEY is not set. Endpoints will fail until configured.');
}

type CacheEntry<T> = { value: T; expires: number };
const cache = new Map<string, CacheEntry<any>>();

function cacheGet<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expires) {
    cache.delete(key);
    return null;
  }
  return hit.value as T;
}
function cacheSet<T>(key: string, value: T, ttlMs = 60_000) {
  cache.set(key, { value, expires: Date.now() + ttlMs });
}

async function api<T>(path: string, search?: Record<string, any>, ttlMs = 30_000): Promise<T> {
  const url = new URL(path, BASE);
  if (search) Object.entries(search).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  const key = url.toString();
  const cached = cacheGet<T>(key);
  if (cached) return cached;
  const res = await fetch(key, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Accept': 'application/json'
    }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`[Faceit ${res.status}] ${text}`);
  }
  const json = await res.json();
  cacheSet(key, json, ttlMs);
  return json as T;
}

// Look up by nickname
export async function getPlayerByNickname(nickname: string): Promise<FaceitPlayer> {
  return api<FaceitPlayer>('/players', { nickname }, 60_000);
}

// Player by id
export async function getPlayerById(playerId: string): Promise<FaceitPlayer> {
  return api<FaceitPlayer>(`/players/${playerId}`, undefined, 60_000);
}

// Stats (game-specific). For CS2 we use GAME_ID='cs2'
export async function getPlayerStats(playerId: string): Promise<FaceitStats> {
  return api<FaceitStats>(`/players/${playerId}/stats/${GAME_ID}`, undefined, 60_000);
}

// Match history (recent)
export async function getPlayerHistory(playerId: string, from: number | undefined, limit = 20): Promise<{ items: FaceitHistoryItem[] }> {
  return api<{ items: FaceitHistoryItem[] }>(`/players/${playerId}/history`, { game: GAME_ID, from, limit }, 20_000);
}

// Helper to extract Faceit "level" from player object when available.
// Some accounts expose level via games[GAME_ID].skill_level or via "faceit_elo".
export function inferLevel(player: FaceitPlayer): { level?: number; elo?: number } {
  const g = (player as any)?.games?.[GAME_ID] || (player as any)?.games?.['csgo'];
  const level = g?.skill_level ?? g?.skill_level_label;
  const elo = g?.faceit_elo;
  return { level: typeof level === 'number' ? level : undefined, elo: typeof elo === 'number' ? elo : undefined };
}
