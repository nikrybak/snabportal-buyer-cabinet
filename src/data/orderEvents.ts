import {
  calculateOrderSummary,
  formatKopecks,
  formatPositionsCount,
  formatQuantity,
  type OrderEvent,
  type OrderTotalsSummary,
  type OrderViewModel,
} from "@/domain";
import { BASE_ORDER } from "./baseOrder";

export function buildInitialEventsForOrder(
  order: OrderViewModel,
  summary: OrderTotalsSummary,
): readonly OrderEvent[] {
  const baseSummary = calculateOrderSummary(BASE_ORDER.items);
  const firstBatchCount = Math.min(5, summary.totalCount);
  const firstEta = summary.etaGroups[0]?.eta ?? baseSummary.etaGroups[0]?.eta;

  const pendingDescription =
    baseSummary.pendingItems.length > 0
      ? baseSummary.pendingItems
          .map((item) => `№${item.id} ("${item.clientName}", ${formatQuantity(item.quantity, item.unit)})`)
          .join(", ")
      : null;

  const events: OrderEvent[] = [
    {
      id: "evt-received",
      timestampLabel: "Сегодня, 09:15",
      title: `Заявка №${order.number} принята`,
      description: `${order.payer.name} - ${formatPositionsCount(summary.totalCount)} передано менеджеру`,
      actor: "system",
      tone: "slate",
    },
  ];

  if (order.processingStage === "received") {
    return events.reverse();
  }

  events.push(
    {
      id: "evt-matching-start",
      timestampLabel: "Сегодня, 10:05",
      title: "Запущен подбор у поставщиков",
      description: `Запрос наличия и цен у ${order.supplier.name} по ${formatPositionsCount(summary.totalCount)}`,
      actor: "manager",
      tone: "blue",
    },
    {
      id: "evt-batch-1",
      timestampLabel: "Сегодня, 11:40",
      title: `Подобраны первые ${formatPositionsCount(firstBatchCount)}`,
      description: firstEta ? `Подтверждены цены и отгрузка (${firstEta})` : "Подтверждены цены и наличие",
      actor: "manager",
      tone: "blue",
    },
  );

  if (order.processingStage === "matching") {
    return events.reverse();
  }

  const invoiceLabel = order.invoice ? ` - счёт №${order.invoice.number}` : "";
  const canonicalAmount = formatKopecks(baseSummary.matchedTotalKopecks, { currency: order.currency });

  events.push({
    id: "evt-partial-offer",
    timestampLabel: "Сегодня, 14:20",
    title: `Оценено ${baseSummary.matchedCount} из ${baseSummary.totalCount}${invoiceLabel}`,
    description: pendingDescription
      ? `Сумма ${canonicalAmount}. В подборе позиция ${pendingDescription}`
      : `Сумма ${canonicalAmount}`,
    actor: "manager",
    tone: "amber",
  });

  if (order.processingStage === "partial_offer") {
    return events.reverse();
  }

  const simulatedItem = order.items.find((item) => item.status === "matched" && item.isSimulatedInDemo);
  const fullAmount = formatKopecks(summary.matchedTotalKopecks, { currency: order.currency });

  events.push({
    id: "evt-ready-all",
    timestampLabel: "Сегодня, 16:05",
    title:
      simulatedItem?.status === "matched"
        ? `Подобрана позиция №${simulatedItem.id} - предложение готово`
        : "Все позиции подобраны - предложение готово",
    description:
      simulatedItem?.status === "matched"
        ? `"${simulatedItem.supplierName}" (${simulatedItem.supplierSku}). Итого: ${fullAmount}`
        : `Оценены все ${formatPositionsCount(summary.totalCount)} на сумму ${fullAmount}`,
    actor: "manager",
    tone: "indigo",
  });

  if (order.processingStage === "ready_for_approval") {
    return events.reverse();
  }

  events.push({
    id: "evt-paid",
    timestampLabel: "Сегодня, 17:30",
    title: "Оплата подтверждена - заказ в отгрузке",
    description: `Оплата ${fullAmount} получена, товар зарезервирован у ${order.supplier.name}`,
    actor: "system",
    tone: "emerald",
  });

  return events.reverse();
}
