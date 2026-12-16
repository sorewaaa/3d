import { useState } from "react";
import {
  Info,
  Lock,
  RotateCcw,
  Save,
  TriangleAlert,
  CircleCheck,
} from "lucide-react";
import { fmt, type Result } from "@/lib/calc";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

/* ── Кольцо «доля прибыли в цене» ── */
function MarginRing({ value, active }: { value: number; active: boolean }) {
  const pct = active ? Math.max(0, Math.min(100, value)) : 0;
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-[84px] flex-none" title="Доля прибыли в цене">
      <svg viewBox="0 0 76 76" className="size-full -rotate-90">
        <circle cx="38" cy="38" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="7" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
          style={{ transition: "stroke-dashoffset .5s cubic-bezier(.3,.8,.3,1)" }}
        />
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffb27a" />
            <stop offset="100%" stopColor="#f26a1b" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-lg leading-none font-extrabold text-white tabular-nums">
          {active ? Math.round(value) : 0}%
        </div>
        <div className="mt-0.5 text-[9px] font-semibold tracking-wider text-white/50 uppercase">
          маржа
        </div>
      </div>
    </div>
  );
}

function Status({ r, cur }: { r: Result; cur: string }) {
  let tone: "info" | "warn" | "ok" = "ok";
  let text = "";

  if (!r.has) {
    tone = "info";
    text = "Начните с веса модели и времени печати из слайсера.";
  } else if (r.profit <= 0) {
    tone = "warn";
    text = "С такой наценкой вы работаете без прибыли. Увеличьте наценку.";
  } else if (r.margin < 25) {
    tone = "warn";
    text =
      "Прибыль небольшая. С учётом ремонта принтера и случайного брака лучше заложить побольше.";
  } else {
    text = `С каждой штуки вы зарабатываете ${fmt(r.profit)} ${cur} (${Math.round(r.margin)}% от цены).`;
  }

  const styles = {
    info: "bg-white/[.07] text-white/80",
    warn: "bg-amber-400/15 text-amber-200",
    ok: "bg-emerald-400/15 text-emerald-200",
  }[tone];
  const Icon = tone === "ok" ? CircleCheck : tone === "warn" ? TriangleAlert : Info;

  return (
    <div className={`flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-[13px] leading-snug ${styles}`}>
      <Icon className="mt-px size-4 flex-none" />
      <span>{text}</span>
    </div>
  );
}

export function ResultPanel({
  r,
  cur,
  onSave,
  onReset,
}: {
  r: Result;
  cur: string;
  onSave: () => void;
  onReset: () => void;
}) {
  const price = useAnimatedNumber(r.price);
  const cost = useAnimatedNumber(r.cost);
  const profit = useAnimatedNumber(r.profit);
  const [hot, setHot] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      {/* ── Главная карточка с ценой ── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-[var(--hero-from)] to-[var(--hero-to)] p-5 text-white shadow-xl shadow-black/10 sm:p-6">
        <div aria-hidden className="layers-hero pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000,transparent_70%)]" />
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-bright/30 blur-3xl" />

        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[13px] font-medium text-white/60">Цена продажи 1 шт.</div>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[44px] leading-none font-extrabold tracking-tight tabular-nums sm:text-[52px]">
                  {fmt(price)}
                </span>
                <span className="text-2xl font-semibold text-white/55">{cur}</span>
              </div>
            </div>
            <MarginRing value={r.margin} active={r.has && r.price > 0} />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-white/[.07] px-3.5 py-3">
              <div className="text-xs text-white/55">Себестоимость</div>
              <div className="mt-0.5 text-lg font-bold tabular-nums">
                {fmt(cost)} {cur}
              </div>
            </div>
            <div className="rounded-2xl bg-white/[.07] px-3.5 py-3">
              <div className="text-xs text-white/55">Ваша прибыль</div>
              <div className="mt-0.5 text-lg font-bold text-[#ffb27a] tabular-nums">
                {fmt(profit)} {cur}
              </div>
            </div>
          </div>

          {r.q > 1 && (
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 rounded-2xl border border-dashed border-white/15 px-3.5 py-3">
              <div>
                <div className="text-xs text-white/55">Партия {r.q} шт.: затраты</div>
                <div className="mt-0.5 font-bold tabular-nums">
                  {fmt(r.cost * r.q)} {cur}
                </div>
              </div>
              <div>
                <div className="text-xs text-white/55">Партия: выручка</div>
                <div className="mt-0.5 font-bold tabular-nums">
                  {fmt(r.price * r.q)} {cur}
                </div>
              </div>
            </div>
          )}

          <div className="mt-4">
            <Status r={r} cur={cur} />
          </div>

          <div className="mt-4 flex gap-2.5">
            <button
              onClick={onSave}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-bright px-4 py-3 text-[15px] font-bold text-[#1a0d04] shadow-lg shadow-bright/25 transition hover:brightness-110 active:scale-[.98]"
            >
              <Save className="size-[18px]" /> Сохранить расчёт
            </button>
            <button
              onClick={onReset}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/15 px-4 py-3 text-[15px] font-semibold text-white/85 transition hover:bg-white/10 active:scale-[.98]"
            >
              <RotateCcw className="size-4" /> Сбросить
            </button>
          </div>
        </div>
      </div>

      {/* ── Разбивка себестоимости ── */}
      <div className="rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[15px] font-bold tracking-tight">Из чего складывается себестоимость</h3>
        </div>

        {/* сегментная шкала */}
        <div className="mt-4 flex h-3.5 gap-0.5 overflow-hidden rounded-full bg-field">
          {r.cost > 0 &&
            r.parts.map((p, i) =>
              p.value > 0 ? (
                <i
                  key={p.key}
                  className="block h-full transition-all duration-500 first:rounded-l-full last:rounded-r-full"
                  style={{
                    width: `${(p.value / r.cost) * 100}%`,
                    background: p.color,
                    opacity: hot === null || hot === i ? 1 : 0.25,
                  }}
                />
              ) : null,
            )}
        </div>

        <div className="mt-3.5">
          {r.cost > 0 ? (
            r.parts.map((p, i) =>
              p.value > 0 ? (
                <div
                  key={p.key}
                  onMouseEnter={() => setHot(i)}
                  onMouseLeave={() => setHot(null)}
                  className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-[7px] text-sm transition-colors hover:bg-field"
                >
                  <span className="size-2.5 flex-none rounded-[4px]" style={{ background: p.color }} />
                  <span className="min-w-0 flex-1 leading-tight text-ink/85">{p.label}</span>
                  <b className="font-semibold tabular-nums">
                    {fmt(p.value)} {cur}
                  </b>
                  <span className="w-10 text-right text-xs font-medium text-muted tabular-nums">
                    {Math.round((p.value / r.cost) * 100)}%
                  </span>
                </div>
              ) : null,
            )
          ) : (
            <p className="py-3 text-sm text-muted">
              Заполните данные слева — здесь появится разбивка по статьям затрат.
            </p>
          )}
        </div>

        <p className="mt-3 flex items-center gap-1.5 border-t border-line pt-3.5 text-xs text-muted">
          <Lock className="size-3.5 flex-none" />
          Данные хранятся только в этом браузере или приложении.
        </p>
      </div>
    </div>
  );
}
