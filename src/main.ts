import "./styles.css";
import { isBasketShot } from "./entrada/shot.ts";
import { canEnterGarden, enterGarden as markGardenEntered, recordBasket, returnToCourt, startVisit } from "./app/flow.ts";
import { externalLinkForFlower, flowerExperience } from "./app/flower-card.ts";
import { FAIRY_TALE_TEXT, FAIRY_TALE_TITLE } from "./content/fairy-tale.ts";
import { createNarration, type NarrationState } from "./media/narration.ts";
import { createPlaylistPlayer, type PlaylistPlayerState } from "./media/playlist-player.ts";
import { SONG_PLAYLIST } from "./media/song-playlist.ts";
import { createPuzzleBoard } from "./ui/puzzle-board.ts";
import flowerVideoUrl from "../video-tulipan5.mp4";

const entry = document.querySelector<HTMLElement>("#screen-entry")!;
const garden = document.querySelector<HTMLElement>("#screen-garden")!;
const audio = document.querySelector<HTMLAudioElement>("#background-audio")!;
const soundToggle = document.querySelector<HTMLButtonElement>("#sound-toggle")!;
const soundIcon = soundToggle.querySelector<SVGElement>(".icon--sound")!;
const mutedIcon = soundToggle.querySelector<SVGElement>(".icon--muted")!;
const dialog = document.querySelector<HTMLDialogElement>("#gift-card")!;
const cardTitle = document.querySelector<HTMLElement>("#gift-card-title")!;
const cardCopy = document.querySelector<HTMLElement>("#gift-card-copy")!;
const flowerExternalLink = document.querySelector<HTMLAnchorElement>("#flower-external-link")!;
const fairyTaleBook = document.querySelector<HTMLElement>("#fairy-tale-book")!;
const fairyTaleText = document.querySelector<HTMLElement>("#fairy-tale-text")!;
const narrationPlay = document.querySelector<HTMLButtonElement>("#narration-play")!;
const narrationPause = document.querySelector<HTMLButtonElement>("#narration-pause")!;
const narrationResume = document.querySelector<HTMLButtonElement>("#narration-resume")!;
const narrationStop = document.querySelector<HTMLButtonElement>("#narration-stop")!;
const narrationStatus = document.querySelector<HTMLElement>("#narration-status")!;
const flowerVideoPanel = document.querySelector<HTMLElement>("#flower-video-panel")!;
const flowerVideo = document.querySelector<HTMLVideoElement>("#flower-video")!;
const videoToggle = document.querySelector<HTMLButtonElement>("#video-toggle")!;
const videoStatus = document.querySelector<HTMLElement>("#video-status")!;
const songPlayerPanel = document.querySelector<HTMLElement>("#song-player")!;
const vinylRecord = document.querySelector<HTMLElement>("#vinyl-record")!;
const songTitle = document.querySelector<HTMLElement>("#song-title")!;
const songToggle = document.querySelector<HTMLButtonElement>("#song-toggle")!;
const songPrevious = document.querySelector<HTMLButtonElement>("#song-previous")!;
const songNext = document.querySelector<HTMLButtonElement>("#song-next")!;
const songStatus = document.querySelector<HTMLElement>("#song-status")!;
const songAudio = document.querySelector<HTMLAudioElement>("#song-audio")!;
const puzzlePanel = document.querySelector<HTMLElement>("#puzzle-panel")!;
const puzzleBoardElement = document.querySelector<HTMLElement>("#puzzle-board")!;
const puzzleFinalImage = document.querySelector<HTMLImageElement>("#puzzle-final-image")!;
const puzzleCelebration = document.querySelector<HTMLElement>("#puzzle-celebration")!;
const puzzleStatus = document.querySelector<HTMLElement>("#puzzle-status")!;
const puzzleBoard = createPuzzleBoard({
  board: puzzleBoardElement,
  finalImage: puzzleFinalImage,
  celebration: puzzleCelebration,
  status: puzzleStatus,
});
const claimWand = document.querySelector<HTMLButtonElement>("#claim-wand")!;
const court = document.querySelector<HTMLElement>(".court")!;
const ball = document.querySelector<HTMLButtonElement>("#basketball")!;
const rim = document.querySelector<HTMLElement>(".rim")!;
const dots = document.querySelector<SVGGElement>("#trajectory-dots")!;
const confetti = document.querySelector<HTMLElement>("#confetti")!;
const entryHint = document.querySelector<HTMLElement>("#entry-hint")!;
const enterGarden = document.querySelector<HTMLButtonElement>("#enter-garden")!;
const flowerControls = document.querySelector<HTMLElement>("#flower-hotspots")!;
const moveStick = document.querySelector<HTMLButtonElement>("#move-stick")!;
const wandGame = document.querySelector<HTMLElement>("#wand-game")!;
const castSpellButton = document.querySelector<HTMLButtonElement>("#cast-spell")!;
const exitWandGame = document.querySelector<HTMLButtonElement>("#exit-wand-game")!;
const wandStatus = document.querySelector<HTMLElement>("#wand-status")!;

