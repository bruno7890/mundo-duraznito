# Reproductor de vinilo del tulipán 3 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar al tercer tulipán un reproductor local con disco CSS giratorio y cuatro canciones MP3 que suenen alfabéticamente, en orden.

**Architecture:** `src/media/song-playlist.ts` tendrá el catálogo con URLs de activos locales y funciones puras para anterior/siguiente/fin de lista. La cartita añadirá un elemento de audio bajo demanda, el disco visual y controles; `main.ts` coordinará su estado con la música ambiental y otros medios.

**Tech Stack:** TypeScript, Vite, HTMLAudioElement, CSS, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-vinilo-tulipan-3-design.md`

## Global Constraints
- Mantener los tulipanes 1, 2, 4 y 5 sin cambios funcionales.
- Orden alfabético por nombre de archivo: `Cada Martes.mp3`, `División Minúscula - Las Luces De Esta Ciudad.mp3`, `División Minúscula - Sognare.mp3`, `Tan Fuerte, Tan Frágil.mp3`.
- `preload="none"`; cargar la canción solo cuando se use el reproductor.
- Detener/reiniciar la pista al cerrar la cartita, cambiar de tulipán o salir del jardín.
- No mezclar música ambiental y pista local; restaurar solo si sonaba antes.
- No añadir dependencias, servicios remotos, repetición, aleatorio ni control de volumen propio.

## Review Focus
- **Límite anterior/siguiente:** anterior en el primer tema se queda en el primero; siguiente en el último termina sin wrap ni repetición. Pruebas unitarias de índices en Task 1.
- **Fin natural de la pista:** avanza a la siguiente y termina luego de la cuarta. Verificar flujo de eventos `ended` en Task 2.
- **Inicio fallido de reproducción:** restaura el estado ambiental y presenta estado coherente. Comprobar rechazo de `play()` en Task 2 cuando el entorno permita integración.
- **Pausa manual/cierre/cambio de flor:** disco detenido y audio local sin seguir sonando; restaurar música según estado previo. Verificar limpieza en Task 2.
- **El sonido global cambia durante una canción:** mutear o activar la pista actual sin iniciar música ambiental en paralelo. Verificar flujo del toggle en Task 2.

---

### Task 1: Catálogo local y navegación de la playlist

**Files:**
- Create: `src/media/song-playlist.ts`
- Create: `src/media/playlist-player.ts`
- Create: `tests/unit/song-playlist.test.ts`, `tests/unit/playlist-player.test.ts`
- Modify: `src/app/flower-card.ts`
- Modify: `tests/unit/flower-card.test.ts`

**Interfaces:**
- `SONG_PLAYLIST: readonly { title: string; src: string }[]`, importando los cuatro MP3 locales en el orden alfabético fijado arriba.
- `previousTrackIndex(index: number, total: number): number`, clamped a 0.
- `nextTrackIndex(index: number, total: number): number | null`, retorna `null` al final de la lista.
- `flowerExperience(2)` devuelve `"playlist"`; conservar todos los resultados existentes.

- [x] Añadir pruebas para el orden/nombres de las cuatro pistas, anterior en inicio, avance normal, y fin sin wrap.
- [x] Ejecutar pruebas y confirmar fallos esperados por playlist ausente.
- [x] Implementar catálogo, helpers puros, experiencia playlist y controlador testeable.
- [x] Ejecutar pruebas dirigidas y confirmar que pasan.

### Task 2: Vinilo, controles y coordinación de sonido

**Files:**
- Modify: `index.html`
- Modify: `src/main.ts`
- Modify: `src/styles.css`
- Modify: `docs/superpowers/specs/2026-12-02-vinilo-tulipan-3-design.md`

**Interfaces:**
- Consumir `SONG_PLAYLIST`, `previousTrackIndex` y `nextTrackIndex` de Task 1.
- Añadir botones accesibles anterior, reproducir/pausar y siguiente, título de pista y estado para lectores de pantalla.
- La rotación CSS se activa únicamente cuando el audio está en reproducción.

- [x] Añadir controles semánticos ocultos hasta abrir el tulipán 3 y etiquetas accesibles.
- [x] Integrar pista actual, botones, eventos `ended`/`error` y rechazo de `play()`.
- [x] Añadir el aspecto de disco y animación respetando `prefers-reduced-motion`.
- [x] Coordinar música global: pausar música ambiental al iniciar pista y restaurarla solo si sonaba antes; el toggle global muteará la pista activa sin mezclar audios.
- [x] Limpiar audio y estado al cerrar, cambiar de tulipán o salir del jardín.
- [x] Verificar `npm run typecheck`, `npm test` y `npm run build`; Playwright no está instalado/configurado, así que la interacción manual queda pendiente.
