import { Clock, MessageSquare } from "lucide-react";
import { formatKopecks, formatQuantity, type OrderItem, type OrderTotalsSummary } from "@/domain";
import { InfoTooltip } from "./InfoTooltip";
import { SkuBadge } from "./SkuBadge";
import { StatusBadge } from "./StatusBadge";

export interface ItemsMobileListProps {
  readonly items: readonly OrderItem[];
  readonly summary: OrderTotalsSummary;
  readonly onInquireItem: (itemId: number, itemLabel: string) => void;
}

export function ItemsMobileList({ items, summary, onInquireItem }: ItemsMobileListProps) {
  return (
    <div className="divide-y divide-[var(--border)] md:hidden">
      {/* Pinned Top Summary Row for Mobile */}
      <div className="flex items-center justify-between gap-2 bg-[var(--summary-row-bg)] px-3.5 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--text)]">
            <span>
              Итого ({summary.matchedCount} из {summary.totalCount} поз.)
            </span>
            <InfoTooltip
              label="Пояснение к сумме"
              text={
                summary.isPreliminary
                  ? "В сумме только подобранные позиции - итог вырастет после подбора"
                  : "В сумме все позиции заявки"
              }
            />
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            {summary.isPreliminary ? "Предварительный итог - может измениться" : "Все позиции оценены"}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="tabular-nums text-[15px] font-bold text-[var(--text)]">
            {summary.matchedCount > 0 ? formatKopecks(summary.matchedTotalKopecks) : "Уточняется"}
          </p>
          <p className="tabular-nums text-[11px] text-[var(--muted)]">
            {formatQuantity(summary.totalQuantity, "шт.")}
          </p>
        </div>
      </div>

      {items.map((item) => {
        if (item.status === "pending") {
          return (
            <article
              key={item.id}
              style={{ backgroundColor: "var(--amber-bg)" }}
              className="space-y-2 px-3.5 py-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="tabular-nums text-[11px] font-semibold text-[var(--muted)]">№{item.id}</span>
                <StatusBadge tone="amber" size="sm">
                  Ожидает подбора
                </StatusBadge>
              </div>
              <p className="text-[13px] leading-snug font-medium text-[var(--text)]">{item.clientName}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                <span className="tabular-nums text-[var(--text-soft)]">
                  {formatQuantity(item.quantity, item.unit)}
                </span>
                <span className="font-medium" style={{ color: "var(--amber)" }}>
                  Цена уточняется · не включено в итог
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1 text-[11px] text-[var(--muted)]">
                  <Clock className="h-3 w-3 shrink-0" style={{ color: "var(--amber)" }} aria-hidden="true" />
                  Срок отгрузки уточняется
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onInquireItem(item.id, item.clientName);
                  }}
                  className="no-print inline-flex h-[24px] cursor-pointer items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--text-soft)]"
                >
                  <MessageSquare className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                  <span>Уточнить</span>
                </button>
              </div>
            </article>
          );
        }

        return (
          <article key={item.id} className="space-y-1.5 px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="tabular-nums text-[11px] font-semibold text-[var(--muted)]">№{item.id}</span>
              <SkuBadge sku={item.supplierSku} />
            </div>

            <p className="text-[11.5px] leading-snug text-[var(--muted)]">Заявка: {item.clientName}</p>
            <p className="text-[13px] leading-snug font-medium text-[var(--text)]">{item.supplierName}</p>

            <div className="flex items-center justify-between gap-2 pt-1 text-[12px]">
              <span className="tabular-nums text-[var(--text-soft)]">
                {formatQuantity(item.quantity, item.unit)} × {formatKopecks(item.unitPriceKopecks)}
              </span>
              <span className="tabular-nums font-semibold text-[var(--text)]">
                {formatKopecks(item.lineTotalKopecks)}
              </span>
            </div>

            <p className="text-[11px] text-[var(--muted)]">{item.shippingEta}</p>
          </article>
        );
      })}
    </div>
  );
}
