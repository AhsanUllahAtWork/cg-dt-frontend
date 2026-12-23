"use client";

import { useSyncExternalStore } from "react";

const HIGHLIGHT_MS = 2500;

let recentId: string | null = null;
let timer: number | undefined;
const listeners = new Set<() => void>();

function publish(id: string | null): void {
  recentId = id;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Flags a newly created record so lists can point it out briefly. */
export function markRecentItem(id: string): void {
  window.clearTimeout(timer);
  publish(id);
  timer = window.setTimeout(() => publish(null), HIGHLIGHT_MS);
}

export function useRecentItemId(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => recentId,
    () => null
  );
}
