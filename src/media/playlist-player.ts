import { nextTrackIndex, previousTrackIndex } from "./song-playlist.ts";

export interface PlaylistTrack {
  title: string;
  src: string;
}

export type PlaylistStatus = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

export interface PlaylistPlayerState {
  index: number;
  status: PlaylistStatus;
  track: PlaylistTrack;
}

export interface PlaylistAudio {
  src: string;
  currentTime: number;
  muted: boolean;
  paused: boolean;
  load(): void;
  play(): Promise<void>;
  pause(): void;
}

export function createPlaylistPlayer(
  audio: PlaylistAudio,
  tracks: readonly PlaylistTrack[],
  onChange: (state: PlaylistPlayerState) => void,
) {
  let index = 0;
  let status: PlaylistStatus = "idle";
  let loaded = false;

  function getState(): PlaylistPlayerState {
    return { index, status, track: tracks[index] };
  }

  function publish() {
    onChange(getState());
  }

  function loadCurrentTrack() {
    audio.src = tracks[index].src;
    audio.load();
    loaded = true;
  }

  async function play() {
    if (status === "playing" || status === "loading") return;
    await startCurrentTrack();
  }

  async function startCurrentTrack() {
    if (!loaded) loadCurrentTrack();
    status = "loading";
    publish();
    try {
      await audio.play();
      status = "playing";
    } catch {
      status = "error";
    }
    publish();
  }

  function pause() {
    if (status !== "playing") return;
    audio.pause();
    status = "paused";
    publish();
  }

  async function selectTrack(nextIndex: number, shouldPlay: boolean) {
    index = nextIndex;
    loaded = false;
    if (shouldPlay) {
      await startCurrentTrack();
      return;
    }
    status = "paused";
    publish();
  }

  async function next() {
    if (status === "loading") return;
    const nextIndex = nextTrackIndex(index, tracks.length);
    if (nextIndex === null) {
      audio.pause();
      audio.currentTime = 0;
      status = "ended";
      publish();
      return;
    }
    await selectTrack(nextIndex, status === "playing");
  }

  async function previous() {
    if (status === "loading") return;
    await selectTrack(previousTrackIndex(index, tracks.length), status === "playing");
  }

  async function ended() {
    const nextIndex = nextTrackIndex(index, tracks.length);
    if (nextIndex === null) {
      audio.pause();
      audio.currentTime = 0;
      status = "ended";
      publish();
      return;
    }
    await selectTrack(nextIndex, true);
  }

  function fail() {
    audio.pause();
    status = "error";
    publish();
  }

  function reset() {
    audio.pause();
    audio.currentTime = 0;
    audio.src = "";
    audio.load();
    loaded = false;
    index = 0;
    status = "idle";
    publish();
  }

  return { getState, play, pause, next, previous, ended, fail, reset };
}
