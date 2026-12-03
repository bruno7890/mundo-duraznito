import { describe, expect, it } from "vitest";
import { PUZZLE_FINAL_IMAGE, PUZZLE_PIECES, applyPuzzleSelection, findPuzzleTargetCell, isPuzzleSolved, puzzleCells, shufflePuzzle, swapPuzzlePieces } from "../../src/media/puzzle-game.ts";

describe("rompecabezas navideño", () => {
  it("registra las nueve piezas en orden de lectura y el retrato final", () => {
    expect(PUZZLE_PIECES.map(({ id }) => id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(PUZZLE_PIECES[0].src).toContain("pieza_01");
    expect(PUZZLE_PIECES[8].src).toContain("pieza_09");
    expect(PUZZLE_FINAL_IMAGE).toContain("Retrato");
  });

  it("mezcla todas las piezas y evita iniciar ya resuelto", () => {
    const positions = shufflePuzzle(() => 0.5);
    expect([...positions].sort((left, right) => left - right)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(isPuzzleSolved(positions)).toBe(false);
  });

  it("intercambia dos piezas y conserva todas las demás", () => {
    expect(swapPuzzlePieces([1, 0, 2, 3, 4, 5, 6, 7, 8], 0, 2)).toEqual([
      2, 0, 1, 3, 4, 5, 6, 7, 8,
    ]);
  });

  it("no cambia nada si se suelta en la misma casilla", () => {
    const positions = [1, 0, 2, 3, 4, 5, 6, 7, 8];
    expect(swapPuzzlePieces(positions, 0, 0)).toEqual(positions);
  });

  it("reconoce solo el orden correcto como solución", () => {
    expect(isPuzzleSolved([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(true);
    expect(isPuzzleSolved([1, 0, 2, 3, 4, 5, 6, 7, 8])).toBe(false);
  });

  it("selecciona una pieza antes de intercambiarla por otra", () => {
    const positions = [1, 0, 2, 3, 4, 5, 6, 7, 8];
    const selected = applyPuzzleSelection(positions, null, 0);
    expect(selected).toMatchObject({ positions, selectedCell: 0, solved: false });
    const result = applyPuzzleSelection(selected.positions, selected.selectedCell, 1);
    expect(result).toEqual({
      positions: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      selectedCell: null,
      solved: true,
    });
  });

  it("quita la selección si se vuelve a activar la misma pieza", () => {
    const result = applyPuzzleSelection([1, 0, 2, 3, 4, 5, 6, 7, 8], 0, 0);
    expect(result).toMatchObject({ positions: [1, 0, 2, 3, 4, 5, 6, 7, 8], selectedCell: null });
  });

  it("genera nueve celdas con etiquetas accesibles y la pieza asignada", () => {
    const cells = puzzleCells([1, 0, 2, 3, 4, 5, 6, 7, 8]);
    expect(cells).toHaveLength(9);
    expect(cells[0]).toMatchObject({
      cellIndex: 0,
      pieceId: 1,
      src: PUZZLE_PIECES[1].src,
      ariaLabel: "Pieza 2, casilla 1",
    });
  });

  it("encuentra la casilla bajo el puntero y descarta coordenadas exteriores", () => {
    const rectangles = [
      { left: 0, top: 0, right: 100, bottom: 100 },
      { left: 100, top: 0, right: 200, bottom: 100 },
    ];
    expect(findPuzzleTargetCell(rectangles, 150, 50)).toBe(1);
    expect(findPuzzleTargetCell(rectangles, 250, 50)).toBeNull();
  });
});
