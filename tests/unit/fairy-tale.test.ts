import { describe, expect, it } from "vitest";
import { FAIRY_TALE_TEXT, FAIRY_TALE_TITLE } from "../../src/content/fairy-tale.ts";

describe("cuento de Duraznito", () => {
  it("conserva el título y todos los párrafos entregados", () => {
    expect(FAIRY_TALE_TITLE).toBe("La leyenda de Duraznito y el guardián de las estrellas");
    expect(FAIRY_TALE_TEXT).toContain("En lo más alto de un valle encantado");
    expect(FAIRY_TALE_TEXT).toContain("Jaguar Yuza");
    expect(FAIRY_TALE_TEXT).toContain("nación de los alacranes");
    expect(FAIRY_TALE_TEXT).toContain("un simpático perro husky");
    expect(FAIRY_TALE_TEXT).toContain("hasta el universo entero abre sus puertas para ayudarnos.");
    expect(FAIRY_TALE_TEXT.trim().split("\n\n")).toHaveLength(6);
  });
});
