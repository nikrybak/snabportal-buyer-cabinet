import { useEffect, useState } from "react";
import { ArrowRight, Clock, X } from "lucide-react";
import { PAYMENT_STATUS_MAP, PROCESSING_STAGES, type OrderEvent, type OrderEventActor } from "@/domain";
import { StatusBadge } from "./StatusBadge";

export type LegendModalTab = "history" | "statuses";

export interface StatusLegendModalProps {
  readonly isOpen: boolean;
  readonly initialTab?: LegendModalTab;
  readonly events: readonly OrderEvent[];
  readonly onClose: () => void;
}

const ACTOR_LABELS: Record<OrderEventActor, string> = {
  system: "Система",
  manager: "Менеджер",
  buyer: "Покупатель",
};

export function StatusLegendModal({
  isOpen,
  initialTab = "statuses",
  events,
  onClose,
}: StatusLegendModalProps) {
  const [activeTab, setActiveTab] = useState<LegendModalTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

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

  const paymentStatuses = Object.values(PAYMENT_STATUS_MAP);

  return (
    <div
      style={{ backgroundColor: "var(--backdrop)" }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-legend-title"
      onClick={onClose}
    >
      <div
        style={{ boxShadow: "var(--shadow)" }}
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--surface)]"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <div className="shrink-0 border-b border-[var(--border)] bg-[var(--surface-head)] px-4 pt-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="status-legend-title" className="text-[14px] font-semibold text-[var(--text)]">
                История и статусы заявки
              </h2>
              <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">
                Хронология обработки и раздельные статусы заявки и оплаты
              </p>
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

          <div className="mt-2.5 flex items-stretch gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "history"}
              onClick={() => {
                setActiveTab("history");
              }}
              style={{
                borderBottomColor: activeTab === "history" ? "var(--accent)" : "transparent",
                color: activeTab === "history" ? "var(--text)" : "var(--muted)",
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-2 text-[12px] font-semibold transition-colors hover:text-[var(--text)]"
            >
              <span>История заявки</span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--tag-bg)] px-1.5 py-0 text-[10.5px] tabular-nums text-[var(--muted)]">
                {events.length}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "statuses"}
              onClick={() => {
                setActiveTab("statuses");
              }}
              style={{
                borderBottomColor: activeTab === "statuses" ? "var(--accent)" : "transparent",
                color: activeTab === "statuses" ? "var(--text)" : "var(--muted)",
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-2 text-[12px] font-semibold transition-colors hover:text-[var(--text)]"
            >
              <span>Как устроены статусы</span>
            </button>
          </div>
        </div>

        <div className="vp-scroll flex-1 space-y-4 overflow-y-auto p-4">
          {activeTab === "history" ? (
            <ol className="space-y-2.5">
              {events.map((evt) => (
                <li
                  key={evt.id}
                  className="rounded border border-[var(--border)] bg-[var(--surface-head)] px-3.5 py-2.5 text-[12px]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge tone={evt.tone} size="sm">
                        {ACTOR_LABELS[evt.actor]}
                      </StatusBadge>
                      <span className="font-semibold text-[var(--text)]">{evt.title}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted)]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {evt.timestampLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-snug text-[var(--text-soft)]">
                    {evt.description}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <>
              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  1. Этапы обработки заявки
                </h3>
                <ol className="space-y-2">
                  {PROCESSING_STAGES.map((stage) => (
                    <li
                      key={stage.id}
                      className="rounded border border-[var(--border)] bg-[var(--surface-head)] px-3 py-2.5 text-[12px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[11px] font-semibold text-[var(--text-soft)]">
                            {stage.order}
                          </span>
                          <StatusBadge tone={stage.tone} size="sm">
                            {stage.title}
                          </StatusBadge>
                        </div>
                        <span className="text-[11px] font-medium text-[var(--muted)]">
                          {stage.buyerActionRequired
                            ? "Требуется действие покупателя"
                            : "Ожидание / информация"}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11.5px] leading-snug text-[var(--text-soft)]">
                        {stage.buyerSummary}
                      </p>
                      {stage.nextStages.length > 0 && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-[var(--muted)]">
                          <ArrowRight className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                          <span>
                            Далее:{" "}
                            {stage.nextStages
                              .map(
                                (nextId) => PROCESSING_STAGES.find((s) => s.id === nextId)?.title ?? nextId,
                              )
                              .join(" или ")}
                          </span>
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  2. Статус оплаты (независимая ось)
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {paymentStatuses.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded border border-[var(--border)] bg-[var(--surface-head)] p-2.5 text-[11.5px]"
                    >
                      <StatusBadge tone={payment.tone} size="sm">
                        {payment.label}
                      </StatusBadge>
                      <p className="mt-1.5 leading-snug text-[var(--text-soft)]">{payment.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
