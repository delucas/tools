# Ideas

Próximas herramientas a armar.

## IDEAS del 2026-12-18

Revisión del catálogo (76 herramientas). De la lista del 2026-11-21 ya quedaron cerradas: tester de regex (`regexorcista`), códigos de barras (`barras`), toolkit de PDF (`taller-pdf`, `cuadernillo`) y conversor de imágenes (`retoque`).

Hueco más evidente:

1. **Navaja de formatos para programar.** Nada decodifica Base64, ni formatea JSON, ni lee un JWT o una fecha Unix. Una sola herramienta de "pegá algo y mirá qué es": formatear y validar JSON (+ JSON ↔ CSV con puente a `tabletop`), Base64 y URL encode/decode en ambos sentidos, decodificar JWT (encabezado y contenido, sin verificar firma), timestamp Unix ↔ fecha y generar UUID. Dialoga con `clippy`, `fingerprint` y `tabletop`.

Pendientes de la lista anterior, en orden:

2. **Planificador de horarios entre husos**: "si nos juntamos a las 15 en Buenos Aires, ¿qué hora le queda a cada uno?". Puede ser un modo de `clocks`, con salida a `aqui-y-ahora` o `.ics`.
3. ~~**Graficador y=f(x)**~~ ✅ hecho: `graficador`. Pendiente: otros tipos de ecuaciones (paramétricas, polares, implícitas).
4. **Correlación y regresión** con dos columnas (Pearson, recta, residuos); puede ser un modo de `stats`.
5. ~~**Fuerza de contraseñas**~~ ✅ hecha: `fortaleza`.
6. **Citas APA por DOI o URL** (artículos, capítulos, páginas web); hoy `apacalypse` solo resuelve ISBN.
7. ~~**Probador de gamepad y de pantalla**~~ ✅ hechos: `joystick` y `pantalla`.
8. **Etiquetas tipo Avery** para imprimir, junto a `hojitas` y `grillas`.

Hueco nuevo:

9. **Cuotas vs. contado**: ¿conviene pagar en cuotas o de contado, ajustando por inflación mensual? Cuenta cotidiana en Argentina; encaja con `propinas`, `miti-miti` y `proporciones`, y con el diferencial rioplatense del FODA.

Anotadas el 2026-12-20:

10. ~~**Modular Scales**~~ ✅ hecha: `escalas`. (Lado matemático, la idea original): "una herramienta pequeña, inmediata y práctica para experimentar con proporciones, escalas y crecimiento multiplicativo". Base y razón → progresión geométrica hacia arriba y hacia abajo (b·rⁿ), varias razones comparadas en el mismo gráfico (lineal o log), razones famosas (áurea y metálicos, intervalos musicales, √2 de los papeles ISO) y datos como cuántos pasos hacen falta para duplicar (log 2 / log r). Dialoga con `metalicos`, `proporciones`, `papeles` y `graficador`.
11. **Escala tipográfica modular**: la misma cuenta aplicada a tamaños de letra y espaciados (base en px, razón por intervalo musical, doble base opcional), con vista previa de texto y export a variables CSS en px o rem. Va en `🎨 Diseño`, junto a `fontoscope`; puede ser un modo de la anterior.

Orden del catálogo: `🔧 Utilidades` creció hasta ser un cajón de sastre; se separó en `💻 Desarrollo`, `🔌 Dispositivos` y `🧰 Día a día` (ver commit correspondiente).

## Pospuesto en Taller PDF y Cuadernillo

- Taller PDF: atajos de teclado (Supr quita las elegidas, Ctrl+A elige todas).
- Cuadernillo: confirmar con la impresora real (documento de prueba) que los ajustes de girar e invertir dorsos alcanzan.
- Cuadernillo, si se pide: marcas de doblez y corte, corrección del desplazamiento del doblez (creep) para cuadernillos gruesos, y más de 2 páginas por cara.
- Descartado a propósito: deshacer en Taller PDF (complica el estado) e insertar páginas en blanco (poco uso).

## Sinergias entre herramientas (para madurar, no hacer ahora)

Integraciones que ya existen: `checksmith → gsd` (`?addList=`), `vcard → qrlabs`, `lector-qr → qrlabs`, `barras → lector-qr`, `taller-pdf → cuadernillo`.

