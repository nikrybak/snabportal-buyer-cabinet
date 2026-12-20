import { APP_CONFIG } from "@/config";
import { formatKopecks, formatQuantity } from "./formatters";
import { calculateOrderSummary } from "./orderCalculations";
import type { ItemFilter, OrderItem } from "./types";

const FILTER_SCOPE_LABELS: Record<ItemFilter, string> = {
  all: "Все позиции",
  matched: "Подобранные",
  pending: "Ожидают подбора",
};

function escapeCsvCell(value: string): string {
  if (/[;"\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function sanitizeFilenamePart(value: string): string {
  return value
    .replace(/[<>:"/\\|?*]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatFileTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const min = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}-${min}-${ss}`;
}

export function buildExportFilename(options: {
  readonly orderNumber: string;
  readonly filter: ItemFilter;
  readonly query?: string;
  readonly now?: Date;
}): string {
  const parts: string[] = [
    APP_CONFIG.brandName,
    `Заявка ${options.orderNumber}`,
    FILTER_SCOPE_LABELS[options.filter],
  ];

  const cleanQuery = sanitizeFilenamePart(options.query ?? "");
  if (cleanQuery.length > 0) {
    parts.push(`Поиск ${cleanQuery.slice(0, 32)}`);
  }

  parts.push(formatFileTimestamp(options.now));
  return `${parts.join(". ")}.csv`;
}

export function buildInvoiceFilename(invoiceNumber: string, orderNumber: string): string {
  return `${APP_CONFIG.brandName}. Счёт ${invoiceNumber}. Заявка ${orderNumber}.pdf`;
}

export function buildItemsCsv(items: readonly OrderItem[]): string {
  const summary = calculateOrderSummary(items);

  const header = ["№", "Ваша заявка", "Предложение поставщика", "Кол-во", "Цена", "Сумма", "Срок отгрузки"];

  const etaSummary =
    summary.etaGroups.length === 0
      ? "Уточняется"
      : summary.etaGroups.length === 1 && summary.etaGroups[0]
        ? summary.etaGroups[0].eta
        : "2-7 раб. дн. после оплаты";

  const summaryRow = [
    "Σ",
    summary.isPreliminary
      ? `Итого (${summary.matchedCount} из ${summary.totalCount} поз.)`
      : `Итого (${summary.totalCount} из ${summary.totalCount} поз.)`,
    summary.pendingCount > 0
      ? `Предварительный итог - без ${summary.pendingCount} поз.`
      : "Все позиции оценены",
    formatQuantity(summary.totalQuantity, "шт."),
    "-",
    summary.matchedCount > 0 ? formatKopecks(summary.matchedTotalKopecks) : "Уточняется",
    etaSummary,
  ];

  const rows = items.map((item) => {
    if (item.status === "pending") {
      return [
        String(item.id),
        item.clientName,
        "Ожидает подбора - менеджер подбирает товар",
        formatQuantity(item.quantity, item.unit),
        "Уточняется",
        "Не включено",
        "Уточняется",
      ];
    }

    return [
      String(item.id),
      item.clientName,
      `${item.supplierName} [${item.supplierSku}]`,
      formatQuantity(item.quantity, item.unit),
      formatKopecks(item.unitPriceKopecks),
      formatKopecks(item.lineTotalKopecks),
      item.shippingEta,
    ];
  });

  const allRows = [header, summaryRow, ...rows];
  return `\uFEFF${allRows.map((row) => row.map(escapeCsvCell).join(";")).join("\r\n")}`;
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
