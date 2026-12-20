import { CheckCircle2 } from "lucide-react";

export interface ToastNoticeProps {
  readonly message: string | null;
}

export function ToastNotice({ message }: ToastNoticeProps) {
  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        backgroundColor: "var(--tip-bg)",
        borderColor: "var(--tip-border)",
        color: "var(--tip-text)",
        boxShadow: "var(--shadow)",
      }}
      className="no-print fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-md border px-3 py-2 text-[12px] font-medium"
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--green)" }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
