import { ArrowDown, ArrowUp, ArrowUpDown, Clock, MessageSquare } from "lucide-react";
import {
  formatKopecks,
  formatPositionsCount,
  formatQuantity,
  type ItemSortKey,
  type ItemSortState,
  type OrderItem,
  type OrderTotalsSummary,
} from "@/domain";
import { InfoTooltip } from "./InfoTooltip";
import { SkuBadge } from "./SkuBadge";
import { StatusBadge } from "./StatusBadge";
import { TruncatedText } from "./TruncatedText";

export interface ItemsTableProps {
  readonly items: readonly OrderItem[];
  readonly summary: OrderTotalsSummary;
  readonly sort: ItemSortState;
  readonly onSortChange: (key: ItemSortKey) => void;
  readonly onInquireItem: (itemId: number, itemLabel: string) => void;
}

interface ColumnDef {
  readonly key: ItemSortKey;
  readonly label: string;
  readonly align?: "left" | "right";
  readonly widthClass: string;
}

const COLUMNS: readonly ColumnDef[] = [
  { key: "id", label: "№", align: "left", widthClass: "w-[44px]" },
  { key: "clientName", label: "Ваша заявка", align: "left", widthClass: "w-[26%]" },
  { key: "supplierName", label: "Предложение поставщика", align: "left", widthClass: "w-[36%]" },
  { key: "quantity", label: "Кол-во", align: "right", widthClass: "w-[78px]" },
  { key: "unitPriceKopecks", label: "Цена", align: "right", widthClass: "w-[96px]" },
  { key: "lineTotalKopecks", label: "Сумма", align: "right", widthClass: "w-[112px]" },
  { key: "shippingEta", label: "Срок отгрузки", align: "left", widthClass: "w-[200px]" },
];

