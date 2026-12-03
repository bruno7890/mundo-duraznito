export interface VisitProgress {
  basketsSinceReturn: number;
  inGarden: boolean;
}

export function startVisit(): VisitProgress {
  return { basketsSinceReturn: 0, inGarden: false };
}

export function recordBasket(progress: VisitProgress): VisitProgress {
  return { ...progress, basketsSinceReturn: progress.basketsSinceReturn + 1 };
}

export function enterGarden(progress: VisitProgress): VisitProgress {
  return canEnterGarden(progress) ? { ...progress, inGarden: true } : progress;
}

export function returnToCourt(): VisitProgress {
  return { basketsSinceReturn: 0, inGarden: false };
}

export function canEnterGarden(progress: VisitProgress): boolean {
  return Number.isFinite(progress.basketsSinceReturn)
    && progress.basketsSinceReturn > 0
    && !progress.inGarden;
}
