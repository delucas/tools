# Pixelart

Editor mínimo de pixel art con la paleta Dracula, pensado para dibujar rápido y sacar capturas o copiar la imagen al portapapeles.

## Uso

1. Elegí el tamaño del lienzo: **3×3**, **5×5**, **7×7**, **9×9** o cualquier medida entre 1 y 64 cuadraditos. Al cambiarlo se conserva lo dibujado en la esquina superior izquierda.
2. Tocá un color de la **paleta Dracula** (los mismos 11 colores de Swatchbook) o el borrador **🧽** para pintar de blanco.
3. Hacé clic o arrastrá sobre el lienzo para pintar; se puede dibujar con mouse o dedo y no quedan huecos al mover rápido. Con **clic derecho** (y arrastrando) se borra sin cambiar de color.
4. **🌓 Invertir** pasa el fondo blanco a oscuro (fondo Dracula, cuadrícula azulada) para usar la imagen en apps con dark mode. Es un modo de vista reversible que no modifica el dibujo: afecta la vista, ambas copias y la descarga. Los neutros se intercambian (Background ↔ Foreground, Current Line ↔ Comment) y los colores de acento se mantienen.
5. Hay dos copias al portapapeles, ambas con el fondo y la cuadrícula del modo actual (claro u oscuro):
   - **📋 Copiar 5 × 5 cm**: copia con tamaño físico **estandarizado de 5 × 5 cm** sea cual sea la cantidad de cuadraditos. Usa unos 189 px de lado (5 cm a 96 ppp, lo que asumen muchas apps que ignoran el tamaño físico) y además incrusta el metadato `pHYs` para que mida 5 cm exactos en los visores que sí lo leen.
   - **📋 Copiar imagen**: copia con el tamaño en píxeles del lienzo, igual que **⬇️ Descargar PNG**, que guarda el archivo como antes.
6. **↶ Deshacer** vuelve atrás (hasta 50 pasos, incluso cambios de tamaño) y **🧹 Limpiar** vacía el lienzo.

El tamaño, el dibujo, el color seleccionado y el modo invertido se guardan en el navegador. **🔗 Compartir** arma un enlace con el estado, y **🗑️ Reiniciar** (con confirmación de dos toques) vuelve al lienzo vacío de 5×5.

La copia al portapapeles requiere un navegador con soporte de imágenes en el portapapeles y contexto seguro (HTTPS o `localhost`). Si no está disponible, se avisa y queda la descarga en PNG.
