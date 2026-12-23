"use client";

import { useSyncExternalStore } from "react";

const KEY_PREFIX = "doctor-tracker:section-query:";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify(): void {
  for (const listener of listeners) listener();
}

function toHref(path: string): string {
  const query = window.sessionStorage.getItem(`${KEY_PREFIX}${path}`);
  return query ? `${path}?${query}` : path;
}

/** Stores the latest filters of a section for this browser tab; an empty string forgets them. */
export function rememberSectionQuery(path: string, queryString: string): void {
  window.sessionStorage.setItem(`${KEY_PREFIX}${path}`, queryString);
  notify();
}

/** Forgets every section, so search text never carries into another session. */
export function clearSectionQueries(): void {
  for (const key of Object.keys(window.sessionStorage)) {
    if (key.startsWith(KEY_PREFIX)) window.sessionStorage.removeItem(key);
  }
  notify();
}

/** Returns a function that turns a section path into a link carrying its remembered filters. */
export function useSectionHref(): (path: string) => string {
  // Snapshot of all remembered queries, so links update whenever any of them changes.
  const snapshot = useSyncExternalStore(
    subscribe,
    () =>
      Object.keys(window.sessionStorage)
        .filter((key) => key.startsWith(KEY_PREFIX))
        .map((key) => `${key}=${window.sessionStorage.getItem(key)}`)
        .join("|"),
    () => ""
  );

  return (path) => (snapshot ? toHref(path) : path);
}
