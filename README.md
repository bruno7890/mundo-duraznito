# Regalo para Duraznito

Sitio independiente con una entrada interactiva de básquet y un jardín
recorrible al atardecer en 3D para Duraznito. El lanzamiento funciona con mouse
y pantalla táctil, muestra una guía de puntos y celebra la canasta con confeti.
En el jardín se puede caminar con el joystick en móvil o con WASD/flechas en PC,
mirar arrastrando y tocar cualquiera de seis tulipanes para ver su animación y
abrir una cartita. El primer tulipán permite reclamar la súper varita mágica:
selecciona uno de los cinco escorpiones y pulsa «Lanzar hechizo». El claro lleva
un letrero con el nombre «Pueblito de Gryffindor» y está rodeado de peonías,
orquídeas, flores silvestres, mariposas y luciérnagas.
El segundo tulipán enlaza a una carpeta de películas de Harry Potter en Google
Drive y la abre en otra pestaña.

Al volver a la cancha, hay que encestar de nuevo para regresar al jardín. En
teléfonos el diseño se adapta tanto a la orientación vertical como horizontal.

Las cartitas son de muestra; el contenido definitivo de cada regalo se elegirá
más adelante.

## Desarrollo

```bash
npm ci
npm run dev
```

Vite abre el sitio en `http://127.0.0.1:5174/`. El jardín solo se abre al
completar el lanzamiento.

## Comprobaciones

```bash
npm run typecheck
npm test
npm run build
```

La plantilla original de atardecer se conserva en
`sunset-threejs-interactive-3d-frontend-template/`. La aplicación usa Three.js
desde npm y no carga librerías ni recursos desde terceros.
