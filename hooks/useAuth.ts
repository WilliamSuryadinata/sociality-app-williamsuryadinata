'use client';

import { useSyncExternalStore } from 'react';

/**
 * Simple pub/sub so components can be notified the instant
 * localStorage('token' / 'userName' / 'userAvatar') changes in THIS tab.
 * (The native 'storage' event only fires in OTHER tabs.)
 */
const listeners = new Set<() => void>();

export function notifyAuthChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener('storage', callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot(): string {
  const token = localStorage.getItem('token');
  const userName = localStorage.getItem('userName');
  const avatarUrl = localStorage.getItem('userAvatar');
  // Stable string so useSyncExternalStore can cheaply compare snapshots
  return `${token ?? ''}|${userName ?? ''}|${avatarUrl ?? ''}`;
}

function getServerSnapshot(): string {
  return '||';
}

export function useAuth() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [token, userName, avatarUrl] = snapshot.split('|');

  return {
    isLoggedIn: Boolean(token),
    userName: userName ?? '',
    avatarUrl: avatarUrl || '',
  };
}