let disposeGarden: (() => void) | undefined;
let visitProgress = startVisit();
let beginWandGame = () => {};
let dragging = false;
let shotInProgress = false;
let startPointer = { x: 0, y: 0 };
let startBall = { left: 0, top: 0, centerX: 0, centerY: 0 };
let soundEnabled = true;
let restoreMusicAfterMedia = false;
let activeMedia: "narration" | "video" | "playlist" | undefined;
let narration = createNarration(FAIRY_TALE_TEXT, updateNarrationControls);
const playlistPlayer = createPlaylistPlayer(songAudio, SONG_PLAYLIST, updatePlaylistControls);

function updatePlaylistControls(state: PlaylistPlayerState) {
  songTitle.textContent = state.track.title;
  vinylRecord.classList.toggle("vinyl-record--playing", state.status === "playing");
  songToggle.textContent = state.status === "loading"
    ? "Cargando…"
    : state.status === "playing"
      ? "Pausar"
      : "Reproducir";
  songToggle.disabled = state.status === "loading";
  songPrevious.disabled = state.status === "loading" || state.index === 0;
  songNext.disabled = state.status === "loading" || state.index === SONG_PLAYLIST.length - 1;
  songStatus.textContent = state.status === "playing"
    ? `Reproduciendo canción ${state.index + 1} de ${SONG_PLAYLIST.length}.`
    : state.status === "loading"
      ? "Cargando canción."
      : state.status === "paused"
      ? "Reproducción pausada."
      : state.status === "ended"
        ? "Terminó la lista de canciones."
        : state.status === "error"
          ? "No se pudo reproducir esta canción."
          : "";
  if (state.status === "paused" || state.status === "ended" || state.status === "error" || state.status === "idle") {
    finishMedia("playlist");
  }
}

function updateNarrationControls(state: NarrationState) {
  const speaking = state === "speaking";
  const paused = state === "paused";
  narrationPlay.hidden = speaking || paused;
  narrationPause.hidden = !speaking;
  narrationResume.hidden = !paused;
  narrationStop.hidden = !speaking && !paused;
  narrationStatus.textContent = state === "unavailable"
    ? "La narración por voz no está disponible en este navegador; puedes leer el cuento aquí."
    : state === "speaking"
      ? "Narrando el cuento."
      : state === "paused"
        ? "Narración pausada."
        : "";
  if (state === "stopped" || state === "unavailable") finishMedia("narration");
}

function pauseMusicForMedia(media: "narration" | "video" | "playlist") {
  if (activeMedia && activeMedia !== media) stopActiveMedia();
  if (!activeMedia) restoreMusicAfterMedia = soundEnabled && !audio.paused;
  activeMedia = media;
  audio.pause();
}

function finishMedia(media: "narration" | "video" | "playlist") {
  if (activeMedia !== media) return;
  activeMedia = undefined;
  if (restoreMusicAfterMedia && soundEnabled && !garden.hidden) void audio.play().catch(() => undefined);
  restoreMusicAfterMedia = false;
}

function stopActiveMedia() {
  if (activeMedia === "narration") narration.stop();
  if (activeMedia === "video") {
    flowerVideo.pause();
    finishMedia("video");
  }
  if (activeMedia === "playlist") {
    playlistPlayer.reset();
    finishMedia("playlist");
  }
}

