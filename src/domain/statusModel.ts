import type { PaymentStatus, PaymentStatusMeta, ProcessingStageId, ProcessingStageMeta } from "./types";

export const PROCESSING_STAGE_MAP: Record<ProcessingStageId, ProcessingStageMeta> = {
  received: {
    id: "received",
    order: 1,
    shortLabel: "Принята",
    title: "Заявка принята",
    buyerSummary: "Заявка зарегистрирована, менеджер запускает подбор у поставщиков",
    nextStepText: "Ничего делать не нужно - позиции появятся по мере подбора",
    buyerActionRequired: false,
    buyerActionLabel: null,
    tone: "slate",
    nextStages: ["matching"],
  },
  matching: {
    id: "matching",
    order: 2,
    shortLabel: "Подбор",
    title: "Идёт подбор товаров",
    buyerSummary: "Менеджер подбирает позиции у поставщиков, уточняет цены и сроки",
    nextStepText: "Ожидайте завершения подбора - оценённые позиции уже видны в таблице",
    buyerActionRequired: false,
    buyerActionLabel: null,
    tone: "blue",
    nextStages: ["partial_offer", "ready_for_approval"],
  },
  partial_offer: {
    id: "partial_offer",
    order: 3,
    shortLabel: "Частично подобрано",
    title: "Частично подобрано",
    buyerSummary: "Основная часть позиций оценена, по оставшейся идёт подбор. Доступен предварительный счёт",
    nextStepText: "Можно скачать предварительный счёт или дождаться оценки оставшейся позиции",
    buyerActionRequired: false,
    buyerActionLabel: "Можно проверить предложение и скачать предварительный счёт",
    tone: "amber",
    nextStages: ["ready_for_approval"],
  },
  ready_for_approval: {
    id: "ready_for_approval",
    order: 4,
    shortLabel: "Предложение готово",
    title: "Предложение готово",
    buyerSummary: "Все позиции подобраны, итоговая сумма и сроки отгрузки зафиксированы",
    nextStepText: "Проверьте позиции, скачайте счёт и оплатите заказ",
    buyerActionRequired: true,
    buyerActionLabel: "Проверьте позиции и оплатите счёт",
    tone: "indigo",
    nextStages: ["in_fulfillment"],
  },
  in_fulfillment: {
    id: "in_fulfillment",
    order: 5,
    shortLabel: "В отгрузке",
    title: "Передано в отгрузку",
    buyerSummary: "Оплата подтверждена, заказ комплектуется на складах поставщиков",
    nextStepText: "Ожидайте уведомление об отгрузке на электронную почту",
    buyerActionRequired: false,
    buyerActionLabel: null,
    tone: "emerald",
    nextStages: [],
  },
};

export const PROCESSING_STAGES: readonly ProcessingStageMeta[] = [
  PROCESSING_STAGE_MAP.received,
  PROCESSING_STAGE_MAP.matching,
  PROCESSING_STAGE_MAP.partial_offer,
  PROCESSING_STAGE_MAP.ready_for_approval,
  PROCESSING_STAGE_MAP.in_fulfillment,
];

export const PAYMENT_STATUS_MAP: Record<PaymentStatus, PaymentStatusMeta> = {
  not_invoiced: {
    id: "not_invoiced",
    label: "Счёт не выставлен",
    description: "Счёт появится после оценки товарных позиций",
    tone: "slate",
  },
  unpaid: {
    id: "unpaid",
    label: "Не оплачено",
    description: "Счёт сформирован, отгрузка начнётся после оплаты",
    tone: "amber",
  },
  awaiting_confirmation: {
    id: "awaiting_confirmation",
    label: "Проверяем оплату",
    description: "Уведомление об оплате получено, ожидаем подтверждение бухгалтерии",
    tone: "blue",
  },
  paid: {
    id: "paid",
    label: "Оплачено",
    description: "Оплата подтверждена, заказ в исполнении",
    tone: "emerald",
  },
};

export function getProcessingStageMeta(stageId: ProcessingStageId): ProcessingStageMeta {
  return PROCESSING_STAGE_MAP[stageId];
}

export function getPaymentStatusMeta(paymentStatus: PaymentStatus): PaymentStatusMeta {
  return PAYMENT_STATUS_MAP[paymentStatus];
}
