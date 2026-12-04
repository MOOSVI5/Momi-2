import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type SupabaseInitStatus = 'initializing' | 'ready' | 'fallback' | 'error';

export interface SupabaseInitResult {
  client: SupabaseClient | null;
  status: SupabaseInitStatus;
  error: string | null;
}

const memoryStorage = new Map<string, string>();

/**
 * Safe storage wrapper that falls back to in-memory storage if localStorage is
 * unavailable or blocked (e.g. restricted WebViews, private mode, or sandboxed iframes).
 */
export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
      // Fallback to in-memory storage
    }
    return memoryStorage.has(key) ? memoryStorage.get(key)! : null;
  },
  setItem(key: string, value: string): void {
    memoryStorage.set(key, value);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
      // Ignore quota/security errors in restricted environments
    }
  },
  removeItem(key: string): void {
    memoryStorage.delete(key);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage errors
    }
  },
};

export function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = safeStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJsonStorage<T>(key: string, value: T): void {
  try {
    safeStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore serialization/storage errors
  }
}

function isPlaceholder(value: string): boolean {
  const upper = value.toUpperCase();
  return (
    !value ||
    upper.startsWith('MY_') ||
    upper.startsWith('YOUR_') ||
    upper.includes('PLACEHOLDER')
  );
}

function resolveSupabaseConfig(): { url: string; anonKey: string } | null {
  try {
    const env = import.meta.env ?? {};
    const rawUrl = typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL.trim() : '';
    const rawKey = typeof env.VITE_SUPABASE_ANON_KEY === 'string' ? env.VITE_SUPABASE_ANON_KEY.trim() : '';

    if (isPlaceholder(rawUrl) || isPlaceholder(rawKey)) {
      return null;
    }

    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }

    return { url: parsed.origin, anonKey: rawKey };
  } catch {
    return null;
  }
}

let cachedResult: SupabaseInitResult | null = null;

/**
 * Lazily and safely initializes the Supabase client so missing or invalid env vars
 * never throw during module evaluation or React initial render.
 */
export function initializeSupabase(): SupabaseInitResult {
  if (cachedResult && cachedResult.status !== 'initializing') {
    return cachedResult;
  }

  const config = resolveSupabaseConfig();
  if (!config) {
    cachedResult = {
      client: null,
      status: 'fallback',
      error: null,
    };
    return cachedResult;
  }

  try {
    const client = createClient(config.url, config.anonKey, {
      auth: {
        storage: safeStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
    cachedResult = {
      client,
      status: 'ready',
      error: null,
    };
    return cachedResult;
  } catch (err) {
    cachedResult = {
      client: null,
      status: 'error',
      error: err instanceof Error ? err.message : 'Failed to initialize Supabase client',
    };
    return cachedResult;
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  return initializeSupabase().client;
}