function resetFlowerMedia() {
  if (activeMedia) stopActiveMedia();
  narration.stop();
  flowerVideo.pause();
  flowerVideo.removeAttribute("src");
  flowerVideo.load();
  videoToggle.textContent = "Reproducir video";
  playlistPlayer.reset();
  puzzleBoard.reset();
}

function pointInCourt(rect: DOMRect, clientX: number, clientY: number) {
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function updateTrajectory(endX: number, endY: number) {
  const courtRect = court.getBoundingClientRect();
  const ballX = startBall.centerX;
  const ballY = startBall.centerY;
  const distanceX = endX - ballX;
  const distanceY = endY - ballY;
  const arcHeight = Math.min(90, Math.hypot(distanceX, distanceY) * 0.22);
  dots.replaceChildren();
  for (let index = 1; index <= 9; index += 1) {
    const t = index / 10;
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", String(ballX + distanceX * t));
    circle.setAttribute("cy", String(ballY + distanceY * t - Math.sin(t * Math.PI) * arcHeight));
    circle.setAttribute("r", String(2.3 + (1 - t) * 1.2));
    circle.setAttribute("class", "trajectory-dot");
    dots.append(circle);
  }
  const scaleX = 420 / courtRect.width;
  const scaleY = 300 / courtRect.height;
  const scaledDots = [...dots.children];
  scaledDots.forEach((dot) => {
    dot.setAttribute("cx", String(Number(dot.getAttribute("cx")) * scaleX));
    dot.setAttribute("cy", String(Number(dot.getAttribute("cy")) * scaleY));
  });
  entryHint.textContent = "Suelta el balón para lanzar";
}

function resetBall() {
  ball.classList.remove("basketball--dragging", "basketball--airborne");
  ball.style.left = "";
  ball.style.top = "";
  ball.style.bottom = "";
  ball.style.transform = "";
  dots.replaceChildren();
  dragging = false;
  shotInProgress = false;
}

function burstConfetti() {
  confetti.replaceChildren();
  const colors = ["#ffd166", "#f47735", "#f7f0a6", "#eb6b5d", "#fff5dd"];
  for (let index = 0; index < 44; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.setProperty("--confetti-x", `${(Math.random() - 0.5) * 300}px`);
    piece.style.setProperty("--confetti-y", `${-40 - Math.random() * 230}px`);
    piece.style.setProperty("--confetti-turn", `${Math.random() * 700 - 350}deg`);
    piece.style.setProperty("--confetti-color", colors[index % colors.length]);
    piece.style.setProperty("--confetti-delay", `${Math.random() * 220}ms`);
    confetti.append(piece);
  }
  confetti.classList.remove("confetti--burst");
  void confetti.offsetWidth;
  confetti.classList.add("confetti--burst");
}

function animateShot(scored: boolean, release?: { x: number; y: number }) {
  shotInProgress = true;
  ball.classList.add("basketball--airborne");
  const courtRect = court.getBoundingClientRect();
  const rimRect = rim.getBoundingClientRect();
  const targetLeft = scored
    ? rimRect.left - courtRect.left + rimRect.width / 2 - ball.offsetWidth / 2
    : (release?.x ?? startBall.centerX) - ball.offsetWidth / 2;
  const targetTop = scored
    ? rimRect.top - courtRect.top + rimRect.height / 2 - ball.offsetHeight / 2
    : (release?.y ?? startBall.centerY) - ball.offsetHeight / 2;
  const flightTop = Math.max(0, Math.min(startBall.top, targetTop) - Math.min(110, courtRect.height * 0.22));
  const flight = ball.animate([
    { left: `${startBall.left}px`, top: `${startBall.top}px`, transform: "rotate(0deg) scale(1)" },
    { left: `${(startBall.left + targetLeft) / 2}px`, top: `${flightTop}px`, transform: "rotate(300deg) scale(.82)" },
    { left: `${targetLeft}px`, top: `${targetTop}px`, transform: "rotate(720deg) scale(.65)" },
  ], { duration: 720, easing: "cubic-bezier(.22,.72,.28,1)", fill: "forwards" });

  flight.onfinish = () => {
    flight.cancel();
    if (scored) {
      visitProgress = recordBasket(visitProgress);
      enterGarden.disabled = !canEnterGarden(visitProgress);
      entryHint.textContent = "¡Canasta! Ahora puedes entrar al jardín";
      burstConfetti();
    } else {
      entryHint.textContent = "¡Casi! Prueba otra vez";
    }
    ball.animate([
      { transform: "translateY(0) rotate(0deg)" },
      { transform: "translateY(8px) rotate(120deg)" },
      { transform: "translateY(0) rotate(360deg)" },
    ], { duration: 360, easing: "ease-out" }).onfinish = () => resetBall();
  };
}

ball.addEventListener("pointerdown", (event) => {
  if (enterGarden.disabled === false || shotInProgress) return;
  event.preventDefault();
  dragging = true;
  ball.setPointerCapture(event.pointerId);
  ball.classList.add("basketball--dragging");
  const courtRect = court.getBoundingClientRect();
  const ballRect = ball.getBoundingClientRect();
  startBall = {
    left: ballRect.left - courtRect.left,
    top: ballRect.top - courtRect.top,
    centerX: ballRect.left - courtRect.left + ballRect.width / 2,
    centerY: ballRect.top - courtRect.top + ballRect.height / 2,
  };
  startPointer = { x: event.clientX, y: event.clientY };
  ball.style.left = `${startBall.left}px`;
  ball.style.top = `${startBall.top}px`;
  ball.style.bottom = "auto";
});

ball.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  const dx = event.clientX - startPointer.x;
  const dy = event.clientY - startPointer.y;
  ball.style.left = `${startBall.left + dx}px`;
  ball.style.top = `${startBall.top + dy}px`;
  updateTrajectory(startBall.centerX + dx, startBall.centerY + dy);
});

