import {
  formatKopecks,
  formatPositionsCount,
  getPaymentStatusMeta,
  getProcessingStageMeta,
  type OrderTotalsSummary,
  type OrderViewModel,
} from "@/domain";
import { InfoTooltip } from "./InfoTooltip";
import { SkuBadge } from "./SkuBadge";
import { StatusBadge } from "./StatusBadge";

export interface StatStripProps {
  readonly order: OrderViewModel;
  readonly summary: OrderTotalsSummary;
}

export function StatStrip({ order, summary }: StatStripProps) {
  const stageMeta = getProcessingStageMeta(order.processingStage);
  const paymentMeta = getPaymentStatusMeta(order.paymentStatus);
  const hasMatchedItems = summary.matchedCount > 0;

  const totalTooltipText = !hasMatchedItems
    ? "Сумма появится после подбора товаров"
    : summary.isPreliminary
      ? `Оценено ${formatPositionsCount(summary.matchedCount)} из ${summary.totalCount}. Позиция в подборе не включена - сумма вырастет. Без НДС`
      : `Учтены все ${formatPositionsCount(summary.totalCount)} заявки. Без НДС`;

  const etaTooltipText =
    summary.etaGroups.length === 0
      ? "Сроки отгрузки уточняются у поставщиков"
      : summary.etaGroups.map((g) => `${g.eta}: ${formatPositionsCount(g.count)}`).join(" - ");

  return (
    <section
      aria-label="Ключевые показатели заявки"
      className="grid shrink-0 grid-cols-2 overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)] sm:grid-cols-3 lg:grid-cols-5"
    >
      {/* 1. Processing Stage */}
      <div className="min-w-0 border-r border-b border-[var(--border)] px-3.5 py-2.5 lg:border-b-0">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--muted)]">Обработка заявки</span>
          <InfoTooltip
            label="Подробнее о текущем этапе"
            text={`${stageMeta.buyerSummary} ${stageMeta.nextStepText}`}
          />
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <StatusBadge tone={stageMeta.tone} size="md">
            {stageMeta.title}
          </StatusBadge>
        </div>
        <p
          className="mt-1 truncate text-[11px]"
          style={{ color: stageMeta.buyerActionRequired ? "var(--accent)" : "var(--muted)" }}
        >
          {stageMeta.buyerActionRequired ? "Проверьте позиции и оплатите счёт" : "Действие не требуется"}
        </p>
      </div>

      {/* 2. Payment Status (independent axis) */}
      <div className="min-w-0 border-b border-[var(--border)] px-3.5 py-2.5 sm:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--muted)]">Статус оплаты</span>
          <InfoTooltip
            label="О статусе оплаты"
            text={`Оплата отслеживается отдельно от подбора. ${paymentMeta.description}`}
          />
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <StatusBadge tone={paymentMeta.tone} size="md">
            {paymentMeta.label}
          </StatusBadge>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
          {order.invoice ? (
            <>
              <span>Счёт</span>
              <SkuBadge sku={order.invoice.number} tooltipLabel="Номер счёта" />
            </>
          ) : (
            <span className="truncate">Счёт ещё не выставлен</span>
          )}
        </div>
      </div>

      {/* 3. Matching Progress */}
      <div className="min-w-0 border-r border-b border-[var(--border)] px-3.5 py-2.5 sm:border-r-0 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--muted)]">Подбор позиций</span>
          <InfoTooltip label="О прогрессе подбора" text={order.processingNote} />
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="tabular-nums text-[18px] leading-tight font-semibold tracking-tight text-[var(--text)]">
            {summary.matchedCount} из {summary.totalCount}
          </span>
          <span className="tabular-nums text-[11px] text-[var(--muted)]">{summary.completionPercent}%</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <div
            className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--bg)]"
            role="progressbar"
            aria-valuenow={summary.completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Прогресс подбора позиций"
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${summary.completionPercent}%`,
                backgroundColor: summary.pendingCount === 0 ? "var(--green)" : "var(--accent)",
              }}
            />
          </div>
          <span className="shrink-0 text-[11px] text-[var(--muted)]">
            {summary.pendingCount > 0 ? `${summary.pendingCount} в подборе` : "Готово"}
          </span>
        </div>
      </div>

      {/* 4. Total Amount */}
      <div className="min-w-0 border-b border-[var(--border)] px-3.5 py-2.5 sm:border-r sm:border-b-0">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--muted)]">
            {summary.isPreliminary ? "Предварительный итог" : "Итого к оплате"}
          </span>
          <InfoTooltip label="Почему итог может измениться" text={totalTooltipText} />
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="tabular-nums text-[18px] leading-tight font-semibold tracking-tight text-[var(--text)]">
            {hasMatchedItems ? formatKopecks(summary.matchedTotalKopecks) : "Рассчитывается"}
          </span>
        </div>
        <p
          className="mt-1 truncate text-[11px]"
          style={{ color: summary.isPreliminary && hasMatchedItems ? "var(--amber)" : "var(--muted)" }}
        >
          {!hasMatchedItems
            ? "Ожидает оценки позиций"
            : summary.isPreliminary
              ? "Может измениться (без 1 поз.)"
              : "Все позиции учтены - без НДС"}
        </p>
      </div>

      {/* 5. Shipping ETA */}
      <div className="col-span-2 min-w-0 px-3.5 py-2.5 sm:col-span-2 lg:col-span-1">
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-[11.5px] font-medium text-[var(--muted)]">Сроки отгрузки</span>
          <InfoTooltip label="Разбивка по срокам отгрузки" text={etaTooltipText} />
        </div>
        <div className="mt-1">
          <span className="text-[16px] leading-tight font-semibold tracking-tight text-[var(--text)]">
            {summary.etaGroups.length === 0
              ? "Уточняются"
              : summary.etaGroups.length === 1 && summary.etaGroups[0]
                ? summary.etaGroups[0].eta
                : "2-7 раб. дн."}
          </span>
        </div>
        <p className="mt-1 truncate text-[11px] text-[var(--muted)]">
          {summary.etaGroups.length === 0
            ? "После подбора поставщиков"
            : summary.etaGroups.map((g) => `${g.count} поз.`).join(" + ") + " после оплаты"}
        </p>
      </div>
    </section>
  );
}
