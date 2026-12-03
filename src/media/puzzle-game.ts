import piece01 from "../../puzzle/pieza_01.png";
import piece02 from "../../puzzle/pieza_02.png";
import piece03 from "../../puzzle/pieza_03.png";
import piece04 from "../../puzzle/pieza_04.png";
import piece05 from "../../puzzle/pieza_05.png";
import piece06 from "../../puzzle/pieza_06.png";
import piece07 from "../../puzzle/pieza_07.png";
import piece08 from "../../puzzle/pieza_08.png";
import piece09 from "../../puzzle/pieza_09.png";
import finalImage from "../../puzzle/Retrato navideño de elfa gótica.png";

export const PUZZLE_PIECES = [
  { id: 0, src: piece01 },
  { id: 1, src: piece02 },
  { id: 2, src: piece03 },
  { id: 3, src: piece04 },
  { id: 4, src: piece05 },
  { id: 5, src: piece06 },
  { id: 6, src: piece07 },
  { id: 7, src: piece08 },
  { id: 8, src: piece09 },
] as const;

export const PUZZLE_FINAL_IMAGE = finalImage;

export interface PuzzleCellView {
  cellIndex: number;
  pieceId: number;
  src: string;
  ariaLabel: string;
}

export interface PuzzleCellRectangle {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export function puzzleCells(positions: readonly number[]): PuzzleCellView[] {
  return positions.map((pieceId, cellIndex) => ({
    cellIndex,
    pieceId,
    src: PUZZLE_PIECES[pieceId].src,
    ariaLabel: `Pieza ${pieceId + 1}, casilla ${cellIndex + 1}`,
  }));
}

export function findPuzzleTargetCell(
  rectangles: readonly PuzzleCellRectangle[],
  clientX: number,
  clientY: number,
): number | null {
  const targetIndex = rectangles.findIndex((rect) =>
    clientX >= rect.left && clientX < rect.right && clientY >= rect.top && clientY < rect.bottom);
  return targetIndex === -1 ? null : targetIndex;
}

export function isPuzzleSolved(positions: readonly number[]): boolean {
  return positions.length === PUZZLE_PIECES.length
    && positions.every((pieceId, cellIndex) => pieceId === cellIndex);
}

export function shufflePuzzle(random: () => number = Math.random): number[] {
  const positions = PUZZLE_PIECES.map(({ id }) => id);
  for (let index = positions.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [positions[index], positions[swapIndex]] = [positions[swapIndex], positions[index]];
  }
  if (isPuzzleSolved(positions)) {
    [positions[0], positions[1]] = [positions[1], positions[0]];
  }
  return positions;
}

export function swapPuzzlePieces(positions: readonly number[], from: number, to: number): number[] {
  const nextPositions = [...positions];
  if (
    from === to
    || from < 0
    || to < 0
    || from >= positions.length
    || to >= positions.length
  ) return nextPositions;
  [nextPositions[from], nextPositions[to]] = [nextPositions[to], nextPositions[from]];
  return nextPositions;
}

export function applyPuzzleSelection(
  positions: readonly number[],
  selectedCell: number | null,
  clickedCell: number,
): { positions: number[]; selectedCell: number | null; solved: boolean } {
  if (selectedCell === null) {
    return { positions: [...positions], selectedCell: clickedCell, solved: isPuzzleSolved(positions) };
  }
  if (selectedCell === clickedCell) {
    return { positions: [...positions], selectedCell: null, solved: isPuzzleSolved(positions) };
  }
  const nextPositions = swapPuzzlePieces(positions, selectedCell, clickedCell);
  return { positions: nextPositions, selectedCell: null, solved: isPuzzleSolved(nextPositions) };
}
