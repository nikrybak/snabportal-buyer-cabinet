import { useCallback, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";

export interface InfoTooltipProps {
  readonly text: string;
  readonly label?: string;
}

interface TooltipPos {
  readonly top: number;
  readonly left: number;
  readonly placeAbove: boolean;
}

export function InfoTooltip({ text, label = "Подсказка" }: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<TooltipPos>({ top: 0, left: 0, placeAbove: false });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const tooltipId = useId();

  const show = useCallback(() => {
    const el = triggerRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const tooltipWidth = 260;
    const rawLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
    const clampedLeft = Math.max(12, Math.min(rawLeft, window.innerWidth - tooltipWidth - 12));
    const placeAbove = rect.bottom + 96 > window.innerHeight;
    const top = placeAbove ? rect.top - 8 : rect.bottom + 8;

    setPos({ top, left: clampedLeft, placeAbove });
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => {
          event.stopPropagation();
          show();
        }}
        className="inline-flex h-4 w-4 shrink-0 cursor-help items-center justify-center rounded text-[var(--muted)] transition-colors hover:text-[var(--text)] focus-visible:outline-1 focus-visible:outline-[var(--accent)]"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id={tooltipId}
            role="tooltip"
            style={{
              position: "fixed",
              top: `${pos.top}px`,
              left: `${pos.left}px`,
              width: "260px",
              transform: pos.placeAbove ? "translateY(-100%)" : undefined,
              zIndex: 100,
              backgroundColor: "var(--tip-bg)",
              border: "1px solid var(--tip-border)",
              color: "var(--tip-text)",
              boxShadow: "var(--shadow)",
            }}
            className="pointer-events-none rounded-md px-2.5 py-2 text-[11.5px] leading-snug font-normal"
          >
            {text}
          </div>,
          document.body,
        )}
    </>
  );
}
