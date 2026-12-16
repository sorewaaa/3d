import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { PRINTERS, type FieldDef, type State } from "@/lib/data";
import { InfoTip } from "./InfoTip";

const base =
  "w-full rounded-xl border border-line bg-field px-3.5 py-3 text-[15px] font-medium text-ink outline-none transition placeholder:text-muted/60 hover:border-muted/40 focus:border-accent focus:bg-card focus:ring-4 focus:ring-accent/15";

function NumberInput({
  id,
  unit,
  value,
  onChange,
}: {
  id: string;
  unit: string;
  value: string | number;
  onChange: (v: string) => void;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => onChange(e.target.value)}
        className={`${base} tabular-nums`}
        style={{ paddingRight: 18 + unit.length * 7.5 }}
      />
      <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] font-medium text-muted">
        {unit}
      </span>
    </div>
  );
}

function Shell({
  htmlFor,
  label,
  tip,
  help,
  wide,
  children,
}: {
  htmlFor?: string;
  label: string;
  tip: string;
  help?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <div className="mb-1.5 flex items-center gap-1.5">
        <label htmlFor={htmlFor} className="text-sm font-semibold">
          {label}
        </label>
        <InfoTip text={tip} />
      </div>
      {children}
      {help && <p className="mt-1.5 text-xs leading-snug text-muted">{help}</p>}
    </div>
  );
}

export function Field({
  def,
  S,
  onChange,
}: {
  def: FieldDef;
  S: State;
  onChange: (key: string, value: string) => void;
}) {
  const { key, label, tip, help, kind, unit, wide } = def;

  if (kind === "time") {
    return (
      <Shell htmlFor="h" label={label} tip={tip} help={help} wide={wide}>
        <div className="flex gap-2">
          <NumberInput id="h" unit="ч" value={S.h} onChange={(v) => onChange("h", v)} />
          <NumberInput id="m" unit="мин" value={S.m} onChange={(v) => onChange("m", v)} />
        </div>
      </Shell>
    );
  }

  if (kind === "printer") {
    return (
      <Shell htmlFor={key} label={label} tip={tip} help={help} wide={wide}>
        <div className="relative">
          <select
            id={key}
            value={String(S[key])}
            onChange={(e) => onChange(key, e.target.value)}
            className={`${base} cursor-pointer appearance-none pr-10`}
          >
            {PRINTERS.map((p) => (
              <option key={p[0]}>{p[0]}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted" />
        </div>
      </Shell>
    );
  }

  if (kind === "text") {
    return (
      <Shell htmlFor={key} label={label} tip={tip} help={help} wide={wide}>
        <input
          id={key}
          type="text"
          value={String(S[key])}
          onChange={(e) => onChange(key, e.target.value)}
          className={base}
        />
      </Shell>
    );
  }

  return (
    <Shell htmlFor={key} label={label} tip={tip} help={help} wide={wide}>
      <NumberInput id={key} unit={unit} value={S[key]} onChange={(v) => onChange(key, v)} />
    </Shell>
  );
}
