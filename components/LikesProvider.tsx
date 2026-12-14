"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "dm-liked-tracks";
const CHANGE_EVENT = "dm-likes-change";
const EMPTY: string[] = [];

let cache: string[] = EMPTY;

type LikesValue = {
  liked: string[];
  isLiked: (id: string) => boolean;
  toggle: (id: string) => void;
};

const LikesContext = createContext<LikesValue | null>(null);

function parse(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function read(): string[] {
  try {
    return parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): string[] {
  const next = read();
  if (next !== cache && (next.length !== cache.length || next.some((id, index) => id !== cache[index]))) {
    cache = next;
  }
  return cache;
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

function subscribe(callback: () => void) {
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function LikesProvider({ children }: { children: ReactNode }) {
  const liked = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: string) => {
    const current = getSnapshot();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
    cache = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable (private mode); likes stay in memory.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo<LikesValue>(
    () => ({ liked, isLiked: (id) => liked.includes(id), toggle }),
    [liked, toggle],
  );

  return <LikesContext.Provider value={value}>{children}</LikesContext.Provider>;
}

export function useLikes(): LikesValue {
  const context = useContext(LikesContext);
  if (!context) throw new Error("useLikes must be used inside LikesProvider");
  return context;
}
