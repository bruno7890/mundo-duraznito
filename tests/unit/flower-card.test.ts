import { describe, expect, it } from "vitest";
import { externalLinkForFlower, flowerExperience } from "../../src/app/flower-card.ts";

describe("enlaces de las cartitas", () => {
  it("ofrece la carpeta de películas de Harry Potter desde el segundo tulipán", () => {
    expect(externalLinkForFlower(1)).toEqual({
      href: "https://drive.google.com/drive/folders/1pPUBRBiRpQCdo8aihUYA2NlPFxtqBcWL?usp=drive_link",
      label: "Ver películas de Harry Potter",
    });
  });

  it("no muestra ese enlace en los demás tulipanes", () => {
    expect(externalLinkForFlower(0)).toBeNull();
    expect(externalLinkForFlower(2)).toBeNull();
  });

  it("asigna el cuento al cuarto y el video al quinto tulipán", () => {
    expect(flowerExperience(3)).toBe("fairy-tale");
    expect(flowerExperience(4)).toBe("video");
    expect(flowerExperience(2)).toBe("playlist");
  });

  it("asigna el reproductor musical al tercer tulipán", () => {
    expect(flowerExperience(2)).toBe("playlist");
  });

  it("asigna el rompecabezas al sexto tulipán", () => {
    expect(flowerExperience(5)).toBe("puzzle");
  });
});
