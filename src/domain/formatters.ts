import type { CurrencyCode } from "./types";

const NBSP = "\u00A0";

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  RUB: "₽",
};

export interface FormatKopecksOptions {
  readonly showKopecks?: boolean;
  readonly currency?: CurrencyCode;
}

export function formatKopecks(kopecks: number, options: FormatKopecksOptions = {}): string {
  const { showKopecks = false, currency = "RUB" } = options;
  const rubles = kopecks / 100;
  const hasFraction = kopecks % 100 !== 0;
  const fractionDigits = showKopecks || hasFraction ? 2 : 0;

  const formatted = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rubles);

  return `${formatted}${NBSP}${CURRENCY_SYMBOLS[currency]}`;
}

export function formatQuantity(quantity: number, unit: string): string {
  return `${quantity}${NBSP}${unit}`;
}

export function pluralize(count: number, one: string, few: string, many: string): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;

  if (abs > 10 && abs < 20) {
    return many;
  }
  if (lastDigit > 1 && lastDigit < 5) {
    return few;
  }
  if (lastDigit === 1) {
    return one;
  }
  return many;
}

export function formatPositionsCount(count: number): string {
  return `${count}${NBSP}${pluralize(count, "позиция", "позиции", "позиций")}`;
}

export function formatInnKpp(inn: string, kpp: string): string {
  return `ИНН ${inn} / КПП ${kpp}`;
}
