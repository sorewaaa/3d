import { FolderOpen, History as HistoryIcon, Trash2 } from "lucide-react";
import { fmt } from "@/lib/calc";
import type { HistItem } from "@/lib/storage";

export function History({
  items,
  onOpen,
  onDelete,
}: {
  items: HistItem[];
  onOpen: (i: number) => void;
  onDelete: (i: number) => void;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid size-10 flex-none place-items-center rounded-2xl bg-soft text-accent">
          <HistoryIcon className="size-5" />
        </div>
        <h2 className="text-lg font-bold tracking-tight">Сохранённые расчёты</h2>
        {items.length > 0 && (
          <span className="rounded-full bg-field px-2.5 py-0.5 text-xs font-semibold text-muted tabular-nums">
            {items.length}
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center">
          <p className="text-sm font-medium">Пока пусто</p>
          <p className="mt-1 text-[13px] text-muted">
            Нажмите «Сохранить расчёт», чтобы вернуться к нему позже.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x, i) => (
            <li
              key={i}
              className="anim-rise group flex flex-col gap-3 rounded-2xl border border-line bg-field p-4 transition hover:border-accent/40"
            >
              <div className="min-w-0">
                <div className="truncate font-semibold">{x.s.name || "Без названия"}</div>
                <div className="mt-0.5 text-xs text-muted">{x.d}</div>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <div className="text-[11px] tracking-wide text-muted uppercase">Цена</div>
                  <div className="text-xl leading-none font-extrabold text-accent tabular-nums">
                    {fmt(x.p)} {String(x.s.cur || "₽")}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => onOpen(i)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2 text-[13px] font-semibold transition hover:border-accent hover:text-accent active:scale-95"
                  >
                    <FolderOpen className="size-3.5" /> Открыть
                  </button>
                  <button
                    onClick={() => onDelete(i)}
                    aria-label="Удалить"
                    className="grid size-9 cursor-pointer place-items-center rounded-xl border border-line bg-card text-muted transition hover:border-red-500/50 hover:text-red-500 active:scale-95"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
