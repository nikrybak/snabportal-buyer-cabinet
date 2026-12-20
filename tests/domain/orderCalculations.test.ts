import { describe, expect, it } from "vitest";
import { BASE_ORDER, buildOrderForScenario } from "@/data";
import {
  buildExportFilename,
  buildInvoiceFilename,
  buildItemsCsv,
  calculateOrderSummary,
  extractLeadingDays,
  filterAndSortItems,
  resolveInvoiceAvailability,
  resolveStageProgress,
  toggleSortState,
} from "@/domain";

describe("orderCalculations & csvExport", () => {
  it("computes exact canonical summary matching order.json (9/10, 131 786 RUB, 106 pcs)", () => {
    const summary = calculateOrderSummary(BASE_ORDER.items);

    expect(summary.totalCount).toBe(10);
    expect(summary.matchedCount).toBe(9);
    expect(summary.pendingCount).toBe(1);
    expect(summary.totalQuantity).toBe(106);
    expect(summary.matchedQuantity).toBe(102);
    expect(summary.matchedTotalKopecks).toBe(13178600);
    expect(summary.matchedTotalKopecks).toBe(BASE_ORDER.totalKopecks);
    expect(summary.completionPercent).toBe(90);
    expect(summary.isPreliminary).toBe(true);
    expect(summary.pendingItems).toHaveLength(1);
    expect(summary.pendingItems[0]!.id).toBe(10);
    expect(summary.etaGroups).toEqual([
      { eta: "2-3 рабочих дня после оплаты", count: 7 },
      { eta: "5-7 рабочих дней после оплаты", count: 2 },
    ]);
  });

  it("handles empty item list safely", () => {
    const summary = calculateOrderSummary([]);
    expect(summary.completionPercent).toBe(0);
    expect(summary.isPreliminary).toBe(false);
    expect(summary.matchedTotalKopecks).toBe(0);
    expect(summary.totalQuantity).toBe(0);
  });

  it("extracts leading days from shipping ETA strings", () => {
    expect(extractLeadingDays("2-3 рабочих дня после оплаты")).toBe(2);
    expect(extractLeadingDays("5-7 рабочих дней после оплаты")).toBe(5);
    expect(extractLeadingDays(null)).toBe(Number.POSITIVE_INFINITY);
    expect(extractLeadingDays("уточняется")).toBe(Number.POSITIVE_INFINITY);
  });

  it("resolves 5-step stage progress accurately", () => {
    const steps = resolveStageProgress("partial_offer");
    expect(steps.map((step) => step.state)).toEqual([
      "completed",
      "completed",
      "current",
      "upcoming",
      "upcoming",
    ]);
  });

  it("toggles sort state and sorts by every column cleanly", () => {
    expect(toggleSortState({ key: "id", direction: "asc" }, "id")).toEqual({
      key: "id",
      direction: "desc",
    });
    expect(toggleSortState({ key: "id", direction: "asc" }, "lineTotalKopecks")).toEqual({
      key: "lineTotalKopecks",
      direction: "desc",
    });
    expect(toggleSortState({ key: "lineTotalKopecks", direction: "desc" }, "clientName")).toEqual({
      key: "clientName",
      direction: "asc",
    });

    const pendingOnly = filterAndSortItems(BASE_ORDER.items, "", "pending", {
      key: "id",
      direction: "asc",
    });
    expect(pendingOnly).toHaveLength(1);
    expect(pendingOnly[0]!.id).toBe(10);

    const bySku = filterAndSortItems(BASE_ORDER.items, "DEMO-008", "all", {
      key: "id",
      direction: "asc",
    });
    expect(bySku).toHaveLength(1);
    expect(bySku[0]!.id).toBe(8);

    const byTotalDesc = filterAndSortItems(BASE_ORDER.items, "", "all", {
      key: "lineTotalKopecks",
      direction: "desc",
    });
    expect(byTotalDesc[0]!.id).toBe(8); // 48 700 RUB
    expect(byTotalDesc[byTotalDesc.length - 1]!.id).toBe(10); // pending last

    const byPriceAsc = filterAndSortItems(BASE_ORDER.items, "", "all", {
      key: "unitPriceKopecks",
      direction: "asc",
    });
    expect(byPriceAsc[0]!.id).toBe(7); // 190 RUB
    expect(byPriceAsc[byPriceAsc.length - 1]!.id).toBe(10);

    const byQtyDesc = filterAndSortItems(BASE_ORDER.items, "", "all", {
      key: "quantity",
      direction: "desc",
    });
    expect(byQtyDesc[0]!.id).toBe(2); // 32 pcs

    const bySupplierAsc = filterAndSortItems(BASE_ORDER.items, "", "all", {
      key: "supplierName",
      direction: "asc",
    });
    expect(bySupplierAsc[bySupplierAsc.length - 1]!.id).toBe(10);

    const byEtaAsc = filterAndSortItems(BASE_ORDER.items, "", "all", {
      key: "shippingEta",
      direction: "asc",
    });
    expect(byEtaAsc[0]!.id).toBe(1);
    expect(byEtaAsc[byEtaAsc.length - 1]!.id).toBe(10);
  });

  it("builds 1-to-1 table UTF-8 BOM CSV and structured filenames with scopes and timestamp", () => {
    const csv = buildItemsCsv(BASE_ORDER.items);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    const lines = csv.slice(1).split("\r\n");
    expect(lines).toHaveLength(12); // header + fixed summary + 10 items
    expect(lines[0]).toBe("№;Ваша заявка;Предложение поставщика;Кол-во;Цена;Сумма;Срок отгрузки");
    expect(lines[1]).toContain("Σ;Итого (9 из 10 поз.);Предварительный итог - без 1 поз.");
    expect(lines[1]).toContain("131\u00A0786\u00A0₽");
    expect(lines[11]).toContain("10;Тройник DN160/110 45°;Ожидает подбора");

    const now = new Date(2026, 11, 20, 6, 46, 31);
    expect(buildExportFilename({ orderNumber: "853933", filter: "all", now })).toBe(
      "СнабПортал. Заявка 853933. Все позиции. 2026-12-20 06-46-31.csv",
    );
    expect(buildExportFilename({ orderNumber: "853933", filter: "matched", query: "DN160", now })).toBe(
      "СнабПортал. Заявка 853933. Подобранные. Поиск DN160. 2026-12-20 06-46-31.csv",
    );
    expect(buildInvoiceFilename("DEMO-853933", "853933")).toBe(
      "СнабПортал. Счёт DEMO-853933. Заявка 853933.pdf",
    );
  });

  it("resolves invoice availability across all lifecycle modes", () => {
    const received = buildOrderForScenario("received");
    expect(resolveInvoiceAvailability(received, calculateOrderSummary(received.items)).mode).toBe(
      "unavailable",
    );

    const partial = buildOrderForScenario("partial_offer");
    expect(resolveInvoiceAvailability(partial, calculateOrderSummary(partial.items)).mode).toBe(
      "preliminary",
    );

    const ready = buildOrderForScenario("ready_for_approval");
    expect(resolveInvoiceAvailability(ready, calculateOrderSummary(ready.items)).mode).toBe("final");

    const paid = buildOrderForScenario("in_fulfillment");
    expect(resolveInvoiceAvailability(paid, calculateOrderSummary(paid.items)).mode).toBe("paid");
  });
});
