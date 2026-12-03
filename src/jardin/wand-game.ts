export interface ScorpionState {
  id: number;
  alive: boolean;
}

export function createScorpions(): ScorpionState[] {
  return Array.from({ length: 5 }, (_, id) => ({ id, alive: true }));
}

export function remainingScorpions(scorpions: ScorpionState[]): number {
  return scorpions.filter((scorpion) => scorpion.alive).length;
}

export function castSpell(
  scorpions: ScorpionState[],
  selectedId: number | null,
): { scorpions: ScorpionState[]; defeatedId: number | null } {
  if (selectedId === null || !scorpions.some((scorpion) => scorpion.id === selectedId && scorpion.alive)) {
    return { scorpions, defeatedId: null };
  }

  return {
    scorpions: scorpions.map((scorpion) =>
      scorpion.id === selectedId ? { ...scorpion, alive: false } : scorpion,
    ),
    defeatedId: selectedId,
  };
}
