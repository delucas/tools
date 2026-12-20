# Graficador

Varias funciones y = f(x) en el mismo gráfico, con zoom, lectura de valores, memoria, histórico y exportación.

## Uso

1. **Funciones**: escribí cada una en su renglón (`x^2 - 3`, `2sin(x)`, `y = e^-x`). Enter agrega otra. Cada una tiene su color (se puede cambiar), 👁️ para ocultarla y × para quitarla. Hasta 12.
   - Funciones: `sin` (`sen`), `cos`, `tan` (`tg`), `asin`, `acos`, `atan`, `sinh`, `cosh`, `tanh`, `sqrt`, `cbrt`, `abs`, `exp`, `ln`, `log` (base 10), `log2`, `log10`, `floor`, `ceil`, `round`, `sign`. Llevan paréntesis: `sin(x)`.
   - Factorial `x!`, también para no enteros: es Γ(x+1) (`gamma(x)` también está). Exacto en los enteros de 0 a 170; no existe en los enteros negativos, y ahí el trazo se corta.
   - Operadores `+ - * / ^` (`**` también es potencia) y multiplicación implícita: `2x`, `3(x+1)`, `(x+1)(x-1)`, `2pix`.
   - Constantes `pi` (o `π`) y `e`. Decimales con punto o coma; `1e3` es notación científica.
2. **Gráfico**: arrastrá para mover; rueda o pellizco para zoom. Pasá el mouse o tocá para leer el valor de cada función en ese x. Las asíntotas (como en `tan(x)` o `1/x`) no se unen con rayas verticales.
3. **Vista**: ＋/−, ⟲ vista inicial, **1:1** (misma escala en los dos ejes; solo en escala lineal), **log x** / **log y** (escala logarítmica en cada eje, por separado: sirve para comparar curvas que crecen muy rápido, como `2^x`, `x^5` o `x!`; en log y los valores ≤ 0 no se dibujan), **↕ Ajustar y** (encuadra las funciones visibles en el rango de x actual) y **Rango** para escribir los límites.
4. **Exportar**: 📋 copia la imagen al portapapeles; ⬇️ PNG (800×500 al doble de resolución) o ⬇️ SVG (vectorial). Se exporta con el tema actual y con la leyenda de funciones.
5. **💾 Memoria**: guarda el gráfico actual (funciones, colores y rango) con un nombre, para abrirlo después.
6. **🕘 Histórico**: las últimas 30 funciones válidas que escribiste; un toque la suma al gráfico.

## Estado

- Guarda funciones, rango, histórico y memoria en `localStorage['graficador']`.
- `🔗 Compartir` copia un link con las funciones y el rango (`?g=` JSON). Un link compartido no pisa las funciones guardadas; lo que guardes en memoria desde ahí sí queda.
- `🗑️ Reiniciar` borra todo, memoria e histórico incluidos (pide confirmación en dos toques).
- Las expresiones se interpretan con un parser propio, sin `eval`: un link ajeno no puede ejecutar código.
