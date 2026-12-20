import { describe, expect, it } from "vitest";
import { formatInnKpp, formatKopecks, formatPositionsCount, formatQuantity, pluralize } from "@/domain";

describe("formatters", () => {
  it("formats whole ruble amounts without kopecks by default", () => {
    expect(formatKopecks(13178600)).toBe("131\u00A0786\u00A0₽");
    expect(formatKopecks(203800)).toBe("2\u00A0038\u00A0₽");
  });

  it("formats kopecks when fractional or explicitly requested", () => {
    expect(formatKopecks(13178650)).toBe("131\u00A0786,50\u00A0₽");
    expect(formatKopecks(13178600, { showKopecks: true })).toBe("131\u00A0786,00\u00A0₽");
  });

  it("formats quantity with non-breaking space", () => {
    expect(formatQuantity(8, "шт.")).toBe("8\u00A0шт.");
  });

  it("pluralizes Russian nouns accurately", () => {
    expect(pluralize(1, "позиция", "позиции", "позиций")).toBe("позиция");
    expect(pluralize(2, "позиция", "позиции", "позиций")).toBe("позиции");
    expect(pluralize(4, "позиция", "позиции", "позиций")).toBe("позиции");
    expect(pluralize(5, "позиция", "позиции", "позиций")).toBe("позиций");
    expect(pluralize(11, "позиция", "позиции", "позиций")).toBe("позиций");
    expect(pluralize(21, "позиция", "позиции", "позиций")).toBe("позиция");
    expect(formatPositionsCount(9)).toBe("9\u00A0позиций");
    expect(formatPositionsCount(1)).toBe("1\u00A0позиция");
  });

  it("formats INN and KPP", () => {
    expect(formatInnKpp("0000000000", "000000000")).toBe("ИНН 0000000000 / КПП 000000000");
  });
});
