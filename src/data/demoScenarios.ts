import { APP_CONFIG, SUPPLIER_INFO } from "@/config";
import type {
  DemoScenarioId,
  InvoiceInfo,
  MatchedOrderItem,
  OrderItem,
  OrderViewModel,
  PendingOrderItem,
} from "@/domain";
import { BASE_ORDER, resolvePublicAssetUrl } from "./baseOrder";

function buildSimulatedMatch(item: OrderItem): MatchedOrderItem {
  if (item.status === "matched") {
    return item;
  }
  const unitPriceKopecks = 164000;
  return {
    id: item.id,
    clientName: item.clientName,
    supplierName: `${item.clientName} (редукционный ПВХ для наружной канализации)`,
    supplierSku: `DEMO-${String(item.id).padStart(3, "0")}`,
    quantity: item.quantity,
    unit: item.unit,
    unitPriceKopecks,
    lineTotalKopecks: unitPriceKopecks * item.quantity,
    shippingEta: "5-7 рабочих дней после оплаты",
    status: "matched",
    isSimulatedInDemo: true,
  };
}

function toPendingItem(item: OrderItem): PendingOrderItem {
  return {
    id: item.id,
    clientName: item.clientName,
    quantity: item.quantity,
    unit: item.unit,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: "pending",
  };
}

function buildInvoiceInfo(): InvoiceInfo {
  return {
    ...BASE_ORDER.invoice,
    url: resolvePublicAssetUrl(BASE_ORDER.invoice.url),
    vatNote: APP_CONFIG.vatNote,
  };
}

export function buildOrderForScenario(scenarioId: DemoScenarioId): OrderViewModel {
  const invoice = buildInvoiceInfo();

  switch (scenarioId) {
    case "received":
      return {
        number: BASE_ORDER.number,
        scenarioId,
        isCanonicalTrainingData: false,
        processingStage: "received",
        paymentStatus: "not_invoiced",
        currency: BASE_ORDER.currency,
        payer: BASE_ORDER.payer,
        supplier: SUPPLIER_INFO,
        invoice: null,
        items: BASE_ORDER.items.map(toPendingItem),
        processingNote: "Заявка получена. Менеджер приступил к проверке состава и запросу цен у поставщиков.",
        updatedAtLabel: "Сегодня, 09:15",
      };

    case "matching":
      return {
        number: BASE_ORDER.number,
        scenarioId,
        isCanonicalTrainingData: false,
        processingStage: "matching",
        paymentStatus: "not_invoiced",
        currency: BASE_ORDER.currency,
        payer: BASE_ORDER.payer,
        supplier: SUPPLIER_INFO,
        invoice: null,
        items: BASE_ORDER.items.map((item, index) => (index < 5 ? item : toPendingItem(item))),
        processingNote:
          "Подобрано 5 из 10 позиций. Счёт будет сформирован после завершения оценки основных позиций.",
        updatedAtLabel: "Сегодня, 11:40",
      };

    case "partial_offer":
      return {
        number: BASE_ORDER.number,
        scenarioId,
        isCanonicalTrainingData: true,
        processingStage: "partial_offer",
        paymentStatus: BASE_ORDER.paymentStatus,
        currency: BASE_ORDER.currency,
        payer: BASE_ORDER.payer,
        supplier: SUPPLIER_INFO,
        invoice,
        items: BASE_ORDER.items,
        processingNote: BASE_ORDER.processingNote,
        updatedAtLabel: "Сегодня, 14:20",
      };

    case "ready_for_approval":
      return {
        number: BASE_ORDER.number,
        scenarioId,
        isCanonicalTrainingData: false,
        processingStage: "ready_for_approval",
        paymentStatus: "unpaid",
        currency: BASE_ORDER.currency,
        payer: BASE_ORDER.payer,
        supplier: SUPPLIER_INFO,
        invoice: {
          ...invoice,
          note: "Демо-состояние: позиция №10 смоделирована. По кнопке скачивается приложенный учебный PDF-счёт.",
        },
        items: BASE_ORDER.items.map((item) => (item.status === "pending" ? buildSimulatedMatch(item) : item)),
        processingNote:
          "Все 10 позиций подобраны (демо-состояние с оценкой 10-й позиции). Проверьте состав и оплатите счёт.",
        updatedAtLabel: "Сегодня, 16:05",
      };

    case "in_fulfillment":
      return {
        number: BASE_ORDER.number,
        scenarioId,
        isCanonicalTrainingData: false,
        processingStage: "in_fulfillment",
        paymentStatus: "paid",
        currency: BASE_ORDER.currency,
        payer: BASE_ORDER.payer,
        supplier: SUPPLIER_INFO,
        invoice: {
          ...invoice,
          note: "Оплата подтверждена (демо-состояние). Доступен исходный учебный PDF-счёт.",
        },
        items: BASE_ORDER.items.map((item) => (item.status === "pending" ? buildSimulatedMatch(item) : item)),
        processingNote: "Оплата получена. Заказ передан на комплектацию и отгрузку по срокам поставщиков.",
        updatedAtLabel: "Сегодня, 17:30",
      };
  }
}
