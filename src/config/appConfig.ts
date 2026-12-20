import type { DemoScenarioId, SupplierInfo } from "@/domain";

export interface DemoScenarioOption {
  readonly id: DemoScenarioId;
  readonly label: string;
  readonly sublabel: string;
  readonly isCanonical?: boolean;
}

export const APP_CONFIG = {
  brandName: "СнабПортал",
  brandSubtitle: "Кабинет покупателя",
  scenarioQueryParam: "scenario",
  defaultScenario: "partial_offer" as DemoScenarioId,
  vatNote: "Отдельное начисление НДС не предусмотрено",
  trainingFooterNote: "Прототип кабинета покупателя на тестовых данных",
} as const;

export const SUPPLIER_INFO: SupplierInfo = {
  name: 'ООО "Учебный поставщик"',
  note: 'ИНН 0000000000 / КПП 000000000, ПАО "Учебный банк"',
};

export const DEMO_SCENARIO_OPTIONS: readonly DemoScenarioOption[] = [
  {
    id: "received",
    label: "1. Принята",
    sublabel: "0 из 10 - без счёта",
  },
  {
    id: "matching",
    label: "2. Подбор",
    sublabel: "5 из 10 - оценка",
  },
  {
    id: "partial_offer",
    label: "3. 9/10 (база)",
    sublabel: "Частично подобрано - исходные данные",
    isCanonical: true,
  },
  {
    id: "ready_for_approval",
    label: "4. Готово",
    sublabel: "10 из 10 - к оплате",
  },
  {
    id: "in_fulfillment",
    label: "5. Отгрузка",
    sublabel: "10 из 10 - оплачено",
  },
];

export function isValidScenarioId(value: string | null): value is DemoScenarioId {
  return DEMO_SCENARIO_OPTIONS.some((option) => option.id === value);
}
