# Crontab

Ayuda para escribir entradas de crontab sin adivinar: armá la expresión de 5 campos, mirá qué significa en español, cuándo se ejecutaría y copiala lista para pegar.

## Uso

1. Elegí una plantilla rápida o editá los cinco campos: **Minuto**, **Hora**, **Día del mes**, **Mes** y **Día de la semana** (0–7, con 0 y 7 = domingo; también acepta `ENE…DIC` y `DOM…SAB`).
2. Escribí el **Comando** y, si querés, una **Nota** que se guarda como comentario al copiar todo.
3. La tarjeta **Programación** muestra la línea final y su descripción en español. **📋 Copiar línea** la copia al portapapeles.
4. La tarjeta **Próximas ejecuciones** lista las siguientes corridas en la hora local del dispositivo y dibuja un mapa de 7 días por hora con la cantidad de ejecuciones.
5. Con **➕ Agregar a mi lista** guardás la entrada en **Mi crontab**, donde podés copiar una, quitarla o copiar todas juntas.

Las entradas, los campos actuales, el comando y la nota se guardan en el navegador. **🔗 Compartir** genera un enlace con todo el estado para abrirlo en otra máquina, y **🗑️ Reiniciar** (con confirmación de dos toques) vuelve al ejemplo inicial.

Se aceptan listas con `,`, rangos con `-`, pasos con `/` y las macros `@hourly`, `@daily`, `@weekly`, `@monthly` y `@yearly`. Cuando el día del mes y el día de la semana están restringidos a la vez, se respeta la semántica clásica de cron: alcanza con que coincida cualquiera de los dos.
