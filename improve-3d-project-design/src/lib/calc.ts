import type { State } from "./data";

export interface Part {
  key: string;
  label: string;
  value: number;
  color: string;
}

export interface Result {
  q: number;
  cost: number;
  price: number;
  profit: number;
  margin: number;
  has: boolean;
  parts: Part[];
}

export const PART_COLORS: Record<string, string> = {
  mat: "#f97316",
  el: "#eab308",
  dep: "#8b5cf6",
  wr: "#14b8a6",
  risk: "#ef4444",
  lab: "#3b82f6",
  pk: "#94a3b8",
};

export function num(S: State, k: string): number {
  const v = parseFloat(String(S[k]));
  return isFinite(v) && v > 0 ? v : 0;
}

export function fmt(x: number): string {
  return x.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
}

/** Формулы полностью совпадают с исходной версией приложения. */
export function calc(S: State): Result {
  const q = Math.max(1, num(S, "qty"));
  const hrs = num(S, "h") + num(S, "m") / 60;

  const mat =
    (num(S, "weight") + num(S, "waste")) *
    (num(S, "spoolW") ? num(S, "spoolPrice") / num(S, "spoolW") : 0);
  const el = ((hrs * num(S, "power")) / 1000) * num(S, "tariff");
  const dep = num(S, "life") ? (hrs * num(S, "printerPrice")) / num(S, "life") : 0;
  const wr = hrs * num(S, "wear");
  const risk = ((mat + el + dep + wr) * num(S, "defect")) / 100;
  const lab = ((num(S, "prep") / q + num(S, "post")) / 60) * num(S, "rate");
  const pk = num(S, "pack");

  const cost = mat + el + dep + wr + risk + lab + pk;
  const fee = Math.min(num(S, "fee"), 95) / 100;
  const price = (cost * (1 + num(S, "markup") / 100)) / (1 - fee);
  const profit = price * (1 - fee) - cost;

  const mk = (key: string, label: string, value: number): Part => ({
    key,
    label,
    value,
    color: PART_COLORS[key],
  });

  return {
    q,
    cost,
    price,
    profit,
    margin: price ? (profit / price) * 100 : 0,
    has: num(S, "weight") > 0 && hrs > 0,
    parts: [
      mk("mat", "Пластик", mat),
      mk("el", "Электричество", el),
      mk("dep", "Износ принтера (амортизация)", dep),
      mk("wr", "Расходники", wr),
      mk("risk", "Запас на брак", risk),
      mk("lab", "Ваш труд", lab),
      mk("pk", "Упаковка", pk),
    ],
  };
}
