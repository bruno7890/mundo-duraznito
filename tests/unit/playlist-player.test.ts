import { describe, expect, it, vi } from "vitest";
import { SONG_PLAYLIST } from "../../src/media/song-playlist.ts";
import { createPlaylistPlayer } from "../../src/media/playlist-player.ts";

function audioMock() {
  return {
    src: "",
    currentTime: 0,
    muted: false,
    paused: true,
    load: vi.fn(),
    play: vi.fn(async function (this: { paused: boolean }) {
      this.paused = false;
    }),
    pause: vi.fn(function (this: { paused: boolean }) {
      this.paused = true;
    }),
  };
}

describe("reproductor de la playlist", () => {
  it("reproduce bajo demanda la primera canción", async () => {
    const audio = audioMock();
    const onChange = vi.fn();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, onChange);

    expect(audio.load).not.toHaveBeenCalled();
    await player.play();

    expect(audio.src).toContain("Cada%20Martes");
    expect(audio.play).toHaveBeenCalledOnce();
    expect(player.getState()).toMatchObject({ index: 0, status: "playing" });
  });

  it("mantiene el vinilo quieto mientras espera que arranque la pista", async () => {
    const audio = audioMock();
    let startPlayback!: () => void;
    audio.play.mockImplementationOnce(() => new Promise<void>((resolve) => {
      startPlayback = resolve;
    }));
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    const starting = player.play();

    expect(player.getState().status).toBe("loading");
    startPlayback();
    await starting;
    expect(player.getState().status).toBe("playing");
  });

  it("avanza en el evento de fin y reproduce la siguiente pista", async () => {
    const audio = audioMock();
    const onChange = vi.fn();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, onChange);
    await player.play();
    onChange.mockClear();
    await player.ended();

    expect(player.getState()).toMatchObject({ index: 1, status: "playing" });
    expect(audio.src).toContain("Divisi%C3%B3n");
    expect(audio.play).toHaveBeenCalledTimes(2);
    expect(onChange.mock.calls.map(([state]) => state.status)).not.toContain("idle");
  });

  it("detiene la playlist al terminar la última canción", async () => {
    const audio = audioMock();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    await player.play();
    await player.next();
    await player.next();
    await player.next();
    await player.next();

    expect(player.getState()).toMatchObject({ index: 3, status: "ended" });
    expect(audio.paused).toBe(true);
  });

  it("pausa y retoma la canción actual", async () => {
    const audio = audioMock();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    await player.play();
    player.pause();

    expect(player.getState().status).toBe("paused");
    expect(audio.paused).toBe(true);
    await player.play();
    expect(player.getState().status).toBe("playing");
  });

  it("expone un estado de error si play falla", async () => {
    const audio = audioMock();
    audio.play.mockRejectedValueOnce(new Error("play failed"));
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    await player.play();

    expect(player.getState().status).toBe("error");
  });

  it("expone un estado de error cuando el medio falla después de iniciar", async () => {
    const audio = audioMock();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    await player.play();
    player.fail();

    expect(player.getState().status).toBe("error");
  });

  it("detiene y descarga la pista al reiniciar el reproductor", async () => {
    const audio = audioMock();
    const player = createPlaylistPlayer(audio, SONG_PLAYLIST, () => {});
    await player.play();
    player.reset();

    expect(player.getState()).toMatchObject({ index: 0, status: "idle" });
    expect(audio.src).toBe("");
    expect(audio.paused).toBe(true);
  });
});
