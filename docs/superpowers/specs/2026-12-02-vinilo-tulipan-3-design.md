# Diseño: reproductor de vinilo en el tercer tulipán

- **Intención:** convertir el tercer tulipán en un reproductor musical local, manteniendo intactos los tulipanes 1, 2 y 4/5.
- **Experiencia:** mostrar un disco de vinilo estilizado con CSS. El disco gira únicamente mientras se reproduce una canción y se detiene al pausar o cambiar de pista.
- **Canciones:** reproducir, en orden, los archivos de la carpeta `canciones`. El reproductor tendrá controles de reproducir/pausar, pista anterior y pista siguiente. Al finalizar una canción, avanzar automáticamente a la siguiente; al terminar la lista, detenerse sin repetir.
- **Audio:** pausar la música de fondo durante la reproducción y restaurarla al pausar/cerrar el reproductor o al terminar la lista, solo si sonaba antes. El control global de sonido debe silenciar o activar la canción activa sin mezclar audio.
- **Cierre:** detener la pista al cerrar la cartita, abrir otro tulipán o salir del jardín.
- **Técnica:** usar archivos del mismo origen, resolverlos para Vite/build/subrutas y cargar cada pista solo al reproducirla. No usar Spotify, iframe, CDN ni peticiones externas.
- **Archivos encontrados:** cuatro MP3; reproducir alfabéticamente por nombre: `Cada Martes.mp3`, `División Minúscula - Las Luces De Esta Ciudad.mp3`, `División Minúscula - Sognare.mp3`, `Tan Fuerte, Tan Frágil.mp3`. No convertir ni renombrar medios.
- **No objetivos:** modificar la narrativa o video de otros tulipanes, añadir reproducción aleatoria, repetición o controles de volumen separados.
- **Validación:** pruebas unitarias para orden, anterior/siguiente y fin de lista; pruebas de integración del estado de reproducción; build y comprobación de la URL de los medios locales.