Flujos que combinan bien:

- Académico: `apacalypse + eqtex + markpress + docfactory` (+ `hojitas` para anexos imprimibles).
- Texto y datos: `textwrangler + delta + docfactory + csv-a-grafico` (+ `roller` para muestrear filas).
- Contacto físico-digital: `vcard + qrlabs + lector-qr + linkdb`.
- Diseño verificable: `chromatic + svg + fontoscope + image-inspector + fingerprint`.
- Productividad y reuniones: `gsd + checksmith + basket + clocks + tick + pre-flight`.
- Docencia: `pseditor + truth + markpress + tick + roller + guess`.
- Seguridad mínima: `sauriopass + fingerprint + wand`.
- Pegamento: `💾 Escritorio` como perfiles de proyecto (un JSON por contexto: clases, diseño, admin).

Idea a madurar: "kits temáticos" (ej: Kit Docente, Kit Freelance-Remoto, Kit Diseño) con URLs pre-cargadas para cada flujo.

## IDEAS del 2026-11-21

Recorrí el catálogo completo (64 herramientas, 12 secciones) y mapeé los links cruzados entre herramientas. El grafo es bastante ralo: hay 11 puentes en total (checksmith→gsd, vcard↔qrlabs, lector-qr→qrlabs, calculadora→eqtex, metalicos→eqtex, roller→azar, test-ab→p-value, swatchbook↔chromatic, clippy→svg, n-factorial→pseditor, asignatron→tabletop).
No veo un hueco crítico: el catálogo ya es muy ancho y muchas herramientas son islas a propósito. Pero sí veo asimetrías y eslabones faltantes en flujos que ya existen. Ordenadas por qué tan evidentes me parecen:
Las más evidentes
1. Tester de expresiones regulares
Texto y datos tiene textwrangler (operaciones por línea), delta (diff), tabletop (tablas) y csv-a-grafico (gráficos), pero nada que busque o reemplace con un patrón. Un regex tester con resaltado en vivo, grupos, reemplazo $1, flags y "mandar el resultado a TextWrangler" complementa directamente a textwrangler, delta y hasta docfactory. Es vanilla puro y corto.
Segundo orden (más "feature" que herramienta nueva)
- Correlación/regresión: Stats describe una columna; falta un modo de dos columnas (o una herramienta aparte) con Pearson, recta y diagnóstico.
- Graficador y=f(x): calculadora evalúa expresiones pero no grafica; un ploter con zoom y export PNG/SVG la completaría.
- Planificador de reuniones: clocks muestra la hora actual de cada contacto, pero no "si reunimos a las 15:00 en Buenos Aires, ¿qué hora les queda?". Podría ser un modo de clocks o un tool de horarios + .ics.
- Citas por DOI/URL: apacalypse solo resuelve ISBN; un generador APA para artículos, capítulos y páginas web completaría el flujo académico.
- JSON ↔ CSV / formateador: tabletop no toca JSON; un validador/formateador y conversor JSON↔CSV dialoga con tabletop y clippy.
- Fuerza/entropía de contraseñas: sauriopass genera, pero no evalúa; un medidor de entropía y tiempo de crackeo sería su complemento.
- Probador de gamepad y de pantalla: teclado y mouse son hermanos; faltan gamepad y test de píxeles muertos/colores.
- Etiquetas/pegatinas: hojitas, grillas y papeles cubren A4 y tamaños ISO, pero no etiquetas tipo Avery.
Puentes baratos que no necesitan herramienta nueva
- dataset → botones "analizar en Stats/A-B/¿azar?" (ya hay enlaces; faltaría que precarguen los datos).
- estructuras → "abrir en SVG" (exporta SVG, pero no lo lleva al editor).
- image-inspector → "extraer colores a Chromatic/Swatchbook".
- gsd → "guardar lista como plantilla en Checksmith" (hoy el puente va solo en un sentido).
- apacalypse y docfactory → "abrir en MarkPress".
- between → "crear cuenta atrás en Tick" desde una fecha.
Mi orden si hay que elegir: Regex. Regex es la que más "grita" por el estado actual del catálogo.
