import cadaMartes from "../../canciones/Cada Martes.mp3";
import lucesCiudad from "../../canciones/División Minúscula - Las Luces De Esta Ciudad.mp3";
import sognare from "../../canciones/División Minúscula - Sognare.mp3";
import tanFuerte from "../../canciones/Tan Fuerte, Tan Frágil.mp3";

export const SONG_PLAYLIST = [
  { title: "Cada Martes", src: cadaMartes },
  { title: "División Minúscula - Las Luces De Esta Ciudad", src: lucesCiudad },
  { title: "División Minúscula - Sognare", src: sognare },
  { title: "Tan Fuerte, Tan Frágil", src: tanFuerte },
] as const;

export function previousTrackIndex(index: number, total: number): number {
  return Math.max(0, Math.min(total - 1, index - 1));
}

export function nextTrackIndex(index: number, total: number): number | null {
  const next = index + 1;
  return next < total ? next : null;
}
