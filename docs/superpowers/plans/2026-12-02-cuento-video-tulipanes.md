# Cuento y video en tulipanes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir la fábula narrada al cuarto tulipán y el video corto con controles sencillos al quinto, respetando el control de sonido.

**Architecture:** La cartita del cuarto conserva el texto completo y ofrece síntesis de voz del navegador en español con controles de escuchar/pausar/continuar/detener. La del quinto carga el MP4 local bajo demanda y usa un solo botón reproducir/pausar. La música de fondo y cada medio interactivo se coordinan para que nunca suenen a la vez.

**Tech Stack:** TypeScript, Vite 8.3.5, Web Speech API, HTMLVideoElement, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-cuento-y-video-tulipanes-design.md`

## Global Constraints
- Mantener el texto de la fábula tal como lo entregó la persona.
- El MP4 se reproduce bajo demanda con `preload="none"` y Vite resuelve su URL para build y subrutas.
- No añadir dependencias, CDN, recursos remotos ni audio simultáneo.
- El navegador usa voces disponibles en el dispositivo; si no hay síntesis, el cuento sigue visible y legible.
- El video solo ofrece reproducir/pausar; no añadir controles propios de volumen ni barra de búsqueda.

## Review Focus
- Si el dispositivo no expone `speechSynthesis` o una voz española, el texto sigue disponible y la interfaz lo indica.
- Cerrar la cartita, cambiar de tulipán o salir del jardín detiene voz y video y restaura la música solo si sonaba antes.
- Cambiar el sonido global mientras se reproduce voz/video no debe iniciar música en paralelo.
- Un video que termina, se pausa o falla debe dejar el botón y la música en un estado coherente.
- El MP4 debe resolver en producción y en una subruta, sin descarga al entrar al jardín ni al abrir otras flores.

---

### Task 1: Contenido y selección de las experiencias

**Files:**
- Create: `src/content/fairy-tale.ts`
- Modify: `src/app/flower-card.ts`
- Test: `tests/unit/flower-card.test.ts`, `tests/unit/fairy-tale.test.ts`

**Interfaces:**
- Produce: `FAIRY_TALE_TITLE: string`, `FAIRY_TALE_TEXT: string` con el texto completo, y `flowerExperience(index: number): "wand" | "drive-link" | "fairy-tale" | "video" | "letter"`.

- [x] Añadir pruebas para tulipanes 4/5 y el título/texto íntegros.
- [x] Ejecutar las pruebas y verificar que fallan por las exportaciones ausentes o por tipo incorrecto.
- [x] Implementar las exportaciones y conservar el enlace actual del segundo tulipán.
- [x] Ejecutar las pruebas unitarias y typecheck.

### Task 2: Libro y narración del cuarto tulipán

**Files:**
- Create: `src/media/narration.ts`
- Modify: `index.html`, `src/main.ts`, `src/styles.css`
- Test: `tests/unit/narration.test.ts` y recorrido Playwright

**Interfaces:**
- Consumes: `FAIRY_TALE_TITLE`, `FAIRY_TALE_TEXT`.
- Produce: una narración con acciones `speak`, `pause`, `resume`, `stop` y callback de estado; seleccionar primero una voz cuyo `lang` empiece por `es`, con fallback a la voz predeterminada.

- [x] Probar selección de voz española y fallback si no existe.
- [x] Ejecutar las pruebas y verificar que fallan.
- [x] Mostrar la fábula en una cartita con aspecto de libro y añadir botón «Escuchar cuento» más pausar/continuar/detener.
- [x] Pausar la música durante la narración; cancelarla al cerrar la cartita o salir/cambiar de medio y restaurar música si estaba activa.
- [ ] Probar el flujo en navegador (no hay suite E2E configurada en este proyecto) y ejecutar unitarias/typecheck.

### Task 3: Video del quinto tulipán y control conjunto del sonido

**Files:**
- Modify: `index.html`, `src/main.ts`, `src/styles.css`
- Test: recorrido Playwright en móvil y comprobación de build/subruta

**Interfaces:**
- Consumes: `flowerExperience(4) === "video"`.
- Produce: video adaptable con fuente importada desde `../video-tulipan5.mp4`, `preload="none"`, `playsinline` y un botón que alterna «Reproducir video»/«Pausar video».

- [ ] Añadir prueba/recorrido que compruebe que el video se carga solo en el quinto tulipán y que no tiene controles nativos visibles.
- [ ] Verificar el fallo esperado antes de integrar el video.
- [x] Importar el MP4 como activo estático Vite; conectarlo a demanda al quinto tulipán.
- [x] Pausar música mientras se reproduce; el botón global de sonido silencia o activa el medio actual sin iniciar la música en paralelo; al finalizar/cerrar restaurar el estado previo.
- [x] Verificar unitarias, typecheck y build; Playwright no está configurado.
