import { describe, expect, it } from "vitest";
import { castSpell, createScorpions, remainingScorpions } from "../../src/jardin/wand-game.ts";

describe("súper varita mágica", () => {
  it("comienza con cinco escorpiones alrededor del claro", () => {
    expect(remainingScorpions(createScorpions())).toBe(5);
  });

  it("no lanza el hechizo si no se eligió un objetivo", () => {
    const scorpions = createScorpions();
    const result = castSpell(scorpions, null);

    expect(result.defeatedId).toBeNull();
    expect(remainingScorpions(result.scorpions)).toBe(5);
  });

  it("elimina solo al escorpión seleccionado", () => {
    const result = castSpell(createScorpions(), 2);

    expect(result.defeatedId).toBe(2);
    expect(remainingScorpions(result.scorpions)).toBe(4);
    expect(result.scorpions[2]?.alive).toBe(false);
    expect(result.scorpions[1]?.alive).toBe(true);
  });

  it("no vuelve a lanzar sobre un escorpión eliminado", () => {
    const firstCast = castSpell(createScorpions(), 2);
    const secondCast = castSpell(firstCast.scorpions, 2);

    expect(secondCast.defeatedId).toBeNull();
    expect(remainingScorpions(secondCast.scorpions)).toBe(4);
  });
});
