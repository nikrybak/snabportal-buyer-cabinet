import { Building2, Check, Copy, Download } from "lucide-react";
import {
  buildInvoiceFilename,
  getProcessingStageMeta,
  resolveStageProgress,
  type OrderViewModel,
} from "@/domain";
import { useCopyToClipboard } from "@/hooks";
import { InfoTooltip } from "./InfoTooltip";

export interface OrderContextRowProps {
  readonly order: OrderViewModel;
}

export function OrderContextRow({ order }: OrderContextRowProps) {
  const stageMeta = getProcessingStageMeta(order.processingStage);
  const steps = resolveStageProgress(order.processingStage);
  const { copiedKey, copy } = useCopyToClipboard();

  return (
    <section
      aria-label="Этапы обработки и реквизиты плательщика"
      className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-12"
    >
      {/* Left: Compact Stepper & Next Step */}
      <div className="flex flex-col justify-between overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] lg:col-span-7">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-head)] px-3.5 py-1.5">
          <div className="flex items-center gap-1.5">
            <h2 className="m-0 text-[12.5px] font-semibold text-[var(--text)]">Этапы обработки</h2>
            <InfoTooltip label="Подробности этапа" text={stageMeta.buyerSummary} />
          </div>
          {stageMeta.buyerActionRequired && order.invoice ? (
            <a
              href={order.invoice.url}
              download={buildInvoiceFilename(order.invoice.number, order.number)}
              style={{
                backgroundColor: "var(--accent-soft)",
                color: "var(--accent)",
                borderColor: "var(--accent-border)",
              }}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-85"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Скачать счёт к оплате
            </a>
          ) : (
            <span className="text-[11px] text-[var(--muted)]">Обновлено: {order.updatedAtLabel}</span>
          )}
        </div>

        <div className="space-y-2 px-3.5 py-2.5">
          <ol className="grid grid-cols-5 gap-1.5" aria-label="Прогресс этапов заявки">
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;
              return (
                <li key={step.meta.id} className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-current={step.state === "current" ? "step" : undefined}
                      style={{
                        backgroundColor:
                          step.state === "completed"
                            ? "var(--green)"
                            : step.state === "current"
                              ? "var(--accent)"
                              : "var(--surface-head)",
                        borderColor:
                          step.state === "completed"
                            ? "var(--green)"
                            : step.state === "current"
                              ? "var(--accent)"
                              : "var(--border-strong)",
                        color: step.state === "upcoming" ? "var(--muted)" : "#ffffff",
                      }}
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10.5px] font-semibold"
                    >
                      {step.state === "completed" ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        step.meta.order
                      )}
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="h-[2px] flex-1 rounded-full"
                        style={{
                          backgroundColor: step.state === "completed" ? "var(--green)" : "var(--border)",
                        }}
                      />
                    )}
                  </div>
                  <p
                    className={`mt-1 truncate text-[11px] ${
                      step.state === "current"
                        ? "font-semibold text-[var(--text)]"
                        : step.state === "completed"
                          ? "text-[var(--text-soft)]"
                          : "text-[var(--muted)]"
                    }`}
                  >
                    {step.meta.shortLabel}
                  </p>
                </li>
              );
            })}
          </ol>

          <p className="truncate text-[11.5px] text-[var(--text-soft)]" title={stageMeta.nextStepText}>
            <span className="font-semibold text-[var(--text)]">Дальше: </span>
            {stageMeta.nextStepText}
          </p>
        </div>
      </div>

      {/* Right: Compact Payer & Supplier Requisites */}
      <div className="flex flex-col justify-between overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] lg:col-span-5">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-head)] px-3.5 py-1.5">
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
            <h2 className="m-0 text-[12.5px] font-semibold text-[var(--text)]">
              Плательщик · {order.payer.name}
            </h2>
            <InfoTooltip
              label="О реквизитах и поставщике"
              text={`Поставщик: ${order.supplier.name} (${order.supplier.note})`}
            />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 px-3.5 py-2.5 text-[12px]">
          <div className="flex items-center justify-between gap-1 rounded bg-[var(--surface-head)] px-2 py-1">
            <div className="min-w-0 truncate">
              <dt className="inline text-[11px] text-[var(--muted)]">ИНН </dt>
              <dd className="inline font-mono text-[11.5px] font-medium text-[var(--text)]">
                {order.payer.inn}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => {
                void copy("inn", order.payer.inn);
              }}
              aria-label="Скопировать ИНН"
              title="Скопировать ИНН"
              className="shrink-0 cursor-pointer rounded p-0.5 text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              {copiedKey === "inn" ? (
                <Check className="h-3 w-3 text-[var(--green)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-1 rounded bg-[var(--surface-head)] px-2 py-1">
            <div className="min-w-0 truncate">
              <dt className="inline text-[11px] text-[var(--muted)]">КПП </dt>
              <dd className="inline font-mono text-[11.5px] font-medium text-[var(--text)]">
                {order.payer.kpp}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => {
                void copy("kpp", order.payer.kpp);
              }}
              aria-label="Скопировать КПП"
              title="Скопировать КПП"
              className="shrink-0 cursor-pointer rounded p-0.5 text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              {copiedKey === "kpp" ? (
                <Check className="h-3 w-3 text-[var(--green)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-1 rounded bg-[var(--surface-head)] px-2 py-1">
            <div className="min-w-0 truncate">
              <dt className="sr-only">Email</dt>
              <dd className="truncate text-[11.5px] text-[var(--text-soft)]" title={order.payer.email}>
                {order.payer.email}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => {
                void copy("email", order.payer.email);
              }}
              aria-label="Скопировать email"
              title="Скопировать email"
              className="shrink-0 cursor-pointer rounded p-0.5 text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              {copiedKey === "email" ? (
                <Check className="h-3 w-3 text-[var(--green)]" aria-hidden="true" />
              ) : (
                <Copy className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center rounded bg-[var(--surface-head)] px-2 py-1">
            <dt className="sr-only">Адрес</dt>
            <dd className="truncate text-[11.5px] text-[var(--text-soft)]" title={order.payer.address}>
              {order.payer.address}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
