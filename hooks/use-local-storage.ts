"use client";

import { useCallback, useMemo, useSyncExternalStore, type Dispatch, type SetStateAction } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const isLoaded = useSyncExternalStore(
    subscribeToLocalStorage,
    () => true,
    () => false,
  );
  const storedValue = useSyncExternalStore(
    subscribeToLocalStorage,
    () => window.localStorage.getItem(key),
    () => null,
  );

  const value = useMemo(() => {
    if (!isLoaded || !storedValue) return initialValue;
    try {
      return JSON.parse(storedValue) as T;
    } catch {
      return initialValue;
    }
  }, [initialValue, isLoaded, storedValue]);

  const setValue = useCallback<Dispatch<SetStateAction<T>>>(
    (nextValue) => {
      try {
        const currentValue = readStoredValue(key, initialValue);
        const valueToStore =
          typeof nextValue === "function"
            ? (nextValue as (current: T) => T)(currentValue)
            : nextValue;
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        window.dispatchEvent(new Event("local-storage-change"));
      } catch {
        // Ignore storage quota and private-mode write failures.
      }
    },
    [initialValue, key],
  );

  return [value, setValue, isLoaded] as const;
}

function subscribeToLocalStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("local-storage-change", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("local-storage-change", onStoreChange);
  };
}

function readStoredValue<T>(key: string, fallback: T) {
  const storedValue = window.localStorage.getItem(key);
  if (!storedValue) return fallback;

  try {
    return JSON.parse(storedValue) as T;
  } catch {
    return fallback;
  }
}
