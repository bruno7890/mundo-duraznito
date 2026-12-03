import { describe, expect, it } from "vitest";
import { SONG_PLAYLIST, nextTrackIndex, previousTrackIndex } from "../../src/media/song-playlist.ts";

describe("playlist local del tercer tulipán", () => {
  it("presenta las cuatro canciones en orden alfabético por nombre", () => {
    expect(SONG_PLAYLIST.map(({ title }) => title)).toEqual([
      "Cada Martes",
      "División Minúscula - Las Luces De Esta Ciudad",
      "División Minúscula - Sognare",
      "Tan Fuerte, Tan Frágil",
    ]);
    expect(SONG_PLAYLIST).toHaveLength(4);
  });

  it("no retrocede antes de la primera pista", () => {
    expect(previousTrackIndex(0, SONG_PLAYLIST.length)).toBe(0);
  });

  it("avanza al índice siguiente dentro de la playlist", () => {
    expect(nextTrackIndex(1, SONG_PLAYLIST.length)).toBe(2);
  });

  it("no repite desde la última pista", () => {
    expect(nextTrackIndex(3, SONG_PLAYLIST.length)).toBeNull();
  });
});
