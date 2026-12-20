# Escalas

Para experimentar con proporciones y crecimiento multiplicativo: una base y una razón generan la escala b·rⁿ, hacia arriba y hacia abajo.

## Uso

1. **Razón**: elegila de la lista (intervalos musicales, números metálicos, √2 del papel ISO, e, 3, 10) o escribila / deslizala (de 1,001 a 10). Debajo se ve cuánto crece por paso, cada cuántos pasos se duplica y cada cuántos se multiplica por 10.
2. **Base y pasos**: el valor del paso 0 y cuántos pasos mostrar hacia abajo (hasta 12) y hacia arriba (hasta 24).
3. **＋ Comparar con otra razón**: hasta 4 razones a la vez, cada una con su color.
4. **🔵 Escalera**: círculos en fila, cada uno r veces el anterior; el del borde es la base. **🐚 Espiral**: espiral logarítmica, donde cada cuarto de vuelta multiplica la distancia al centro por r (con φ, la espiral áurea). Con varias razones, se elige cuál mostrar.
5. **📈 Crecimiento**: todas las razones en el mismo gráfico. En escala logarítmica cada una es una recta de pendiente log r.
6. **🔢 Valores**: la tabla de cada paso; 📋 la copia como CSV.

## Estado

- Guarda base, pasos, razones, escala y vista en `localStorage['escalas']`.
- `🔗 Compartir` copia un link con todo (`?e=` JSON); un link compartido no pisa lo guardado.
- `🗑️ Reiniciar` vuelve a los valores iniciales (pide confirmación en dos toques).
- Se integra con `💾 Escritorio` del índice raíz.
