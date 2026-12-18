/**
 * Safely read and parse JSON from browser LocalStorage.
 */
export function readStorage(key, fallback = []) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (error) {
    console.warn(`[CineScope] Failed to read storage key "${key}":`, error);
    return fallback;
  }
}

/**
 * Safely serialize and write JSON to browser LocalStorage.
 */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[CineScope] Failed to write storage key "${key}":`, error);
    return false;
  }
}
