import type { CSSProperties, ReactNode } from "react";
import type { SemanticTone } from "@/domain";

const TONE_STYLES: Record<SemanticTone, CSSProperties> = {
  slate: {
    backgroundColor: "var(--tag-bg)",
    color: "var(--text-soft)",
    borderColor: "var(--border)",
  },
  blue: {
    backgroundColor: "var(--accent-soft)",
    color: "var(--accent)",
    borderColor: "var(--accent-border)",
  },
  amber: {
    backgroundColor: "var(--amber-bg)",
    color: "var(--amber)",
    borderColor: "var(--amber-border)",
  },
  emerald: {
    backgroundColor: "var(--green-bg)",
    color: "var(--green)",
    borderColor: "var(--green-border)",
  },
  indigo: {
    backgroundColor: "var(--accent-soft)",
    color: "var(--accent)",
    borderColor: "var(--accent-border)",
  },
};

export interface StatusBadgeProps {
  readonly tone: SemanticTone;
  readonly children: ReactNode;
  readonly size?: "sm" | "md";
}

export function StatusBadge({ tone, children, size = "sm" }: StatusBadgeProps) {
  const sizeClass = size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-xs";

  return (
    <span
      style={TONE_STYLES[tone]}
      className={`inline-flex items-center gap-1 rounded border font-semibold whitespace-nowrap ${sizeClass}`}
    >
      {children}
    </span>
  );
}