function releaseBall(event: PointerEvent) {
  if (!dragging) return;
  dragging = false;
  const courtRect = court.getBoundingClientRect();
  const ballRect = ball.getBoundingClientRect();
  const rimRect = rim.getBoundingClientRect();
  const release = pointInCourt(courtRect, ballRect.left + ballRect.width / 2, ballRect.top + ballRect.height / 2);
  const target = pointInCourt(courtRect, rimRect.left + rimRect.width / 2, rimRect.top + rimRect.height / 2);
  const distance = Math.hypot(event.clientX - startPointer.x, event.clientY - startPointer.y);
  ball.classList.remove("basketball--dragging");
  const scored = isBasketShot({
    releaseX: release.x,
    releaseY: release.y,
    targetX: target.x,
    targetY: target.y,
    dragDistance: distance,
    courtWidth: courtRect.width,
  });
  animateShot(scored, release);
}

ball.addEventListener("pointerup", releaseBall);
ball.addEventListener("pointercancel", releaseBall);

function showGarden() {
  visitProgress = markGardenEntered(visitProgress);
  entry.hidden = true;
  garden.hidden = false;
  if (!disposeGarden) {
    void import("./jardin/sunset.ts").then(({ createSunsetGarden }) => {
      if (!garden.hidden && !disposeGarden) {
        disposeGarden = createSunsetGarden(
          document.querySelector<HTMLCanvasElement>("#sunset-canvas")!,
          {
            flowerControls,
            moveStick,
            wandControls: wandGame,
            castSpellButton,
            exitWandGameButton: exitWandGame,
            wandStatus,
            onFlowerPicked(index, startWandGame) {
              resetFlowerMedia();
              cardTitle.textContent = `Tulipán ${index + 1}`;
              const experience = flowerExperience(index);
              const hasWand = experience === "wand";
              const externalLink = externalLinkForFlower(index);
              const hasPlaylist = experience === "playlist";
              const hasFairyTale = experience === "fairy-tale";
              const hasVideo = experience === "video";
              const hasPuzzle = experience === "puzzle";
              dialog.classList.toggle("gift-card--puzzle", hasPuzzle);
              cardCopy.textContent = hasWand
                ? "¡Reclamaste la súper varita mágica! El jardín necesita tu ayuda."
                : externalLink
                  ? "Aquí están las películas de Harry Potter."
                  : hasPlaylist
                    ? "Un pequeño rincón para escuchar tus canciones favoritas."
                    : hasFairyTale
                    ? FAIRY_TALE_TITLE
                    : hasVideo
                      ? "Un pequeño recuerdo en video para ti."
                      : hasPuzzle
                        ? "Arma este retrato navideño para descubrir la sorpresa."
                        : "Aquí guardaremos una cartita especial para Duraznito.";
              fairyTaleBook.hidden = !hasFairyTale;
              fairyTaleText.textContent = hasFairyTale ? FAIRY_TALE_TEXT : "";
              narrationStatus.textContent = "";
              if (hasFairyTale) narration = createNarration(FAIRY_TALE_TEXT, updateNarrationControls);
              flowerVideoPanel.hidden = !hasVideo;
              videoStatus.textContent = "";
              if (hasVideo) flowerVideo.src = flowerVideoUrl;
              songPlayerPanel.hidden = !hasPlaylist;
              puzzlePanel.hidden = !hasPuzzle;
              if (hasPuzzle) puzzleBoard.show();
              flowerExternalLink.hidden = !externalLink;
              if (externalLink) {
                flowerExternalLink.href = externalLink.href;
                flowerExternalLink.textContent = externalLink.label;
              }
              claimWand.hidden = !hasWand;
              beginWandGame = startWandGame;
              dialog.showModal();
            },
          },
        );
      }
    });
  }
  if (soundEnabled) void audio.play().catch(() => {
    audio.pause();
    soundEnabled = false;
    soundToggle.setAttribute("aria-label", "Activar sonido");
    soundIcon.toggleAttribute("hidden", true);
    mutedIcon.toggleAttribute("hidden", false);
  });
}

