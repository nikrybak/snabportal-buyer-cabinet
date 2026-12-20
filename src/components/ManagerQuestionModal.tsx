import { useEffect, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import type { ManagerInquiryInput } from "@/domain";

export interface ManagerQuestionModalProps {
  readonly isOpen: boolean;
  readonly itemId: number | null;
  readonly itemLabel: string | null;
  readonly onClose: () => void;
  readonly onSubmit: (input: ManagerInquiryInput) => void;
}

const QUICK_TEMPLATES: readonly string[] = [
  "Допустим качественный аналог другого производителя",
  "Готовы оплатить и забрать 9 позиций, 10-ю дошлём отдельно",
  "Подскажите ориентировочный срок подбора этой позиции",
];

export function ManagerQuestionModal({
  isOpen,
  itemId,
  itemLabel,
  onClose,
  onSubmit,
}: ManagerQuestionModalProps) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length === 0) {
      setError("Введите вопрос или комментарий для менеджера");
      return;
    }
    onSubmit({
      itemId,
      itemLabel,
      message: trimmed,
    });
    setMessage("");
    setError(null);
  };

  return (
    <div
      style={{ backgroundColor: "var(--backdrop)" }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manager-question-title"
      onClick={onClose}
    >
      <div
        style={{ boxShadow: "var(--shadow)" }}
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--surface)]"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface-head)] px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h2 id="manager-question-title" className="text-[13.5px] font-semibold text-[var(--text)]">
                {itemId !== null ? `Уточнение по позиции №${itemId}` : "Вопрос менеджеру"}
              </h2>
              {itemLabel && <p className="text-[11px] text-[var(--muted)]">{itemLabel}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="cursor-pointer rounded p-1 text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="vp-scroll flex-1 space-y-3 overflow-y-auto p-4">
          <div className="space-y-1.5">
            <span className="block text-[11px] font-medium text-[var(--muted)]">Быстрый выбор:</span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => {
                    setMessage(tpl);
                    if (error) setError(null);
                  }}
                  className="cursor-pointer rounded border border-[var(--border)] bg-[var(--surface-head)] px-2 py-1 text-left text-[11px] text-[var(--text-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[var(--text-soft)]">Ваш комментарий *</span>
            <textarea
              rows={3}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Напишите пожелание по аналогу, срокам или частичной отгрузке..."
              className="w-full resize-none rounded border border-[var(--border)] bg-[var(--surface-input)] p-2.5 text-[12px] text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </label>

          {error && (
            <p className="text-[11.5px] font-medium" style={{ color: "var(--amber)" }}>
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border)] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] cursor-pointer rounded border border-[var(--border)] bg-[var(--surface-head)] px-3 text-[12px] font-medium text-[var(--text-soft)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="h-[30px] cursor-pointer rounded border border-[var(--accent)] bg-[var(--accent)] px-3 text-[12px] font-medium text-white hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
            >
              Отправить менеджеру
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
