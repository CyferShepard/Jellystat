import { useCallback, useEffect, useState } from "react";

export function readPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writePref<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("ws-pref", { detail: key }));
}

/** useState persisted in localStorage, synced across components. */
export function usePref<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readPref(key, fallback));
  useEffect(() => {
    const h = (e: Event) => {
      if ((e as CustomEvent).detail === key) setValue(readPref(key, fallback));
    };
    window.addEventListener("ws-pref", h);
    return () => window.removeEventListener("ws-pref", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback((v: T) => writePref(key, v), [key]);
  return [value, set] as const;
}
