# Tools

Colección de herramientas web autocontenidas: cada una es un único `index.html` con su CSS y JS embebidos (sin build, sin backend). Dependencias externas, si las hay, se cargan por CDN dentro del propio HTML.

Ver [`AGENTS.md`](./AGENTS.md) para los lineamientos de cómo se arma cada herramienta. El índice raíz renderiza el catálogo con Vue desde el bloque JSON `#catalogo` de `index.html`: ahí se definen las secciones y a cuál pertenece cada herramienta.

## Instalable en el celular

El índice es una PWA mínima: `manifest.webmanifest`, `icons/` y `sw.js` en la raíz. En Android/Chrome aparece el botón **📲 Instalar**; en iOS/Safari se usa **Compartir → Agregar a inicio**.

- El service worker precarga el índice y cachea cada herramienta (con sus CDN) la primera vez que se abre; después funcionan sin conexión.
- Una herramienta que nunca se abrió no está en caché: sin red, esa URL muestra el catálogo.
- Al cambiar archivos del sitio, subir `VERSION` en `sw.js` para invalidar la caché anterior.
- Probar en local con `make serve` y abrir `http://localhost:5050/` (el service worker necesita `localhost` o HTTPS).

## Herramientas

| Herramienta | Descripción |
|---|---|
| [`clocks`](./clocks) | Reloj mundial para trackear la hora de contactos en distintas timezones. |
| [`truth`](./truth) | Generador de tablas de verdad a partir de una expresión booleana. |
| [`csv-a-grafico`](./csv-a-grafico) | Convierte un CSV pegado en un gráfico de torta, series o líneas. |
| [`pseditor`](./pseditor) | Editor de pseudocódigo con resaltado, indentación y operadores Unicode. |
| [`basket`](./basket) | Lista de compras para cualquier comercio, con cantidades, unidades y orden personalizado. |
| [`coto`](./coto) | Armá el pedido con tus productos habituales y cargalo de una en el carrito de COTO. |
| [`board`](./board) | 📌 Board: mini Trello minimalista con columnas y tarjetas arrastrables. |
| [`miti-miti`](./miti-miti) | Cuentas entre amigos, mitad y mitad: gastos, pagos y liquidación. |
| [`propinas`](./propinas) | Calculá propina, redondeo y total por persona, y fijá el total o lo que paga cada uno. |
| [`gsd`](./gsd) | Get Sh*t Done: lista de tareas con fecha de creación y fecha de tildado. |
| [`checksmith`](./checksmith) | Forja de checklists: catálogo de plantillas para instanciar en Get Sh*t Done. |
| [`hojitas`](./hojitas) | Hojas A4 para imprimir: puntitos, renglones o cuadrícula configurables. |
| [`grillas`](./grillas) | Hojas A4 con grillas de 1 a 100 columnas: líneas verticales, horizontales o ambas. |
| [`eqtex`](./eqtex) | Editor de ecuaciones LaTeX con vista previa y descarga en PNG transparente. |
| [`svg`](./svg) | Se ve ese SVG: editor con vista previa en vivo y descarga en PNG o SVG. |
| [`markpress`](./markpress) | Editor markdown de dos paneles con tablas, LaTeX y salida a PDF. |
| [`apacalypse`](./apacalypse) | Generador de bibliografía APA 7 a partir del ISBN del libro. |
| [`linkdb`](./linkdb) | Tus links favoritos con título automático y agregados locales por navegador. |
| [`docfactory`](./docfactory) | Combinar correspondencia: plantilla con marcadores más CSV, un documento por fila. |
| [`textwrangler`](./textwrangler) | Domá tu texto: ordenar, mezclar, numerar líneas y cambiar mayúsculas. |
| [`qrlabs`](./qrlabs) | Generador de QR de URL, texto, Wi-Fi, email y vCard, con descarga en PNG o SVG. |
| [`ducky`](./ducky) | Patito de goma para depurar en voz alta: no responde, pero ayuda igual. |
| [`delta`](./delta) | Compará dos textos lado a lado, con diferencias resaltadas. |
| [`regexorcista`](./regexorcista) | 👹 Regexorcista: regex para pros, con casos de prueba, backtracking catastrófico y portabilidad a otros lenguajes. |
| [`pre-flight`](./pre-flight) | Chequeo pre-llamada: cámara, micrófono y parlantes, sin grabar ni guardar nada. |
| [`roller`](./roller) | Dados de N caras (1 a 20 por tirada), suma, distribución exacta y CSV. |
| [`fingerprint`](./fingerprint) | Calculá MD5 y SHA de textos y archivos, con historial local. |
| [`sauriopass`](./sauriopass) | Contraseñas fáciles de recordar: animal + adjetivo + números. |
| [`guess`](./guess) | Adiviná el número que piensa la máquina, con récord e historial. |
| [`wand`](./wand) | Tus bookmarklets arrastrables, en cualquier computadora. |
| [`tick`](./tick) | Cuenta atrás gigante para proyectar, que no deja dormir la pantalla. |
| [`large-text`](./large-text) | 🔠 Texto grande: indicaciones enormes a pantalla completa, en blanco y negro, para leerlas desde el fondo del aula. |
| [`chromatic`](./chromatic) | Analizá colores y paletas: contraste, variantes y vista previa de diapositiva. |
| [`image-inspector`](./image-inspector) | DevTools para imágenes: archivo, hashes, dimensiones, EXIF y más, todo local. |
| [`fontoscope`](./fontoscope) | Cargá una fuente y mirala en todos sus tamaños, con cobertura Unicode real. |
| [`vcard`](./vcard) | Tu tarjeta laboral: descargala como `.vcf` o abrila en QRlabs para que la escaneen. |
| [`barras`](./barras) | Generador de códigos de barras Code 128, EAN, UPC e ITF, en PNG o SVG. |
| [`lector-qr`](./lector-qr) | Escaneá QR y códigos de barras con cámara o imagen, con historial local. |
| [`conversor`](./conversor) | Conversor mínimo de unidades, con dos casillas mutuas e historial manual. |
| [`calculadora`](./calculadora) | 🧮 Calculadora de texto con log2, potencias y LaTeX, con puente a EqTeX. |
| [`graficador`](./graficador) | 📈 Graficador: varias funciones y = f(x) en el mismo gráfico, con zoom, lectura de valores, memoria, histórico y export PNG/SVG. |
| [`tabletop`](./tabletop) | Convertí tablas entre Markdown, CSV, HTML, ASCII y LaTeX, con grilla editable. |
| [`algolab`](./algolab) | Mesa virtual para enseñar algoritmos con cartas, fichas y fibrones. |
| [`swatchbook`](./swatchbook) | Biblioteca de paletas: explorá, compará y reutilizá, con ida y vuelta a Chromatic. |
| [`stats`](./stats) | 📈 Stats: describí una columna numérica con medidas, outliers, histograma y caja. |
| [`envolver`](./envolver) | 🎁 Envolver: cuánto papel de regalo cortar para una caja, comparando los métodos convencional, japonés y diagonal. |
| [`taller-pdf`](./taller-pdf) | 📑 Taller PDF: uní, dividí, extraé, reordená y rotá páginas de PDF, todo en el navegador. |
| [`cuadernillo`](./cuadernillo) | 📖 Cuadernillo: convertí un PDF en cuadernillos para imprimir, doblar y encuadernar, con o sin doble faz. |
| [`hornallas`](./hornallas) | 🍳 Hornallas: varios temporizadores de cocina a la vez, con alarma, pausa y tiempos recientes. |
| [`ukelele`](./ukelele) | 🎸 Ukelele: afinador por micrófono para las 4 cuerdas (Sol agudo o grave, en Re o barítono), con tono de referencia. |
| [`aqui-y-ahora`](./aqui-y-ahora) | 📍 Aquí y ahora: armá una cita (qué, dónde y cuándo, con mapa opcional) y compartila por link, WhatsApp, Telegram o calendario. |
| [`retoque`](./retoque) | ✂️ Retoque: recortá, rotá, redimensioná y convertí imágenes a PNG, JPEG o WebP, viendo cuánto pesan. |
| [`pixelart`](./pixelart) | 🎨 Pixelart: dibujá pixel art en una grilla con la paleta Dracula, con copia al portapapeles y descarga en PNG. |
| [`crontab`](./crontab) | ⏰ Crontab: armá entradas de cron, mirá su descripción, próximas ejecuciones y mapa semanal, y copialas listas para pegar. |
| [`n-muestra`](./n-muestra) | n?: calculá cuántas observaciones necesita tu estudio, para proporciones y medias. |
| [`p-value`](./p-value) | Inferencia rápida: p-value, valores críticos y decisión sobre H₀. |
| [`test-ab`](./test-ab) | A/B: compará dos grupos con diferencia, intervalo, efecto y prueba t. |
| [`azar`](./azar) | ¿azar?: frecuencias, rachas y χ² para secuencias, con puente a Roller. |
| [`dataset`](./dataset) | Datos artificiales reproducibles con distribución, parámetros y semilla. |
| [`n-factorial`](./n-factorial) | n! Explorador de conjuntos finitos: estructuras combinatorias con fórmulas y conteos exactos. |
| [`moneda`](./moneda) | 🪙 Moneda: tirá y obtené un sí o un no, mitad y mitad. |
| [`oracle`](./oracle) | 🔮 Oracle: la clásica bola 8 mágica en español, con 20 respuestas. |
| [`between`](./between) | ⏳ Between: diferencias entre fechas en el orden que las pongas, con línea de tiempo. |
| [`8`](./8) | 🔢 8: el juego del ocho, con óptimo exacto y ranking por nivel. |
| [`sudoku6`](./sudoku6) | 🔢 Sudoku6: sudoku chico y tranquilo, con anotaciones y partida guardada. |
| [`gardner`](./gardner) | ♟️ Gardner: ajedrez 5×5 para dos jugadores en el mismo celular. |
| [`rompecabezas`](./rompecabezas) | 🧩 Rompecabezas: convertí tu foto en un rompecabezas de 9, 25 o 49 piezas y armalo arrastrando. |
| [`clippy`](./clippy) | 📋 Clippy: pegá algo y mirá qué hay adentro del portapapeles. |
| [`asignatron`](./asignatron) | 🎲 Asignatron: repartí un elemento de cada lista por destinatario, al azar. |
| [`cerrajero`](./cerrajero) | 🗝️ Cerrajero: perfilá una llave sobre la pantalla, con líneas ajustables y dibujo en vivo. |
| [`conversor-bases`](./conversor-bases) | 🔢 Conversor de bases: enteros entre binario, octal, decimal, hexadecimal y bases de 2 a 36. |
| [`metalicos`](./metalicos) | 🔩 Metálicos: los 10 ratios del platino al plomo, con calculadora y comparador. |
| [`escalas`](./escalas) | 🐚 Escalas: elegí una razón y mirá cómo crece multiplicando, en escalera, espiral logarítmica y gráfico comparativo. |
| [`proporciones`](./proporciones) | ➗ Proporciones: porcentajes, variaciones, regla de tres y mezclas 3:1, al instante. |
| [`escaner-pdf`](./escaner-pdf) | 📄 Escáner a PDF: fotos de cada hoja compiladas en un PDF A4 para compartir. |
| [`papeles`](./papeles) | 📐 Papeles: tamaños de papel ISO (series A, B y C) a escala, con píxeles, peso y sobres. |
| [`estructuras`](./estructuras) | 🧱 Estructuras: dibujá arreglos, matrices, pilas, colas, listas, árboles y grafos para tus clases, con salida a SVG, PNG, PPTX o Excalidraw. |
| [`notas`](./notas) | 📝 Notas: calificá cada consigna de un examen y obtené la nota, con puntajes, escala y conversión configurables. |
| [`localhostificalo`](./localhostificalo) | 🏠 Localhostificalo: convertí una URL online en su versión local para depurar tus apps. |
| [`teclado`](./teclado) | ⌨️ Teclado: detectá la distribución de tu teclado y probá que todas las teclas respondan. |
| [`mouse`](./mouse) | 🖱️ Mouse: testeá clicks, CPS, reacción, movimiento, rueda y sensibilidad efectiva. |
| [`fortaleza`](./fortaleza) | 🏰 Fortaleza: cuánto aguanta tu contraseña, con entropía, patrones detectados y tiempo de crackeo por escenario. |
| [`auriculares`](./auriculares) | 🎧 Auriculares: probá canales, fase, frecuencias y micrófono, con nivel por canal y grabación. |
| [`joystick`](./joystick) | 🎮 Joystick: probá botones, gatillos y palancas, con deriva, zona muerta, circularidad y vibración. |
| [`pantalla`](./pantalla) | 🖥️ Pantalla: píxeles muertos, colores, degradés, damero de 1 px y frecuencia de refresco. |
| [`eco`](./eco) | 🟢 Eco: repetí la secuencia de colores que crece cada ronda, con ranking, histórico y gráfico de evolución. |
| [`rueca`](./rueca) | 🧶 Rueca: el bastón de Loom con las teclas del juego, y un libro de patrones para anotar los borradores de tu partida. |

Cada carpeta tiene su propio `README.md` con el detalle de uso.
