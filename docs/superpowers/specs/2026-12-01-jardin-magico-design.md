# Diseño: jardín mágico para Duraznito

- **Intención:** hacer que el regalo se lea mejor en teléfonos, permita repetir el recorrido tras encestar y amplíe el jardín con un lugar reconocible y una aventura breve.
- **Alcance:** ajustar cancha y jardín en horizontal; al volver, exigir una nueva canasta; añadir el letrero «Pueblito de Gryffindor» al hito central; poblar los bordes con flores y fauna adicional; ofrecer desde un tulipán un minijuego táctil con cinco escorpiones.
- **Interacción elegida:** seleccionar un escorpión y luego lanzar con un botón fijo, claro y grande. Evita lanzar hechizos por toques accidentales y funciona bien en pantallas pequeñas.
- **Estilo:** preservar el atardecer artesanal existente. El letrero será una tablilla cuadrada de madera con letras legibles; los escorpiones, la varita y los hechizos serán modelos y efectos originales, sin recursos externos.
- **No objetivos:** copiar personajes, logotipos, hechizos visuales o activos de películas; sustituir el jardín; añadir dependencias, red o audio nuevo.
- **Calidad:** controles táctiles, ratón y teclado; respetar movimiento reducido; liberar recursos Three.js; validar typecheck, unitarias, build y recorrido vertical/apaisado.
- **Arquitectura:** la navegación y el estado de la cancha se mantienen sencillos; los escorpiones y efectos se integran en la escena Three.js existente y la selección se resuelve mediante raycasting.
- **Alternativas consideradas:** forzar retrato (descartado porque bloquea al visitante y no todos los navegadores lo permiten); lanzar al tocar un escorpión (descartado por errores táctiles); botón explícito después de seleccionar (elegido por claridad y control).