function showEntry() {
  resetFlowerMedia();
  visitProgress = returnToCourt();
  garden.hidden = true;
  entry.hidden = false;
  enterGarden.disabled = true;
  audio.pause();
  disposeGarden?.();
  disposeGarden = undefined;
}

enterGarden.addEventListener("click", showGarden);
document.querySelector<HTMLButtonElement>("#back-to-entry")!.addEventListener("click", showEntry);
claimWand.addEventListener("click", () => {
  dialog.close();
  beginWandGame();
});
exitWandGame.addEventListener("click", () => {
  wandGame.hidden = true;
  document.querySelector("#screen-garden")?.classList.remove("wand-active");
});

dialog.addEventListener("close", resetFlowerMedia);
narrationPlay.addEventListener("click", () => {
  pauseMusicForMedia("narration");
  narration.speak();
});
narrationPause.addEventListener("click", () => narration.pause());
narrationResume.addEventListener("click", () => narration.resume());
narrationStop.addEventListener("click", () => narration.stop());
videoToggle.addEventListener("click", () => {
  if (!flowerVideo.paused) {
    flowerVideo.pause();
    return;
  }
  pauseMusicForMedia("video");
  flowerVideo.muted = !soundEnabled;
  void flowerVideo.play().catch(() => {
    finishMedia("video");
    videoStatus.textContent = "No se pudo reproducir el video.";
  });
});
flowerVideo.addEventListener("play", () => {
  videoToggle.textContent = "Pausar video";
});
flowerVideo.addEventListener("pause", () => {
  videoToggle.textContent = "Reproducir video";
  finishMedia("video");
});
flowerVideo.addEventListener("ended", () => finishMedia("video"));

songToggle.addEventListener("click", () => {
  if (playlistPlayer.getState().status === "playing") {
    playlistPlayer.pause();
    return;
  }
  pauseMusicForMedia("playlist");
  void playlistPlayer.play();
});
songPrevious.addEventListener("click", () => void playlistPlayer.previous());
songNext.addEventListener("click", () => void playlistPlayer.next());
songAudio.addEventListener("ended", () => void playlistPlayer.ended());
songAudio.addEventListener("error", () => playlistPlayer.fail());

soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (activeMedia === "narration") narration.stop();
  flowerVideo.muted = !soundEnabled;
  songAudio.muted = !soundEnabled;
  if (soundEnabled && !activeMedia) {
    void audio.play().catch(() => undefined);
  } else if (!soundEnabled) {
    audio.pause();
  }
  soundToggle.setAttribute("aria-label", soundEnabled ? "Silenciar sonido" : "Activar sonido");
  soundIcon.toggleAttribute("hidden", !soundEnabled);
  mutedIcon.toggleAttribute("hidden", soundEnabled);
});

window.addEventListener("pagehide", () => disposeGarden?.(), { once: true });
