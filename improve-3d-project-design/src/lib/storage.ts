import type { State } from "./data";

/** Ключи те же, что и в исходном приложении — сохранённые расчёты не потеряются. */
export const KEY_STATE = "p3d_s2";
export const KEY_HIST = "p3d_h2";
export const KEY_THEME = "p3d_theme";
export const KEY_HELLO = "p3d_hello_off";

export interface HistItem {
  s: State;
  p: number;
  d: string;
}

export function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* хранилище недоступно — молча пропускаем */
  }
}
