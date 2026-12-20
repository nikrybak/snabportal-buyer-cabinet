export type CurrencyCode = "RUB";

export type ProcessingStageId =
  "received" | "matching" | "partial_offer" | "ready_for_approval" | "in_fulfillment";

export type PaymentStatus = "not_invoiced" | "unpaid" | "awaiting_confirmation" | "paid";

export type DemoScenarioId = ProcessingStageId;

export type ItemStatus = "matched" | "pending";

export type ItemFilter = "all" | "matched" | "pending";

export type ItemSortKey =
  "id" | "clientName" | "supplierName" | "quantity" | "unitPriceKopecks" | "lineTotalKopecks" | "shippingEta";

export type SortDirection = "asc" | "desc";

export interface ItemSortState {
  readonly key: ItemSortKey;
  readonly direction: SortDirection;
}

export type ThemeMode = "dark" | "light";

export type OrderEventActor = "system" | "manager" | "buyer";

export interface OrderEvent {
  readonly id: string;
  readonly timestampLabel: string;
  readonly title: string;
  readonly description: string;
  readonly actor: OrderEventActor;
  readonly tone: SemanticTone;
}

export interface PaymentReportInput {
  readonly paymentOrderNumber: string;
  readonly paymentDate: string;
  readonly attachmentName: string | null;
  readonly comment: string;
}

export interface ManagerInquiryInput {
  readonly itemId: number | null;
  readonly itemLabel: string | null;
  readonly message: string;
}

export type SemanticTone = "slate" | "blue" | "amber" | "emerald" | "indigo";

export interface PayerInfo {
  readonly name: string;
  readonly inn: string;
  readonly kpp: string;
  readonly address: string;
  readonly email: string;
  readonly isFictional: boolean;
  readonly note: string;
}

export interface SupplierInfo {
  readonly name: string;
  readonly note: string;
}

export interface InvoiceInfo {
  readonly number: string;
  readonly filename: string;
  readonly url: string;
  readonly isTraining: boolean;
  readonly note: string;
  readonly vatNote: string;
}

export interface BaseOrderItem {
  readonly id: number;
  readonly clientName: string;
  readonly quantity: number;
  readonly unit: string;
}

export interface MatchedOrderItem extends BaseOrderItem {
  readonly status: "matched";
  readonly supplierName: string;
  readonly supplierSku: string;
  readonly unitPriceKopecks: number;
  readonly lineTotalKopecks: number;
  readonly shippingEta: string;
  readonly isSimulatedInDemo?: boolean;
}

export interface PendingOrderItem extends BaseOrderItem {
  readonly status: "pending";
  readonly supplierName: null;
  readonly supplierSku: null;
  readonly unitPriceKopecks: null;
  readonly lineTotalKopecks: null;
  readonly shippingEta: null;
}

export type OrderItem = MatchedOrderItem | PendingOrderItem;

export interface RawOrderPayload {
  readonly number: string;
  readonly paymentStatus: PaymentStatus;
  readonly processedCount: number;
  readonly totalCount: number;
  readonly currency: CurrencyCode;
  readonly totalKopecks: number;
  readonly payer: PayerInfo;
  readonly invoice: Omit<InvoiceInfo, "vatNote">;
  readonly items: readonly OrderItem[];
  readonly processingNote: string;
}

export interface OrderViewModel {
  readonly number: string;
  readonly scenarioId: DemoScenarioId;
  readonly isCanonicalTrainingData: boolean;
  readonly processingStage: ProcessingStageId;
  readonly paymentStatus: PaymentStatus;
  readonly currency: CurrencyCode;
  readonly payer: PayerInfo;
  readonly supplier: SupplierInfo;
  readonly invoice: InvoiceInfo | null;
  readonly items: readonly OrderItem[];
  readonly processingNote: string;
  readonly updatedAtLabel: string;
}

export interface ProcessingStageMeta {
  readonly id: ProcessingStageId;
  readonly order: number;
  readonly shortLabel: string;
  readonly title: string;
  readonly buyerSummary: string;
  readonly nextStepText: string;
  readonly buyerActionRequired: boolean;
  readonly buyerActionLabel: string | null;
  readonly tone: SemanticTone;
  readonly nextStages: readonly ProcessingStageId[];
}

export interface PaymentStatusMeta {
  readonly id: PaymentStatus;
  readonly label: string;
  readonly description: string;
  readonly tone: SemanticTone;
}

export interface StageProgressStep {
  readonly meta: ProcessingStageMeta;
  readonly state: "completed" | "current" | "upcoming";
}

export interface ShippingEtaGroup {
  readonly eta: string;
  readonly count: number;
}

export interface OrderTotalsSummary {
  readonly totalCount: number;
  readonly matchedCount: number;
  readonly pendingCount: number;
  readonly totalQuantity: number;
  readonly matchedQuantity: number;
  readonly matchedTotalKopecks: number;
  readonly completionPercent: number;
  readonly isPreliminary: boolean;
  readonly pendingItems: readonly PendingOrderItem[];
  readonly etaGroups: readonly ShippingEtaGroup[];
}

export interface InvoiceAvailability {
  readonly canDownload: boolean;
  readonly mode: "unavailable" | "preliminary" | "final" | "paid";
  readonly badgeLabel: string;
  readonly description: string;
  readonly primaryCtaLabel: string;
}
