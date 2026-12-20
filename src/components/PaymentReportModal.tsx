import { useEffect, useState } from "react";
import { CreditCard, Paperclip, X } from "lucide-react";
import { formatKopecks, type PaymentReportInput } from "@/domain";
import { InfoTooltip } from "./InfoTooltip";

export interface PaymentReportModalProps {
  readonly isOpen: boolean;
  readonly invoiceNumber: string;
  readonly amountKopecks: number;
  readonly onClose: () => void;
  readonly onSubmit: (input: PaymentReportInput) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function PaymentReportModal({
  isOpen,
  invoiceNumber,
  amountKopecks,
  onClose,
  onSubmit,
}: PaymentReportModalProps) {
  const [paymentOrderNumber, setPaymentOrderNumber] = useState("");
  const [paymentDate, setPaymentDate] = useState(getTodayIso);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [comment, setComment] = useState("");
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
    const trimmed = paymentOrderNumber.trim();
    if (trimmed.length === 0) {
      setError("Укажите номер платёжного поручения");
      return;
    }

    onSubmit({
      paymentOrderNumber: trimmed,
      paymentDate,
      attachmentName,
      comment: comment.trim(),
    });
    setPaymentOrderNumber("");
    setAttachmentName(null);
    setComment("");
    setError(null);
  };

  return (
    <div
      style={{ backgroundColor: "var(--backdrop)" }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-report-title"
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
            <CreditCard className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <div className="flex items-center gap-1.5">
                <h2 id="payment-report-title" className="text-[13.5px] font-semibold text-[var(--text)]">
                  Сообщить об оплате
                </h2>
                <InfoTooltip
                  label="Зачем сообщать об оплате"
                  text='Статус перейдёт в "Проверяем оплату", а менеджер заранее зарезервирует товар'
                />
              </div>
              <p className="text-[11px] text-[var(--muted)]">
                Счёт №{invoiceNumber} - {formatKopecks(amountKopecks)}
              </p>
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[var(--text-soft)]">
                № платёжного поручения *
              </span>
              <input
                type="text"
                value={paymentOrderNumber}
                onChange={(event) => {
                  setPaymentOrderNumber(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Например, 412"
                className="h-[32px] w-full rounded border border-[var(--border)] bg-[var(--surface-input)] px-2.5 text-[12.5px] text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[var(--text-soft)]">Дата оплаты</span>
              <input
                type="date"
                value={paymentDate}
                onChange={(event) => {
                  setPaymentDate(event.target.value);
                }}
                className="h-[32px] w-full rounded border border-[var(--border)] bg-[var(--surface-input)] px-2.5 text-[12.5px] text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {error && (
            <p className="text-[11.5px] font-medium" style={{ color: "var(--amber)" }}>
              {error}
            </p>
          )}

          <div className="space-y-1">
            <span className="block text-[11.5px] font-medium text-[var(--text-soft)]">
              Платёжное поручение (опционально)
            </span>
            <label className="flex cursor-pointer items-center justify-between gap-2 rounded border border-dashed border-[var(--border-strong)] bg-[var(--surface-head)] px-3 py-2 text-[12px] text-[var(--text-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]">
              <span className="flex min-w-0 items-center gap-2">
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                <span className="truncate">{attachmentName ?? "Прикрепить PDF или скан платёжки"}</span>
              </span>
              <span className="shrink-0 text-[11px] font-medium text-[var(--accent)]">Выбрать</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setAttachmentName(file ? file.name : null);
                }}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[var(--text-soft)]">Комментарий</span>
            <textarea
              rows={2}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
              }}
              placeholder="Например: оплачено со счёта в Сбербанке, просим зарезервировать поз. 1–9"
              className="w-full resize-none rounded border border-[var(--border)] bg-[var(--surface-input)] p-2.5 text-[12px] text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
            />
          </label>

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
              Отправить уведомление
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
