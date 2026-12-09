# Aquí y ahora

Armá una cita —qué, dónde y cuándo— y mandala por link o como mensaje listo para pegar.

- **✏️ Datos**: qué, dónde, fecha, hora y una nota opcional. La tarjeta de arriba muestra cómo la va a ver quien la reciba, con la fecha escrita completa y cuántos días faltan.
- **📌 Mapa opcional**: tocá el mapa (OpenStreetMap, sin cuentas ni claves) o usá **🎯 Donde estoy** para marcar el punto exacto. Quien abre el link ve el mapita y un botón para abrirlo en su app de mapas.
- **📤 Compartir**: WhatsApp, Telegram, el menú nativo del celular, copiar el texto o copiar el link. El texto usa emojis y texto plano, así se ve bien en cualquier mensajero.
- **📅 Agendar**: descarga un `.ics` para sumar la cita al calendario (dura 1 h; si no hay hora, ocupa el día entero).

Todo va en el link (`?que=…&donde=…&fecha=…&hora=…&lat=…&lon=…`): no hay servidor que guarde nada. Lo que estás armando se guarda en `localStorage` (clave `aqui-y-ahora`); abrir un link compartido no lo pisa.

Límite: el lugar no se busca por nombre (eso requeriría un servicio de geocodificación); se escribe a mano y, si querés precisión, se marca en el mapa.
