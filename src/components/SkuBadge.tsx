import { useCallback, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCopyToClipboard } from "@/hooks";

export interface SkuBadgeProps {
  readonly sku: string;
  readonly tooltipLabel?: string;
}

interface TooltipPos {
  readonly top: number;
  readonly left: number;
  readonly placeAbove: boolean;
}

export function SkuBadge({ sku, tooltipLabel = "Артикул поставщика" }: SkuBadgeProps) {
  const { copiedKey, copy } = useCopyToClipboard(1500);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<TooltipPos>({ top: 0, left: 0, placeAbove: true });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const tooltipId = useId();
  const isCopied = copiedKey === sku;

  const updatePosAndOpen = useCallback(() => {
    const el = btnRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const tooltipWidth = 230;
    const rawLeft = rect.left + rect.width / 2 - tooltipWidth / 2;
    const clampedLeft = Math.max(12, Math.min(rawLeft, window.innerWidth - tooltipWidth - 12));
    const placeAbove = rect.top > 56;
    const top = placeAbove ? rect.top - 6 : rect.bottom + 6;
    setPos({ top, left: clampedLeft, placeAbove });
    setOpen(true);
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label={`${tooltipLabel} ${sku} - нажмите, чтобы скопировать`}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={updatePosAndOpen}
        onMouseLeave={hide}
        onFocus={updatePosAndOpen}
        onBlur={hide}
        onClick={(event) => {
          event.stopPropagation();
          void copy(sku, sku);
          updatePosAndOpen();
        }}
        style={
          isCopied
            ? {
                backgroundColor: "var(--green-bg)",
                borderColor: "var(--green-border)",
                color: "var(--green)",
              }
            : undefined
        }
        className="inline-flex cursor-pointer items-center rounded border border-[var(--border)] bg-[var(--tag-bg)] px-1.5 py-0 font-mono text-[10.5px] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
      >
        <span>{sku}</span>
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
              width: "230px",
              transform: pos.placeAbove ? "translateY(-100%)" : undefined,
              zIndex: 100,
              backgroundColor: "var(--tip-bg)",
              border: "1px solid var(--tip-border)",
              color: "var(--tip-text)",
              boxShadow: "var(--shadow)",
            }}
            className="pointer-events-none rounded-md px-2.5 py-1.5 text-center text-[11px] leading-snug font-normal"
          >
            {isCopied ? `Скопировано: ${sku}` : `${tooltipLabel} - кликните, чтобы скопировать`}
          </div>,
          document.body,
        )}
    </>
  );
}
