'use client';

import { createContext, useContext, useEffect, useCallback, useSyncExternalStore } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'color-scheme';
const THEME_CHANGE_EVENT = 'dm-color-scheme-change';

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeSystemTheme(callback) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function readStoredOverride() {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function subscribeOverride(callback) {
  if (typeof window === 'undefined') return () => {};
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener('storage', handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function syncColorSchemeMeta(override) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', override ?? 'light dark');
  }
}

const emptySubscribe = () => () => {};

export function ThemeProvider({ children }) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const systemTheme = useSyncExternalStore(subscribeSystemTheme, getSystemTheme, () => 'dark');
  const override = useSyncExternalStore(subscribeOverride, readStoredOverride, () => null);

  useEffect(() => {
    syncColorSchemeMeta(override);
  }, [override]);

  const theme = override ?? systemTheme;

  const setTheme = useCallback((nextTheme) => {
    const currentSystem = getSystemTheme();
    if (nextTheme !== 'light' && nextTheme !== 'dark') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
      syncColorSchemeMeta(null);
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
      return;
    }

    if (nextTheme === currentSystem) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
      syncColorSchemeMeta(null);
    } else {
      try {
        window.localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage restrictions
      }
      syncColorSchemeMeta(nextTheme);
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemTheme();
    const currentOverride = readStoredOverride();
    const currentRendered = currentOverride ?? currentSystem;
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    setTheme(target);
  }, [setTheme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        systemTheme,
        override,
        isDark: theme === 'dark',
        mounted,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
