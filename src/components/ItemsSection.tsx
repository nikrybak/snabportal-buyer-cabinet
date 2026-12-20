import { useMemo, useState } from "react";
import { Download, Inbox, Search, X } from "lucide-react";
import {
  buildExportFilename,
  buildItemsCsv,
  filterAndSortItems,
  toggleSortState,
  triggerCsvDownload,
  type ItemFilter,
  type ItemSortKey,
  type ItemSortState,
  type OrderItem,
  type OrderTotalsSummary,
} from "@/domain";
import { InfoTooltip } from "./InfoTooltip";
import { ItemsMobileList } from "./ItemsMobileList";
import { ItemsTable } from "./ItemsTable";

export interface ItemsSectionProps {
  readonly orderNumber: string;
  readonly items: readonly OrderItem[];
  readonly summary: OrderTotalsSummary;
  readonly onInquireItem: (itemId: number, itemLabel: string) => void;
}

const DEFAULT_SORT: ItemSortState = { key: "id", direction: "asc" };

export function ItemsSection({ orderNumber, items, summary, onInquireItem }: ItemsSectionProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [sort, setSort] = useState<ItemSortState>(DEFAULT_SORT);

  const visibleItems = useMemo(
    () => filterAndSortItems(items, query, filter, sort),
    [items, query, filter, sort],
  );

  const filterTabs: readonly { id: ItemFilter; label: string; count: number }[] = [
    { id: "all", label: "Все позиции", count: summary.totalCount },
    { id: "matched", label: "Подобранные", count: summary.matchedCount },
    { id: "pending", label: "Ожидают подбора", count: summary.pendingCount },
  ];

  const handleSortChange = (key: ItemSortKey) => {
    setSort((prev) => toggleSortState(prev, key));
  };

  const handleExportCsv = () => {
    const csv = buildItemsCsv(visibleItems);
    const filename = buildExportFilename({ orderNumber, filter, query });
    triggerCsvDownload(filename, csv);
  };

  return (
    <section
      aria-labelledby="items-heading"
      className="flex min-h-[260px] flex-1 flex-col overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]"
    >
      {/* Panel Header: Underline Tabs + Search + Export CSV */}
      <div className="flex min-h-[38px] shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-[var(--border)] bg-[var(--surface-head)] px-3.5">
        <div className="flex min-w-0 max-w-full items-center gap-2">
          <h2 id="items-heading" className="sr-only">
            Товарные позиции заявки
          </h2>
          <div
            className="vp-scroll flex h-[38px] max-w-full items-stretch gap-1 overflow-x-auto"
            role="group"
            aria-label="Фильтр позиций"
          >
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setFilter(tab.id);
                  }}
                  style={{
                    borderBottomColor: isActive ? "var(--accent)" : "transparent",
                    color: isActive ? "var(--text)" : "var(--muted)",
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border-b-2 px-2.5 text-[12.5px] whitespace-nowrap transition-colors hover:text-[var(--text)] ${
                    isActive ? "font-semibold" : "font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="rounded-full border border-[var(--border)] bg-[var(--tag-bg)] px-1.5 py-0 text-[10.5px] tabular-nums text-[var(--muted)]">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
          <InfoTooltip
            label="О сопоставлении позиций и сортировке"
            text="Слева ваша строка заявки, рядом - подобранный товар с артикулом. Клик по столбцу сортирует таблицу"
          />
        </div>

        <div className="no-print flex items-center gap-2 py-1">
          <div className="flex h-[26px] items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface-input)] px-2 focus-within:border-[var(--accent)]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" aria-hidden="true" />
            <input
              type="text"
              inputMode="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              placeholder="Поиск товара или SKU"
              aria-label="Поиск по товарным позициям"
              className="w-36 bg-transparent text-[12px] text-[var(--text)] outline-none placeholder:text-[var(--muted)] sm:w-44"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                }}
                aria-label="Очистить поиск"
                className="cursor-pointer rounded p-0.5 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded border border-[var(--border)] bg-[var(--surface)] px-2 text-[11.5px] font-medium whitespace-nowrap text-[var(--text-soft)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            title="Выгрузить текущую таблицу позиций в CSV (UTF-8)"
          >
            <Download className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
            <span>Экспорт CSV</span>
          </button>
        </div>
      </div>

      {/* Table / Cards / Empty State */}
      {visibleItems.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
          <Inbox className="h-6 w-6 text-[var(--muted)] opacity-70" aria-hidden="true" />
          <p className="text-[12.5px] text-[var(--muted)]">Позиции не найдены</p>
        </div>
      ) : (
        <>
          <ItemsTable
            items={visibleItems}
            summary={summary}
            sort={sort}
            onSortChange={handleSortChange}
            onInquireItem={onInquireItem}
          />
          <ItemsMobileList items={visibleItems} summary={summary} onInquireItem={onInquireItem} />
        </>
      )}
    </section>
  );
}
