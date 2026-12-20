# Eco

Juego de memoria: la máquina muestra una secuencia de colores y hay que repetirla. Cada ronda suma un color y la secuencia se muestra un poco más rápido.

## Uso

1. Tocá **▶ Jugar** (o `Espacio`), mirá la secuencia y repetila tocando los colores o con el teclado: `1 2 3 4` o `Q W A S`.
2. Al equivocarte suena el error, se marca el color que tocaba y la partida se guarda.
3. **🏆 Ranking**: las 10 mejores partidas por rondas completadas (a igualdad, la más vieja).
4. **📈 Histórico**: partidas totales, de hoy, mejor y promedio; un gráfico de las últimas 50 y la lista de las últimas 10.

## Estado

- Guarda en `localStorage['eco']` como `{ "historial": [...], "ranking": [...] }`, con cada partida como `{ f: fecha ISO, r: rondas, s: segundos }`. El histórico guarda hasta 200 partidas.
- `🗑️ Reiniciar` borra ranking e histórico (pide confirmación en dos toques).
- Se integra con `💾 Escritorio` del índice raíz.
