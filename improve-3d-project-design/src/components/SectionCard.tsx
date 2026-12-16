import type { SectionDef, State } from "@/lib/data";
import { Field } from "./Fields";

export function SectionCard({
  section,
  step,
  advanced,
  S,
  onChange,
}: {
  section: SectionDef;
  step: number;
  advanced: boolean;
  S: State;
  onChange: (key: string, value: string) => void;
}) {
  const Icon = section.icon;
  const fields = section.fields.filter((f) => advanced || f.simple);

  return (
    <section
      className="anim-rise rounded-3xl border border-line bg-card p-5 shadow-card sm:p-6"
      style={{ animationDelay: `${Math.min(step, 6) * 40}ms` }}
    >
      <div className="mb-5 flex items-start gap-3.5">
        <div className="grid size-11 flex-none place-items-center rounded-2xl bg-soft text-accent">
          <Icon className="size-5" strokeWidth={2} />
        </div>
        <div className="min-w-0 pt-0.5">
          <div className="text-[11px] font-bold tracking-[0.12em] text-accent uppercase">
            Шаг {step}
          </div>
          <h2 className="text-lg leading-tight font-bold tracking-tight">{section.title}</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-muted">{section.desc}</p>
        </div>
      </div>

      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
        {fields.map((f) => (
          <Field key={f.key} def={f} S={S} onChange={onChange} />
        ))}
      </div>
    </section>
  );
}
