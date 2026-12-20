import { describe, expect, it } from "vitest";
import { DEMO_SCENARIO_OPTIONS, isValidScenarioId } from "@/config";
import { BASE_ORDER, buildOrderForScenario, resolvePublicAssetUrl } from "@/data";
import { calculateOrderSummary } from "@/domain";

describe("demoScenarios & asset URLs", () => {
  it("preserves exact canonical order.json data in partial_offer scenario", () => {
    const order = buildOrderForScenario("partial_offer");
    const summary = calculateOrderSummary(order.items);

    expect(order.isCanonicalTrainingData).toBe(true);
    expect(order.number).toBe(BASE_ORDER.number);
    expect(order.paymentStatus).toBe("unpaid");
    expect(order.invoice?.number).toBe("DEMO-853933");
    expect(summary.matchedCount).toBe(9);
    expect(summary.totalCount).toBe(10);
    expect(summary.matchedTotalKopecks).toBe(13178600);
  });

  it("builds consistent item counts and payment statuses across all 5 scenarios", () => {
    const scenarios = DEMO_SCENARIO_OPTIONS.map((option) => buildOrderForScenario(option.id));

    expect(scenarios.map((s) => calculateOrderSummary(s.items).matchedCount)).toEqual([0, 5, 9, 10, 10]);
    expect(scenarios.map((s) => s.paymentStatus)).toEqual([
      "not_invoiced",
      "not_invoiced",
      "unpaid",
      "unpaid",
      "paid",
    ]);
  });

  it("validates scenario ids", () => {
    expect(isValidScenarioId("partial_offer")).toBe(true);
    expect(isValidScenarioId("unknown")).toBe(false);
    expect(isValidScenarioId(null)).toBe(false);
  });

  it("resolves public asset URLs for both root and subpath deployments", () => {
    expect(resolvePublicAssetUrl("/materials/invoice-demo.pdf", "/")).toBe("/materials/invoice-demo.pdf");
    expect(resolvePublicAssetUrl("/materials/invoice-demo.pdf", "./")).toBe("./materials/invoice-demo.pdf");
    expect(resolvePublicAssetUrl("materials/invoice-demo.pdf", "/buyer-portal")).toBe(
      "/buyer-portal/materials/invoice-demo.pdf",
    );
  });
});
