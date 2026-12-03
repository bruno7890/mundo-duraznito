# Jardín mágico Implementation Plan

> **For agentic workers:** Execute each task with TDD and verify each task independently.

**Goal:** Mejorar el jardín móvil, permitir volver a entrar tras una nueva canasta y añadir el Pueblito de Gryffindor con un breve minijuego mágico.

**Architecture:** Reutilizar el flujo DOM de la cancha y la escena Three.js. Mantener una sola escena y añadir el módulo de combate como grupos raycasteables y efectos temporales; mantener textos y controles en HTML accesible.

**Tech Stack:** TypeScript, Vite, Three.js, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-jardin-magico-design.md`

## Global Constraints
- Comentarios e interfaz en español.
- Sin CDN, `eval`, peticiones externas ni dependencias nuevas.
- Escena no modifica audio; audio sigue coordinado en `main.ts`.
- Respetar `prefers-reduced-motion`, controles móviles y liberación de geometrías/materiales.

## Review Focus
- Tras volver a cancha, el acceso debe volver a bloquearse y una nueva canasta debe habilitarlo.
- El modo apaisado de teléfono debe mantener instrucciones y controles separados, sin desbordamiento.
- Tocar el botón de lanzar sin seleccionar objetivo no debe consumir el hechizo ni afectar la escena.
- Un escorpión eliminado no debe poder recibir impactos repetidos; los otros permanecen activos.
- Al abandonar el jardín mientras un efecto está activo, no deben quedar listeners ni recursos de escena.

---

### Task 1: Reingreso y composición móvil

**Files:**
- Modify: `src/main.ts`, `src/styles.css`
- Test: `tests/unit/flow.test.ts` and manual Playwright flow

- [x] Añadir test para bloquear reingreso hasta una nueva canasta.
- [x] Ejecutarlo y confirmar fallo.
- [x] Reiniciar el estado de acceso al volver a cancha y ajustar cancha/jardín a móvil horizontal; mantener texto en áreas seguras y controles legibles.
- [x] Ejecutar test, typecheck y validar 360×640 retrato, 640×360 y 844×390 paisaje.

### Task 2: Pueblito y biodiversidad

**Files:**
- Modify: `index.html`, `src/jardin/sunset.ts`, `src/styles.css`
- Test: comprobación de escena/browser

- [x] Añadir aserción de contenido del rótulo y su tamaño/posición.
- [x] Confirmar fallo.
- [x] Convertir el tallo central en soporte de tablilla legible «Pueblito de Gryffindor» y sumar flores/fauna en bordes, manteniendo libre el camino.
- [x] Ejecutar typecheck y validar visualmente el rótulo y la escena en móvil.

### Task 3: Minijuego de varita

**Files:**
- Create: `src/jardin/wand-game.ts`
- Modify: `index.html`, `src/main.ts`, `src/jardin/sunset.ts`, `src/styles.css`
- Test: `tests/unit/wand-game.test.ts`

- [x] Probar la selección de objetivo, el lanzamiento sin selección y el borrado de un escorpión.
- [x] Confirmar fallo de las nuevas pruebas.
- [x] Implementar cinco escorpiones distribuidos alrededor del claro, botón explícito «Lanzar hechizo», destello mágico original y desaparición animada del objetivo alcanzado.
- [x] Añadir entrada/salida desde el primer tulipán y limpieza de recursos/listeners al salir.
- [x] Ejecutar pruebas, typecheck, build y recorrido Playwright en retrato y paisaje.
