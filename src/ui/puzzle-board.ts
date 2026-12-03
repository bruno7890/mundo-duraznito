import {
  PUZZLE_FINAL_IMAGE,
  PUZZLE_PIECES,
  applyPuzzleSelection,
  findPuzzleTargetCell,
  isPuzzleSolved,
  puzzleCells,
  shufflePuzzle,
  swapPuzzlePieces,
} from "../media/puzzle-game.ts";

interface DragState {
  sourceCell: number;
  pointerId: number;
  startX: number;
  startY: number;
  rectangles: DOMRect[];
  moved: boolean;
}

export interface PuzzleBoardOptions {
  board: HTMLElement;
  finalImage: HTMLImageElement;
  celebration: HTMLElement;
  status: HTMLElement;
}

export function createPuzzleBoard(options: PuzzleBoardOptions) {
  let positions = shufflePuzzle();
  let selectedCell: number | null = null;
  let cells: HTMLButtonElement[] = [];
  let dragState: DragState | undefined;
  let suppressNextClick = false;
  let completed = false;

  function renderCells() {
    puzzleCells(positions).forEach((cell) => {
      const button = cells[cell.cellIndex];
      const image = button.querySelector("img")!;
      image.src = cell.src;
      button.setAttribute("aria-label", isCellCorrect(cell.cellIndex)
        ? `${cell.ariaLabel}, en su lugar`
        : cell.ariaLabel);
      button.setAttribute("aria-pressed", String(selectedCell === cell.cellIndex));
      button.classList.toggle("puzzle-piece--selected", selectedCell === cell.cellIndex);
      button.classList.toggle("puzzle-piece--correct", isCellCorrect(cell.cellIndex));
    });
  }

  function isCellCorrect(cellIndex: number) {
    return positions[cellIndex] === cellIndex;
  }

  function completePuzzle() {
    completed = true;
    options.board.hidden = true;
    options.finalImage.src = PUZZLE_FINAL_IMAGE;
    options.finalImage.hidden = false;
    options.status.textContent = "¡Lo lograste! ¡Feliz Navidad!";
    options.celebration.hidden = false;
    options.celebration.replaceChildren();
    for (let index = 0; index < 36; index += 1) {
      const decoration = document.createElement("span");
      decoration.className = index % 4 === 0
        ? "puzzle-celebration__candy-cane"
        : "puzzle-celebration__snowflake";
      if (decoration.classList.contains("puzzle-celebration__snowflake")) {
        decoration.textContent = ["❄", "❅", "❆"][index % 3];
      }
      decoration.style.setProperty("--fall-x", `${Math.random() * 100}%`);
      decoration.style.setProperty("--fall-y", `${Math.random() * 78}%`);
      decoration.style.setProperty("--fall-delay", `${Math.random() * 1.2}s`);
      decoration.style.setProperty("--fall-duration", `${2.8 + Math.random() * 2.5}s`);
      options.celebration.append(decoration);
    }
  }

  function swapCells(sourceCell: number, targetCell: number) {
    positions = swapPuzzlePieces(positions, sourceCell, targetCell);
    selectedCell = null;
    renderCells();
    if (isPuzzleSolved(positions)) completePuzzle();
  }

  function handleCellClick(cellIndex: number) {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const result = applyPuzzleSelection(positions, selectedCell, cellIndex);
    positions = result.positions;
    selectedCell = result.selectedCell;
    renderCells();
    if (result.solved) completePuzzle();
  }

  function handlePointerDown(event: PointerEvent, sourceCell: number) {
    if (!event.isPrimary || event.button !== 0 || completed || dragState) return;
    event.preventDefault();
    const source = cells[sourceCell];
    source.setPointerCapture(event.pointerId);
    dragState = {
      sourceCell,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rectangles: cells.map((cell) => cell.getBoundingClientRect()),
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const deltaX = event.clientX - dragState.startX;
    const deltaY = event.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(deltaX, deltaY) < 5) return;
    dragState.moved = true;
    const source = cells[dragState.sourceCell];
    source.classList.add("puzzle-piece--dragging");
    source.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.04)`;
  }

  function handlePointerUp(event: PointerEvent) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const state = dragState;
    dragState = undefined;
    const source = cells[state.sourceCell];
    source.classList.remove("puzzle-piece--dragging");
    source.style.transform = "";
    if (!state.moved) return;
    suppressNextClick = true;
    const targetCell = findPuzzleTargetCell(state.rectangles, event.clientX, event.clientY);
    if (targetCell !== null && targetCell !== state.sourceCell) swapCells(state.sourceCell, targetCell);
  }

  function handlePointerCancel(event: PointerEvent) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    const source = cells[dragState.sourceCell];
    source.classList.remove("puzzle-piece--dragging");
    source.style.transform = "";
    dragState = undefined;
  }

  function createCells() {
    cells = PUZZLE_PIECES.map((piece, cellIndex) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "puzzle-piece";
      button.dataset.cellIndex = String(cellIndex);
      button.setAttribute("aria-label", `Pieza ${piece.id + 1}, casilla ${cellIndex + 1}`);
      button.setAttribute("aria-pressed", "false");
      const image = document.createElement("img");
      image.alt = "";
      image.draggable = false;
      button.append(image);
      button.addEventListener("click", () => handleCellClick(cellIndex));
      button.addEventListener("pointerdown", (event) => handlePointerDown(event, cellIndex));
      button.addEventListener("pointermove", handlePointerMove);
      button.addEventListener("pointerup", handlePointerUp);
      button.addEventListener("pointercancel", handlePointerCancel);
      return button;
    });
    options.board.replaceChildren(...cells);
  }

  function reset() {
    completed = false;
    selectedCell = null;
    dragState = undefined;
    suppressNextClick = false;
    positions = shufflePuzzle();
    options.board.hidden = false;
    options.finalImage.hidden = true;
    options.finalImage.removeAttribute("src");
    options.celebration.hidden = true;
    options.celebration.replaceChildren();
    options.status.textContent = "Arrastra una pieza sobre otra para intercambiarlas. También puedes seleccionar dos piezas.";
    if (cells.length > 0) renderCells();
  }

  function show() {
    if (cells.length === 0) createCells();
    reset();
  }

  return { show, reset };
}
