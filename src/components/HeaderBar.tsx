import { CreditCard, Download, History, Moon, PackageCheck, Printer, Share2, Sun } from "lucide-react";
import { APP_CONFIG, DEMO_SCENARIO_OPTIONS } from "@/config";
import {
  buildInvoiceFilename,
  resolveInvoiceAvailability,
  type DemoScenarioId,
  type OrderTotalsSummary,
  type OrderViewModel,
  type ThemeMode,
} from "@/domain";
import { InfoTooltip } from "./InfoTooltip";

export interface HeaderBarProps {
  readonly order: OrderViewModel;
  readonly summary: OrderTotalsSummary;
  readonly activeScenario: DemoScenarioId;
  readonly onSelectScenario: (scenarioId: DemoScenarioId) => void;
  readonly theme: ThemeMode;
  readonly onToggleTheme: () => void;
  readonly eventsCount: number;
  readonly onOpenHistoryModal: () => void;
  readonly onOpenPaymentModal: () => void;
  readonly onShareLink: () => void;
  readonly onPrint: () => void;
}

export function HeaderBar({
  order,
  summary,
  activeScenario,
  onSelectScenario,
  theme,
  onToggleTheme,
  eventsCount,
  onOpenHistoryModal,
  onOpenPaymentModal,
  onShareLink,
  onPrint,
}: HeaderBarProps) {
  const availability = resolveInvoiceAvailability(order, summary);
  const canReportPayment = order.paymentStatus === "unpaid" && order.invoice !== null;

  return (
    <header className="sticky top-0 z-20 shrink-0 border-b border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-5">
        {/* Brand + Order */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-6 w-6 shrink-0 place-items-center rounded border border-[var(--border-strong)] bg-[var(--surface-head)] text-[var(--text)]">
            <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <h1 className="m-0 text-[14px] font-semibold tracking-tight whitespace-nowrap text-[var(--text)]">
            {APP_CONFIG.brandName} · Заявка №{order.number}
          </h1>
          <span className="no-print">
            <InfoTooltip label="О прототипе и учебных данных" text={APP_CONFIG.trainingFooterNote} />
          </span>
        </div>

        {/* Toolbar: Scenario Switcher + Invoice CTA + Payment Report + History + Share/Print/Theme */}
        <div className="no-print flex max-w-full min-w-0 flex-wrap items-center gap-2">
          <div
            className="vp-scroll flex max-w-full items-center overflow-x-auto rounded border border-[var(--border)] bg-[var(--surface-input)] p-0.5"
            role="tablist"
            aria-label="Демонстрация состояний заявки"
          >
            {DEMO_SCENARIO_OPTIONS.map((option) => {
              const isSelected = option.id === activeScenario;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  title={`${option.label} (${option.sublabel})`}
                  onClick={() => {
                    onSelectScenario(option.id);
                  }}
                  className={`h-[24px] cursor-pointer rounded-[3px] px-2 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                    isSelected
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--text-soft)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {availability.canDownload && order.invoice && (
              <a
                href={order.invoice.url}
                download={buildInvoiceFilename(order.invoice.number, order.number)}
                className="inline-flex h-[30px] items-center gap-1.5 rounded border border-[var(--accent)] bg-[var(--accent)] px-2.5 text-[12px] font-medium whitespace-nowrap text-white transition-colors hover:border-[var(--accent-hover)] hover:bg-[var(--accent-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{availability.primaryCtaLabel}</span>
              </a>
            )}

            {canReportPayment && (
              <button
                type="button"
                onClick={onOpenPaymentModal}
                className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface-head)] px-2.5 text-[12px] font-medium whitespace-nowrap text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)]"
              >
                <CreditCard className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>Сообщить об оплате</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenHistoryModal}
              className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface-head)] px-2.5 text-[12px] font-medium whitespace-nowrap text-[var(--text)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)]"
            >
              <History className="h-3.5 w-3.5 text-[var(--muted)]" aria-hidden="true" />
              <span className="hidden sm:inline">История и статусы</span>
              <span className="rounded-full border border-[var(--border)] bg-[var(--tag-bg)] px-1.5 py-0 text-[10.5px] tabular-nums text-[var(--muted)]">
                {eventsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onShareLink}
              aria-label="Скопировать ссылку на заявку"
              title="Поделиться ссылкой на заявку"
              className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded border border-[var(--border)] bg-[var(--surface-head)] text-[var(--text-soft)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onPrint}
              aria-label="Печать заявки"
              title="Печать заявки"
              className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded border border-[var(--border)] bg-[var(--surface-head)] text-[var(--text-soft)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему"}
              title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
              className="inline-flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded border border-[var(--border)] bg-[var(--surface-head)] text-[var(--text-soft)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
