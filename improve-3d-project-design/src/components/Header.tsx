import { Box, Moon, SlidersHorizontal, Sun, Zap } from "lucide-react";

export type Theme = "light" | "dark";

function ModeSwitch({
  advanced,
  onChange,
}: {
  advanced: boolean;
  onChange: (advanced: boolean) => void;
}) {
  const item = (active: boolean) =>
    `relative z-10 flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
      active ? "text-on-accent" : "text-muted hover:text-ink"
    }`;

  return (
    <div
      role="tablist"
      aria-label="Режим расчёта"
      className="relative flex w-full max-w-[300px] rounded-2xl border border-line bg-card p-1 shadow-card"
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-xl bg-accent shadow-md shadow-accent/30 transition-transform duration-300 ease-[cubic-bezier(0.3,0.9,0.3,1)]"
        style={{ transform: advanced ? "translateX(100%)" : "translateX(0)" }}
      />
      <button
        role="tab"
        aria-selected={!advanced}
        className={item(!advanced)}
        onClick={() => onChange(false)}
      >
        <Zap className="size-4" /> Простой
      </button>
      <button
        role="tab"
        aria-selected={advanced}
        className={item(advanced)}
        onClick={() => onChange(true)}
      >
        <SlidersHorizontal className="size-4" /> Подробный
      </button>
    </div>
  );
}

export function Header({
  advanced,
  onMode,
  theme,
  onTheme,
}: {
  advanced: boolean;
  onMode: (advanced: boolean) => void;
  theme: Theme;
  onTheme: () => void;
}) {
  return (
    <header className="relative overflow-hidden">
      {/* фон: «слои печати» + тёплое свечение */}
      <div aria-hidden className="layers pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_20%,transparent_95%)]"
      >
        <div className="absolute -top-44 -left-24 size-[420px] rounded-full bg-bright/20 blur-3xl" />
        <div className="absolute -top-52 right-0 size-[360px] rounded-full bg-bright/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-[1120px] px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 sm:px-6 sm:pt-9 sm:pb-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="relative grid size-12 flex-none place-items-center rounded-2xl bg-gradient-to-br from-bright to-accent text-white shadow-lg shadow-accent/30 sm:size-14">
              <Box className="size-6 sm:size-7" strokeWidth={1.9} />
              <span className="absolute inset-x-2 bottom-2 h-px bg-white/40" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[26px] leading-none font-extrabold tracking-tight sm:text-[34px]">
                Учёт 3D-печати
              </h1>
              <p className="mt-1.5 text-sm leading-snug text-muted sm:text-base">
                Сколько стоит напечатать модель и по какой цене её продавать
              </p>
            </div>
          </div>

          <button
            onClick={onTheme}
            aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
            title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
            className="grid size-11 flex-none cursor-pointer place-items-center rounded-2xl border border-line bg-card text-muted shadow-card transition hover:text-ink active:scale-95"
          >
            {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <ModeSwitch advanced={advanced} onChange={onMode} />
          <p className="text-[13px] text-muted">
            {advanced
              ? "Все параметры доступны для настройки"
              : "Только главное — остальное посчитаем по средним значениям"}
          </p>
        </div>
      </div>
    </header>
  );
}
