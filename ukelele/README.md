# Ukelele

Afinador de ukelele que escucha por el micrófono y dice qué cuerda estás tocando y cuánto le falta.

- **🎤 Escuchar**: detecta la nota (algoritmo YIN, en el navegador), la asocia a la cuerda más cercana y muestra el desvío en cents con una aguja. Verde = afinada (±5¢); si no, indica si hay que tensar o aflojar.
- **Cuerdas**: tocando un botón suena la nota de referencia, para afinar de oído o sin micrófono.
- **Afinaciones**: estándar Sol-Do-Mi-La con Sol agudo (reentrante) o grave, en Re y barítono.
- **La de referencia**: 440 Hz por defecto, ajustable de 415 a 466 para tocar con otros instrumentos.
- **📉 Gráfico**: el desvío de los últimos segundos, para ver si la nota se estabiliza.

El audio no se graba ni se envía. Afinación y La se guardan en `localStorage` (clave `ukelele`); también se pueden pasar por URL: `?afinacion=grave&la=442`. El micrófono exige https o localhost.
