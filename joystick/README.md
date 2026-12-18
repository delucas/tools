# Joystick

Probador de joysticks y gamepads con la Gamepad API, todo en el navegador.

## Uso

1. Conectá el joystick (USB o Bluetooth) y apretá cualquier botón: por privacidad, el navegador no lo muestra hasta que lo usás. Si hay varios, elegilo en la lista.
2. **Botones**: cada uno se ilumina al apretarlo y muestra cuánto se hundió (útil en gatillos analógicos). Quedan en verde los que ya respondieron, y abajo se listan los que faltan.
3. **Palancas**: el punto gris es la lectura cruda y el azul, la lectura con la zona muerta aplicada (el círculo punteado, ajustable). Girá cada palanca contra el borde: el contorno verde muestra el alcance en cada dirección y el error de circularidad. Al soltarla indica si queda centrada o tiene deriva.
4. **Etiquetas**: se eligen solas según el fabricante (Xbox, PlayStation o Nintendo), o se fijan a mano. Con disposición no estándar se muestran los índices crudos.
5. **📳 Vibrar** prueba los motores, si el navegador lo permite.

Se guardan las etiquetas y la zona muerta (clave `joystick`). **🗑️ Reiniciar** las vuelve a sus valores y borra la prueba en curso.
