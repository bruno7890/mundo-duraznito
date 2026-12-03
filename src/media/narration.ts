export interface NarrationVoice {
  lang: string;
}

export interface NarrationUtterance {
  lang: string;
  voice?: NarrationVoice;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

export interface NarrationApi {
  synth: {
    getVoices(): NarrationVoice[];
    speak(utterance: NarrationUtterance): void;
    cancel(): void;
    pause(): void;
    resume(): void;
  };
  Utterance: new (text: string) => NarrationUtterance;
}

export type NarrationState = "speaking" | "paused" | "stopped" | "unavailable";

export function createNarration(
  text: string,
  onState: (state: NarrationState) => void,
  api: NarrationApi | undefined = typeof window !== "undefined" && "speechSynthesis" in window
    ? ({
        synth: window.speechSynthesis,
        Utterance: window.SpeechSynthesisUtterance,
      } as unknown as NarrationApi)
    : undefined,
) {
  let utterance: NarrationUtterance | undefined;

  return {
    speak() {
      if (!api) {
        onState("unavailable");
        return;
      }
      api.synth.cancel();
      utterance = new api.Utterance(text);
      const spanishVoice = api.synth.getVoices().find((voice) => voice.lang.toLowerCase().startsWith("es"));
      utterance.lang = spanishVoice?.lang ?? "es";
      if (spanishVoice) utterance.voice = spanishVoice;
      utterance.onstart = () => onState("speaking");
      utterance.onend = () => onState("stopped");
      utterance.onerror = () => onState("stopped");
      api.synth.speak(utterance);
      onState("speaking");
    },
    pause() {
      api?.synth.pause();
      onState("paused");
    },
    resume() {
      api?.synth.resume();
      onState("speaking");
    },
    stop() {
      api?.synth.cancel();
      onState("stopped");
    },
  };
}
