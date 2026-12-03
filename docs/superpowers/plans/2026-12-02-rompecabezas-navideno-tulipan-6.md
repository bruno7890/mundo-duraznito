# Rompecabezas navideño del tulipán 6 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hacer del sexto tulipán un rompecabezas navideño 3×3 para mouse y teléfono, con una celebración al completarlo.

**Architecture:** `src/media/puzzle-game.ts` contendrá los nueve activos, la imagen final y la lógica pura de mezcla, intercambio y victoria. La cartita renderizará nueve botones en cuadrícula; Pointer Events permitirán arrastrar e intercambiar piezas, y click/teclado ofrecerán una alternativa accesible. Al resolverlo, se revelará la imagen completa y una animación de nieve y bastones.

**Tech Stack:** TypeScript, Vite, HTML, CSS Pointer Events, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-rompecabezas-navideno-tulipan-6-design.md`

## Global Constraints
- Solo el sexto tulipán cambia a rompecabezas.
- Las nueve piezas cuadradas llenan el tablero y empiezan mezcladas, sin mostrar la imagen final como guía.
- Arrastrar una pieza sobre otra intercambia sus posiciones; se ofrece también seleccionar una pieza y después otra.
- La imagen final se revela únicamente al resolver el tablero.
- La celebración es breve, sin audio ni servicios externos, y respeta `prefers-reduced-motion`.
- Cerrar la cartita, abrir otra flor o salir reinicia el rompecabezas y limpia los elementos animados.

## Review Focus
- **Mezcla ya resuelta:** al inicio la secuencia nunca queda ordenada. Task 1 testea un arreglo inicial no resuelto.
- **Intercambio sobre misma casilla:** no modifica el estado. Task 1 lo testea.
- **Solución por último intercambio:** detecta victoria solo después de actualizar las posiciones. Task 1 testea un tablero resuelto.
- **Arrastre en móvil/PC:** el gesto no activa scroll accidental y suelta en la celda deseada. Task 2 verifica `touch-action`, captura y el destino por posición.
- **Reinicio/cambio de tulipán:** no quedan imágenes flotantes, celebración ni estado resuelto. Task 2 verifica la función de reinicio y limpieza.

---

### Task 1: Activos y reglas del rompecabezas

**Files:**
- Create: `src/media/puzzle-game.ts`
- Create: `tests/unit/puzzle-game.test.ts`
- Modify: `src/app/flower-card.ts`
- Modify: `tests/unit/flower-card.test.ts`

**Interfaces:**
- `PUZZLE_PIECES: readonly { id: number; src: string }[]`, con ids 0–8 en orden de lectura.
- `PUZZLE_FINAL_IMAGE: string`.
- `shufflePuzzle(random?: () => number): number[]`, una permutación 0–8 que no esté resuelta.
- `swapPuzzlePieces(positions: readonly number[], from: number, to: number): number[]`.
- `isPuzzleSolved(positions: readonly number[]): boolean`.
- `flowerExperience(5)` devuelve `"puzzle"`.

- [x] Escribir pruebas para orden de activos, mezcla sin solución, intercambio/no-op y victoria.
- [x] Ejecutar la prueba dirigida y observar fallos por las exportaciones ausentes.
- [x] Implementar el catálogo local y las funciones puras.
- [x] Repetir prueba dirigida y suite existente de selección de flores.

### Task 2: Tablero adaptable y celebración final

**Files:**
- Modify: `index.html`
- Modify: `src/main.ts`
- Modify: `src/styles.css`
- Create: `src/ui/puzzle-board.ts`
- Modify: `docs/superpowers/specs/2026-12-02-rompecabezas-navideno-tulipan-6-design.md`

**Interfaces:**
- Consumir los activos y funciones de Task 1.
- Renderizar las nueve celdas como botones con imagen `alt=""` y nombre accesible de pieza/celda.
- No exponer `PUZZLE_FINAL_IMAGE` en el DOM visible hasta resolverlo.

- [x] Añadir pruebas dirigidas para los modelos de las nueve celdas accesibles y el mapeo de coordenadas al destino; comprobar fallos antes de integrar.
- [x] Mostrar las piezas mezcladas en una cuadrícula 3×3; Pointer Events intercambian celdas y teclado/click permiten seleccionar e intercambiar.
- [x] Al resolver, revelar la imagen final y generar copos/bastones con elementos DOM y `textContent`, sin `innerHTML`.
- [x] Reiniciar y limpiar arrastre/celebración al cerrar o cambiar de cartita.
- [x] Ejecutar `npm run typecheck`, `npm test` y `npm run build`; probar manualmente con el navegador local en escritorio. Falta prueba física en teléfono; no hay Playwright instalado.
