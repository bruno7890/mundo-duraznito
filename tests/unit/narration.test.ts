import { describe, expect, it, vi } from "vitest";
import { createNarration } from "../../src/media/narration.ts";

function speechMock(voices: Array<{ lang: string; name: string }> = []) {
  const synth = {
    getVoices: vi.fn(() => voices),
    speak: vi.fn(),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
  };
  class Utterance {
    lang = "";
    voice?: { lang: string };
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public text: string) {}
  }
  return { synth, Utterance };
}

describe("narración del cuento", () => {
  it("elige una voz española y configura el idioma de la narración", () => {
    const api = speechMock([{ lang: "en-US", name: "English" }, { lang: "es-MX", name: "Español" }]);
    const narration = createNarration("cuento", () => {}, api);
    narration.speak();
    expect(api.synth.speak).toHaveBeenCalledOnce();
    const utterance = api.synth.speak.mock.calls[0][0] as InstanceType<typeof api.Utterance>;
    expect(utterance.lang).toBe("es-MX");
    expect(utterance.voice).toEqual({ lang: "es-MX", name: "Español" });
  });

  it("usa español como idioma aunque no exista una voz española disponible", () => {
    const api = speechMock([{ lang: "en-US", name: "English" }]);
    createNarration("cuento", () => {}, api).speak();
    const utterance = api.synth.speak.mock.calls[0][0] as InstanceType<typeof api.Utterance>;
    expect(utterance.lang).toBe("es");
    expect(utterance.voice).toBeUndefined();
  });

  it("permite pausar, continuar y detener la narración", () => {
    const api = speechMock();
    const narration = createNarration("cuento", () => {}, api);
    narration.speak();
    narration.pause();
    narration.resume();
    narration.stop();
    expect(api.synth.pause).toHaveBeenCalledOnce();
    expect(api.synth.resume).toHaveBeenCalledOnce();
    expect(api.synth.cancel).toHaveBeenCalledTimes(2);
  });
});
