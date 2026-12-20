import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface TruncatedTextProps {
  readonly text: string;
  readonly className?: string;
}

interface TooltipPos {
  readonly top: number;
  readonly left: number;
  readonly placeAbove: boolean;
}

export function TruncatedText({ text, className = "" }: TruncatedTextProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<TooltipPos>({ top: 0, left: 0, placeAbove: true });
  const textRef = useRef<HTMLSpanElement | null>(null);
  const tooltipId = useId();

  const isOverflowing = useCallback(() => {
    const el = textRef.current;
    if (!el) {
      return false;
    }
    return el.scrollWidth > el.clientWidth + 1;
  }, []);

  const openIfTruncated = useCallback(() => {
    const el = textRef.current;
    if (!el || !isOverflowing()) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const maxWidth = Math.min(360, window.innerWidth - 24);
    const rawLeft = rect.left + rect.width / 2 - maxWidth / 2;
    const clampedLeft = Math.max(12, Math.min(rawLeft, window.innerWidth - maxWidth - 12));
    const placeAbove = rect.top > 76;
    const top = placeAbove ? rect.top - 6 : rect.bottom + 6;
    setPos({ top, left: clampedLeft, placeAbove });
    setOpen(true);
  }, [isOverflowing]);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleOutsideClick = (event: MouseEvent) => {
      if (textRef.current && !textRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("click", handleOutsideClick);
    return () => {
      window.removeEventListener("click", handleOutsideClick);
    };
  }, [open]);

  return (
    <>
      <span
        ref={textRef}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={openIfTruncated}
        onMouseLeave={close}
        onClick={(event) => {
          if (!isOverflowing()) {
            return;
          }
          event.stopPropagation();
          if (open) {
            close();
          } else {
            openIfTruncated();
          }
        }}
        className={`block min-w-0 truncate ${className}`}
      >
        {text}
      </span>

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
              maxWidth: "min(360px, calc(100vw - 24px))",
              transform: pos.placeAbove ? "translateY(-100%)" : undefined,
              zIndex: 100,
              backgroundColor: "var(--tip-bg)",
              border: "1px solid var(--tip-border)",
              color: "var(--tip-text)",
              boxShadow: "var(--shadow)",
            }}
            className="pointer-events-none rounded-md px-2.5 py-2 text-[11.5px] leading-snug font-normal whitespace-normal"
          >
            {text}
          </div>,
          document.body,
        )}
    </>
  );
}
