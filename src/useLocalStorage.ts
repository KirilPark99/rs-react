import { useEffect, useState } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return initialValue;

      const parsed: unknown = JSON.parse(stored);
      return isValid(parsed) ? parsed : initialValue;
    } catch {
      return initialValue;
    }
  });
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    let failed = false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      failed = true;
    }

    let active = true;
    queueMicrotask(() => {
      if (active) setStorageError(failed);
    });
    return () => {
      active = false;
    };
  }, [key, value]);

  return [value, setValue, storageError] as const;
}
