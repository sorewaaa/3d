import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

/** Кружок «?» с пояснением. Работает по наведению, клику/тапу и с клавиатуры. */
export function InfoTip({ text }: { text: string }) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [align, setAlign] = useState<"left" | "right">("left");
  const open = hover || pinned;

  // не даём подсказке вылезать за правый край окна
  useLayoutEffect(() => {
    if (!open || !root.current) return;
    const r = root.current.getBoundingClientRect();
    setAlign(r.left + 270 > window.innerWidth - 12 ? "right" : "left");
  }, [open]);

  useEffect(() => {
    if (!pinned) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPinned(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPinned(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [pinned]);

  return (
    <span
      ref={root}
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      <button
        type="button"
        aria-label="Пояснение"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={() => setPinned((p) => !p)}
        className={`grid size-[18px] cursor-help place-items-center rounded-full text-[11px] leading-none font-bold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          open
            ? "bg-accent text-on-accent"
            : "bg-soft text-accent hover:bg-accent hover:text-on-accent"
        }`}
      >
        ?
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className={`anim-pop absolute top-full z-50 mt-2 w-64 max-w-[78vw] rounded-xl bg-ink px-3.5 py-2.5 text-[13px] leading-snug font-normal text-bg shadow-xl ${
            align === "left" ? "-left-2" : "-right-2"
          }`}
        >
          {text}
        </span>
      )}
    </span>
  );
}
