import { describe, expect, it } from "vitest";
import {
  canEnterGarden,
  enterGarden,
  recordBasket,
  returnToCourt,
  startVisit,
} from "../../src/app/flow.ts";

describe("acceso al jardín", () => {
  it("se mantiene bloqueado hasta encestar", () => {
    expect(canEnterGarden(startVisit())).toBe(false);
  });

  it("se habilita después del primer enceste", () => {
    expect(canEnterGarden(recordBasket(startVisit()))).toBe(true);
  });

  it("no acepta puntuaciones negativas", () => {
    expect(canEnterGarden({ basketsSinceReturn: -1, inGarden: false })).toBe(false);
  });

  it("vuelve a bloquear el jardín al regresar a la cancha hasta encestar otra vez", () => {
    const firstVisit = enterGarden(recordBasket(startVisit()));
    const backAtCourt = returnToCourt();

    expect(canEnterGarden(firstVisit)).toBe(false);
    expect(canEnterGarden(backAtCourt)).toBe(false);
    expect(canEnterGarden(recordBasket(backAtCourt))).toBe(true);
  });
});
