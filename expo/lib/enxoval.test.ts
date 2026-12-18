import { describe, expect, it } from "bun:test";

import { antiSummary } from "./anti-enxoval";
import { calculateClothes, effectiveItems, initialItems, shoppingSummary } from "./enxoval";

describe("regras do enxoval no celular", () => {
  it("julho, lavagem a cada 2 dias: 16, 20, 18 e 17 peças", () => {
    expect(calculateClothes(7, 1).map((s) => s.total)).toEqual([16, 20, 18, 17]);
  });
  it("julho com orçamento de 5000: estimado 6924, essenciais 4839, saldo 161", () => {
    const s = shoppingSummary(effectiveItems(initialItems, calculateClothes(7, 1)), 5000);
    expect([s.total, s.essentials, s.balance]).toEqual([6924, 4839, 161]);
  });
  it("Anti-Enxoval: 15 itens e economia potencial de 4510", () => {
    const s = antiSummary({});
    expect([s.total, s.potencial, s.confirmada]).toEqual([15, 4510, 0]);
  });
});
