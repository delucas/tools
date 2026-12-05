# Regexorcista

Probador de expresiones regulares (sintaxis de JavaScript) pensado para quien ya sabe regex y quiere confiar en el patrón antes de ponerlo en producción.

- **🎯 Coincidencias**: resaltado en vivo, posiciones y tabla de grupos (con nombre o numerados). Tocar una fila selecciona ese tramo en el texto.
- **✏️ Reemplazo**: vista previa de `replace` con `$1`, `$<nombre>`, `$&`, etc.
- **🧪 Casos**: dos listas, "debe coincidir" y "no debe coincidir", como tests unitarios. Se puede exigir coincidencia completa (toda la línea) o alcanza con que la contenga.
- **⏱ Rendimiento**: avisa de formas sospechosas de backtracking catastrófico (`(a+)+`, `(a|ab)*`, `.*x.*`) y mide cuánto tarda el patrón con una entrada que crece (`prefijo + bomba × n + sufijo`). El gráfico log-log y la pendiente dicen si crece en forma lineal, cuadrática o exponencial. **👹 Cargar un ejemplo diabólico** lo muestra en acción.
- **🌍 Portabilidad**: qué partes del patrón cambian o no existen en Python, Go, Java, PHP y C#, incluidas trampas silenciosas (`$` acepta un `\n` final, `\d` toma dígitos Unicode en Python y .NET, el punto toma `\r`), y el código listo para copiar en cada lenguaje.

Todo corre en un Web Worker con límite de 2 s: un patrón que explota se corta sin colgar la página. Nada sale del navegador. El estado se guarda en `localStorage` y **🔗 Compartir** copia un link con patrón, modificadores, texto y casos.

Límites: el análisis de portabilidad y las sospechas son heurísticas sobre el texto del patrón; la medición es la prueba de verdad.
