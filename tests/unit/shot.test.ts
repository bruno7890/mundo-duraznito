import { describe, expect, it } from "vitest";
import { isBasketShot } from "../../src/entrada/shot.ts";

describe("intento de enceste", () => {
  it("acepta un lanzamiento dirigido al aro", () => {
    expect(isBasketShot({
      releaseX: 295,
      releaseY: 120,
      targetX: 300,
      targetY: 125,
      dragDistance: 90,
      courtWidth: 400,
    })).toBe(true);
  });

  it("rechaza un lanzamiento lejos del aro", () => {
    expect(isBasketShot({
      releaseX: 80,
      releaseY: 230,
      targetX: 300,
      targetY: 125,
      dragDistance: 260,
      courtWidth: 400,
    })).toBe(false);
  });

  it("pide un arrastre mínimo para evitar activaciones accidentales", () => {
    expect(isBasketShot({
      releaseX: 300,
      releaseY: 125,
      targetX: 300,
      targetY: 125,
      dragDistance: 12,
      courtWidth: 400,
    })).toBe(false);
  });
});
