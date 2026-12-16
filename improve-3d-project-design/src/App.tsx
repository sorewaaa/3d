import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleCheck, ChevronUp, Lightbulb, Sparkles, X } from "lucide-react";
import { PRINTERS, SECTIONS, defaults, type State } from "@/lib/data";
import { calc, fmt } from "@/lib/calc";
import {
  KEY_HELLO,
  KEY_HIST,
  KEY_STATE,
  KEY_THEME,
  load,
  save,
  type HistItem,
} from "@/lib/storage";
import { Header, type Theme } from "@/components/Header";
import { SectionCard } from "@/components/SectionCard";
import { ResultPanel } from "@/components/ResultPanel";
import { History } from "@/components/History";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

export default function App() {
  const [S, setS] = useState<State>(() => ({ ...defaults(), ...load<State>(KEY_STATE, {}) }));
  const [hist, setHist] = useState<HistItem[]>(() => load<HistItem[]>(KEY_HIST, []));
  const [helloOff, setHelloOff] = useState<boolean>(() => load<boolean>(KEY_HELLO, false));
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
  );
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const toastTimer = useRef<number>(0);

  const advanced = S.mode === "a";
  const cur = String(S.cur || "₽");
  const r = useMemo(() => calc(S), [S]);
  const barPrice = useAnimatedNumber(r.price);

  useEffect(() => save(KEY_STATE, S), [S]);

  const flash = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const change = useCallback((key: string, value: string) => {
    setS((prev) => {
      const next: State = { ...prev, [key]: value };
      if (key === "printer") {
        const p = PRINTERS.find((x) => x[0] === value);
        if (p && p[1]) {
          next.power = p[1];
          next.printerPrice = p[2];
        }
      }
      return next;
    });
  }, []);

  const setMode = (adv: boolean) => setS((p) => ({ ...p, mode: adv ? "a" : "s" }));

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      // сырая строка, без JSON — её читает скрипт в index.html до загрузки React
      localStorage.setItem(KEY_THEME, next);
    } catch {
      /* хранилище недоступно */
    }
  };

  const saveCalc = () => {
    const item: HistItem = {
      s: { ...S },
      p: r.price,
      d: new Date().toLocaleDateString("ru-RU"),
    };
    const next = [item, ...hist].slice(0, 50);
    setHist(next);
    save(KEY_HIST, next);
    flash("Расчёт сохранён");
  };

  const resetCalc = () => {
    setS((p) => ({ ...defaults(), mode: p.mode }));
    flash("Значения сброшены");
  };

  const openItem = (i: number) => {
    const it = hist[i];
    if (!it) return;
    setS({ ...defaults(), ...it.s });
    window.scrollTo({ top: 0, behavior: "smooth" });
    flash("Расчёт открыт");
  };

  const deleteItem = (i: number) => {
    const next = hist.filter((_, k) => k !== i);
    setHist(next);
    save(KEY_HIST, next);
  };

  const hideHello = () => {
    setHelloOff(true);
    save(KEY_HELLO, true);
  };

  const goResults = () =>
    document.getElementById("res")?.scrollIntoView({ behavior: "smooth", block: "start" });

  // в простом режиме скрываем разделы, где нет ни одного «простого» поля
  const visible = SECTIONS.filter((s) => advanced || s.fields.some((f) => f.simple));

  return (
    <div className="min-h-screen pb-28 min-[860px]:pb-14">
      <Header advanced={advanced} onMode={setMode} theme={theme} onTheme={toggleTheme} />

      <main className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="grid items-start gap-5 min-[860px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] min-[860px]:gap-6">
          {/* ── Форма ── */}
          <div className="space-y-4">
            {!helloOff && (
              <div className="anim-rise flex items-start gap-3 rounded-2xl border border-accent/20 bg-soft p-4 text-sm leading-relaxed">
                <Lightbulb className="mt-0.5 size-[18px] flex-none text-accent" />
                <p className="flex-1">
                  <b>Как пользоваться:</b> впишите вес и время печати из слайсера, цена посчитается
                  сразу. Значком{" "}
                  <span className="mx-0.5 inline-grid size-[18px] place-items-center rounded-full bg-accent align-middle text-[11px] font-bold text-on-accent">
                    ?
                  </span>{" "}
                  отмечены непонятные слова: наведите или нажмите на него, и появится объяснение.
                </p>
                <button
                  onClick={hideHello}
                  aria-label="Скрыть подсказку"
                  className="-m-1 grid size-7 flex-none cursor-pointer place-items-center rounded-lg text-muted transition hover:bg-accent/10 hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}

            {visible.map((s, i) => (
              <SectionCard
                key={s.id}
                section={s}
                step={i + 1}
                advanced={advanced}
                S={S}
                onChange={change}
              />
            ))}

            {!advanced && (
              <div className="flex items-start gap-3 rounded-2xl border border-dashed border-line p-4 text-[13px] leading-relaxed text-muted">
                <Sparkles className="mt-0.5 size-4 flex-none text-accent" />
                <p>
                  Амортизация принтера, работа, брак и упаковка пока посчитаны по средним значениям
                  для Bambu Lab A1. Чтобы настроить их под себя, включите{" "}
                  <button
                    onClick={() => setMode(true)}
                    className="cursor-pointer font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
                  >
                    «Подробный» режим
                  </button>
                  .
                </p>
              </div>
            )}
          </div>

          {/* ── Результаты ── */}
          <aside
            id="res"
            className="thin-scroll scroll-mt-4 min-[860px]:sticky min-[860px]:top-4 min-[860px]:max-h-[calc(100vh-2rem)] min-[860px]:overflow-y-auto min-[860px]:rounded-3xl"
          >
            <ResultPanel r={r} cur={cur} onSave={saveCalc} onReset={resetCalc} />
          </aside>
        </div>

        <div className="mt-6">
          <History items={hist} onOpen={openItem} onDelete={deleteItem} />
        </div>
      </main>

      {/* ── Нижняя панель на телефонах ── */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-card/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl min-[860px]:hidden">
        <div className="min-w-0">
          <div className="text-xs text-muted">Цена продажи 1 шт.</div>
          <div className="truncate text-2xl leading-tight font-extrabold text-accent tabular-nums">
            {fmt(barPrice)} {cur}
          </div>
        </div>
        <button
          onClick={goResults}
          className="flex cursor-pointer items-center gap-1.5 rounded-2xl bg-accent px-4 py-3 text-sm font-bold text-on-accent shadow-lg shadow-accent/25 transition active:scale-95"
        >
          Подробнее <ChevronUp className="size-4" />
        </button>
      </div>

      {/* ── Уведомление ── */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="anim-toast fixed bottom-24 left-1/2 z-50 flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-bg shadow-2xl min-[860px]:bottom-8"
        >
          <CircleCheck className="size-4 text-emerald-400" />
          {toast.text}
        </div>
      )}
    </div>
  );
}