export function ItemsTable({ items, summary, sort, onSortChange, onInquireItem }: ItemsTableProps) {
  const pendingNote =
    summary.pendingItems.length === 1 && summary.pendingItems[0]
      ? `Учтены ${formatPositionsCount(summary.matchedCount)} из ${summary.totalCount}. Позиция №${summary.pendingItems[0].id} ("${summary.pendingItems[0].clientName}", ${formatQuantity(summary.pendingItems[0].quantity, summary.pendingItems[0].unit)}) в подборе и не включена в сумму`
      : summary.pendingCount > 0
        ? `Оценено ${formatPositionsCount(summary.matchedCount)} из ${summary.totalCount}. В подборе: ${formatPositionsCount(summary.pendingCount)}`
        : `Учтены все ${formatPositionsCount(summary.totalCount)} заявки. Без НДС`;

  return (
    <div className="vp-scroll hidden flex-1 overflow-x-auto overflow-y-auto md:block">
      <table className="w-full min-w-[1060px] table-fixed border-collapse text-left text-[12.5px]">
        <thead className="sticky top-0 z-10">
          <tr className="h-[34px]">
            {COLUMNS.map((col) => {
              const isSorted = sort.key === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={isSorted ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
                  className={`border-b border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap select-none ${
                    col.align === "right" ? "text-right" : "text-left"
                  } ${col.widthClass}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSortChange(col.key);
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-[var(--text)] ${
                      isSorted ? "text-[var(--accent)]" : "text-[var(--muted)]"
                    }`}
                  >
                    <span>{col.label}</span>
                    {isSorted ? (
                      sort.direction === "asc" ? (
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-35" aria-hidden="true" />
                    )}
                  </button>
                </th>
              );
            })}
          </tr>

          {/* Fixed (Sticky) First Summary Row — inside sticky thead for zero scroll gap */}
          <tr
            data-testid="fixed-summary-row"
            className="h-[38px] bg-[var(--summary-row-bg)] font-semibold text-[var(--text)] shadow-[inset_0_-1px_0_var(--border-strong)]"
          >
            <td className="px-3 text-[11.5px] text-[var(--muted)]">Σ</td>
            <td className="px-3">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate">
                  {summary.isPreliminary
                    ? `Итого (${summary.matchedCount} из ${summary.totalCount} поз.)`
                    : `Итого (${summary.totalCount} из ${summary.totalCount} поз.)`}
                </span>
                <InfoTooltip label="Пояснение к итоговой сумме" text={pendingNote} />
              </div>
            </td>
            <td className="px-3">
              {summary.pendingCount > 0 ? (
                <StatusBadge tone="amber" size="sm">
                  Предварительный итог - без {summary.pendingCount} поз.
                </StatusBadge>
              ) : (
                <StatusBadge tone="emerald" size="sm">
                  Все позиции оценены
                </StatusBadge>
              )}
            </td>
            <td
              className="px-3 text-right tabular-nums whitespace-nowrap text-[var(--text-soft)]"
              title={
                summary.pendingCount > 0
                  ? `Оценено ${summary.matchedQuantity} шт., в подборе ${summary.totalQuantity - summary.matchedQuantity} шт.`
                  : `Всего ${summary.totalQuantity} шт.`
              }
            >
              {formatQuantity(summary.totalQuantity, "шт.")}
            </td>
            <td className="px-3 text-right text-[var(--muted)]">-</td>
            <td className="px-3 text-right tabular-nums whitespace-nowrap text-[13.5px] font-bold text-[var(--text)]">
              {summary.matchedCount > 0 ? formatKopecks(summary.matchedTotalKopecks) : "Уточняется"}
            </td>
            <td className="px-3 text-[11.5px] font-medium whitespace-nowrap text-[var(--muted)]">
              {summary.etaGroups.length === 0
                ? "Уточняется"
                : summary.etaGroups.length === 1 && summary.etaGroups[0]
                  ? summary.etaGroups[0].eta
                  : "2-7 раб. дн. после оплаты"}
            </td>
          </tr>
        </thead>

        <tbody>
          {/* Data Rows — uniform height h-[38px] + zebra striping */}
          {items.map((item) => {
            if (item.status === "pending") {
              return (
                <tr
                  key={item.id}
                  style={{ backgroundColor: "var(--amber-bg)" }}
                  className="h-[38px] border-b border-[var(--border)] transition-colors hover:brightness-105"
                >
                  <td className="px-3 tabular-nums text-[var(--muted)]">{item.id}</td>
                  <td className="px-3">
                    <TruncatedText text={item.clientName} className="font-medium text-[var(--text)]" />
                  </td>
                  <td className="px-3">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <StatusBadge tone="amber" size="sm">
                          Ожидает подбора
                        </StatusBadge>
                        <TruncatedText
                          text="Менеджер подбирает товар у поставщиков"
                          className="text-[11.5px] text-[var(--text-soft)]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onInquireItem(item.id, item.clientName);
                        }}
                        className="no-print inline-flex h-[22px] shrink-0 cursor-pointer items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--text-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
                      >
                        <MessageSquare className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                        <span>Уточнить</span>
                      </button>
                    </div>
                  </td>
                  <td className="px-3 text-right tabular-nums whitespace-nowrap text-[var(--text)]">
                    {formatQuantity(item.quantity, item.unit)}
                  </td>
                  <td
                    className="px-3 text-right text-[11.5px] font-medium whitespace-nowrap"
                    style={{ color: "var(--amber)" }}
                  >
                    Уточняется
                  </td>
                  <td
                    className="px-3 text-right text-[11.5px] font-medium whitespace-nowrap"
                    style={{ color: "var(--amber)" }}
                  >
                    Не включено
                  </td>
                  <td className="px-3 text-[11.5px] whitespace-nowrap text-[var(--text-soft)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock
                        className="h-3 w-3 shrink-0"
                        style={{ color: "var(--amber)" }}
                        aria-hidden="true"
                      />
                      Уточняется
                    </span>
                  </td>
                </tr>
              );
            }

            return (
              <tr
                key={item.id}
                className="h-[38px] border-b border-[var(--border)] bg-[var(--surface)] transition-colors even:bg-[var(--zebra)] last:border-b-0 hover:bg-[var(--hover)]"
              >
                <td className="px-3 tabular-nums text-[var(--muted)]">{item.id}</td>
                <td className="px-3">
                  <TruncatedText text={item.clientName} className="text-[var(--text-soft)]" />
                </td>
                <td className="px-3">
                  <div className="flex min-w-0 flex-nowrap items-center gap-2">
                    <TruncatedText
                      text={item.supplierName}
                      className="flex-1 font-medium text-[var(--text)]"
                    />
                    <div className="flex shrink-0 items-center gap-1">
                      <SkuBadge sku={item.supplierSku} />
                      {item.isSimulatedInDemo && (
                        <span
                          style={{
                            backgroundColor: "var(--accent-soft)",
                            color: "var(--accent)",
                            borderColor: "var(--accent-border)",
                          }}
                          className="rounded border px-1 py-0 text-[10px] font-medium"
                        >
                          демо
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-3 text-right tabular-nums whitespace-nowrap text-[var(--text-soft)]">
                  {formatQuantity(item.quantity, item.unit)}
                </td>
                <td className="px-3 text-right tabular-nums whitespace-nowrap text-[var(--text-soft)]">
                  {formatKopecks(item.unitPriceKopecks)}
                </td>
                <td className="px-3 text-right tabular-nums font-semibold whitespace-nowrap text-[var(--text)]">
                  {formatKopecks(item.lineTotalKopecks)}
                </td>
                <td className="px-3 text-[11.5px] text-[var(--muted)]">
                  <TruncatedText text={item.shippingEta} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
