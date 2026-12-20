# Hornallas

Varios temporizadores de cocina a la vez, uno por preparación.

## Uso

1. Escribí qué estás cocinando, elegí minutos y segundos (o tocá una duración rápida) y dale a **▶ Iniciar**. Con **➕** queda creado sin arrancar.
2. Cada tarjeta muestra el nombre, el tiempo que falta, una barra de avance, desde qué hora está y cuánto lleva en total (sin contar pausas, y sumando extensiones y lo pasado de tiempo). Se puede **pausar**, **reanudar**, sumar **+1 min** o **cancelar** (pide un segundo toque).
3. Al terminar suena una alarma que se repite, la tarjeta parpadea en rojo, aparece un cartel arriba y el título de la pestaña avisa. Si das permiso, también llega una notificación del sistema. La alarma sigue hasta que tocás **🔕 Apagar**; mientras tanto el reloj cuenta en negativo cuánto te pasaste.
4. Un temporizador terminado se vuelve a arrancar con **🔁 Repetir** (la cuenta de cuánto lleva empieza de cero) o se extiende con **+1 min** (la cuenta sigue). Cada nombre y duración usados quedan en **🕘 Recientes**: un toque y arranca de nuevo.

Mientras haya algo corriendo, la página pide que la pantalla no se apague (Wake Lock, requiere HTTPS o `localhost`). Todo queda guardado en el navegador: si recargás o cerrás la pestaña, los temporizadores siguen contando desde donde iban.

**Dejá la página abierta y a la vista.** En el celular, si cambiás de app o bloqueás la pantalla, el navegador congela la página: no suena ni notifica a tiempo. El tiempo no se pierde, porque se calcula contra el reloj: al volver ves lo que falta o cuánto te pasaste, y la alarma salta en ese momento. Una página sin servidor no puede avisar con la app cerrada.
