import { PROCESSING_STAGES, getProcessingStageMeta } from "./statusModel";
import type {
  InvoiceAvailability,
  ItemFilter,
  ItemSortKey,
  ItemSortState,
  OrderItem,
  OrderTotalsSummary,
  OrderViewModel,
  PendingOrderItem,
  ProcessingStageId,
  ShippingEtaGroup,
  StageProgressStep,
} from "./types";

export function calculateOrderSummary(items: readonly OrderItem[]): OrderTotalsSummary {
  let matchedCount = 0;
  let totalQuantity = 0;
  let matchedQuantity = 0;
  let matchedTotalKopecks = 0;
  const pendingItems: PendingOrderItem[] = [];
  const etaCountMap = new Map<string, number>();

  for (const item of items) {
    totalQuantity += item.quantity;
    if (item.status === "matched") {
      matchedCount += 1;
      matchedQuantity += item.quantity;
      matchedTotalKopecks += item.lineTotalKopecks;
      etaCountMap.set(item.shippingEta, (etaCountMap.get(item.shippingEta) ?? 0) + 1);
    } else {
      pendingItems.push(item);
    }
  }

  const totalCount = items.length;
  const pendingCount = pendingItems.length;
  const completionPercent = totalCount === 0 ? 0 : Math.round((matchedCount / totalCount) * 100);
  const etaGroups: ShippingEtaGroup[] = Array.from(etaCountMap.entries())
    .map(([eta, count]) => ({ eta, count }))
    .sort((a, b) => extractLeadingDays(a.eta) - extractLeadingDays(b.eta));

  return {
    totalCount,
    matchedCount,
    pendingCount,
    totalQuantity,
    matchedQuantity,
    matchedTotalKopecks,
    completionPercent,
    isPreliminary: pendingCount > 0,
    pendingItems,
    etaGroups,
  };
}

export function extractLeadingDays(eta: string | null): number {
  if (!eta) {
    return Number.POSITIVE_INFINITY;
  }
  const match = /\d+/.exec(eta);
  return match ? Number.parseInt(match[0], 10) : Number.POSITIVE_INFINITY;
}

export function resolveStageProgress(currentStageId: ProcessingStageId): readonly StageProgressStep[] {
  const currentOrder = getProcessingStageMeta(currentStageId).order;

  return PROCESSING_STAGES.map((meta) => {
    if (meta.order < currentOrder) {
      return { meta, state: "completed" };
    }
    if (meta.order === currentOrder) {
      return { meta, state: "current" };
    }
    return { meta, state: "upcoming" };
  });
}

export function toggleSortState(current: ItemSortState, key: ItemSortKey): ItemSortState {
  if (current.key === key) {
    return { key, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  const defaultDescKeys: readonly ItemSortKey[] = ["lineTotalKopecks", "unitPriceKopecks", "quantity"];
  return {
    key,
    direction: defaultDescKeys.includes(key) ? "desc" : "asc",
  };
}

function compareNullableNumber(a: number | null, b: number | null, dir: number): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  return (a - b) * dir;
}

function compareNullableString(a: string | null, b: string | null, dir: number): number {
  if (a === null && b === null) {
    return 0;
  }
  if (a === null) {
    return 1;
  }
  if (b === null) {
    return -1;
  }
  return a.localeCompare(b, "ru") * dir;
}

export function filterAndSortItems(
  items: readonly OrderItem[],
  query: string,
  filter: ItemFilter,
  sort: ItemSortState,
): readonly OrderItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (filter !== "all" && item.status !== filter) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const haystack = [
      String(item.id),
      item.clientName,
      item.supplierName ?? "",
      item.supplierSku ?? "",
      item.shippingEta ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  const dir = sort.direction === "asc" ? 1 : -1;

  sorted.sort((a, b) => {
    let diff = 0;
    switch (sort.key) {
      case "id":
        diff = (a.id - b.id) * dir;
        break;
      case "clientName":
        diff = a.clientName.localeCompare(b.clientName, "ru") * dir;
        break;
      case "supplierName":
        diff = compareNullableString(a.supplierName, b.supplierName, dir);
        break;
      case "quantity":
        diff = (a.quantity - b.quantity) * dir;
        break;
      case "unitPriceKopecks":
        diff = compareNullableNumber(a.unitPriceKopecks, b.unitPriceKopecks, dir);
        break;
      case "lineTotalKopecks":
        diff = compareNullableNumber(a.lineTotalKopecks, b.lineTotalKopecks, dir);
        break;
      case "shippingEta": {
        const daysA = a.shippingEta ? extractLeadingDays(a.shippingEta) : null;
        const daysB = b.shippingEta ? extractLeadingDays(b.shippingEta) : null;
        diff = compareNullableNumber(daysA, daysB, dir);
        break;
      }
    }
    return diff !== 0 ? diff : a.id - b.id;
  });

  return sorted;
}

export function resolveInvoiceAvailability(
  order: OrderViewModel,
  summary: OrderTotalsSummary,
): InvoiceAvailability {
  if (!order.invoice || order.paymentStatus === "not_invoiced") {
    return {
      canDownload: false,
      mode: "unavailable",
      badgeLabel: "Ожидает формирования",
      description:
        "Счёт станет доступен для скачивания, как только менеджер подготовит предложение по позициям заявки.",
      primaryCtaLabel: "Счёт формируется",
    };
  }

  if (order.paymentStatus === "paid") {
    return {
      canDownload: true,
      mode: "paid",
      badgeLabel: "Оплаченный счёт",
      description: "Оплата по счёту подтверждена. Вы можете повторно скачать PDF-документ для бухгалтерии.",
      primaryCtaLabel: "Скачать счёт PDF",
    };
  }

  if (summary.isPreliminary) {
    return {
      canDownload: true,
      mode: "preliminary",
      badgeLabel: "Предварительный счёт",
      description: `В счёт включены ${summary.matchedCount} из ${summary.totalCount} подобранных позиций. После подбора оставшейся позиции счёт будет обновлён.`,
      primaryCtaLabel: "Скачать счёт PDF",
    };
  }

  return {
    canDownload: true,
    mode: "final",
    badgeLabel: "Готов к оплате",
    description: `В счёт включены все ${summary.totalCount} позиций заявки. Скачайте PDF для передачи в оплату.`,
    primaryCtaLabel: "Скачать счёт PDF",
  };
}
