export interface ShotAttempt {
  releaseX: number;
  releaseY: number;
  targetX: number;
  targetY: number;
  dragDistance: number;
  courtWidth: number;
}

export function isBasketShot(attempt: ShotAttempt): boolean {
  if (attempt.dragDistance < 28 || attempt.courtWidth <= 0) return false;
  const tolerance = Math.max(58, attempt.courtWidth * 0.11);
  return Math.hypot(
    attempt.releaseX - attempt.targetX,
    attempt.releaseY - attempt.targetY,
  ) <= tolerance;
}
