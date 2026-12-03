import { describe, expect, it } from "vitest";
import {
  COMPANION_BLOOM_POSITIONS,
  CENTRAL_STEM,
  VILLAGE_SIGN,
  WILDFLOWER_POSITIONS,
  VILLAGE_SIGN_TEXT,
} from "../../src/jardin/village.ts";

describe("decoración del pueblito", () => {
  it("muestra el nombre acordado en el letrero central", () => {
    expect(VILLAGE_SIGN_TEXT).toBe("Pueblito de Gryffindor");
    expect(VILLAGE_SIGN.width).toBeGreaterThanOrEqual(2.8);
    expect(VILLAGE_SIGN.height).toBeGreaterThanOrEqual(2.5);
    expect(VILLAGE_SIGN.z).toBeGreaterThan(0);
    expect(CENTRAL_STEM.y - CENTRAL_STEM.height / 2).toBeCloseTo(0);
    expect(CENTRAL_STEM.y + CENTRAL_STEM.height / 2).toBeGreaterThanOrEqual(
      VILLAGE_SIGN.y - VILLAGE_SIGN.height / 2,
    );
    expect(CENTRAL_STEM.z).toBe(VILLAGE_SIGN.z);
  });

  it("distribuye flores decorativas a ambos lados del camino", () => {
    expect(COMPANION_BLOOM_POSITIONS.length).toBeGreaterThanOrEqual(18);
    expect(COMPANION_BLOOM_POSITIONS.some(({ x }) => x < 0)).toBe(true);
    expect(COMPANION_BLOOM_POSITIONS.some(({ x }) => x > 0)).toBe(true);
  });

  it("reparte flores silvestres por los bordes", () => {
    expect(WILDFLOWER_POSITIONS.length).toBeGreaterThanOrEqual(16);
  });
});
