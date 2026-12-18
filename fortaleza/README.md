# Fortaleza

Medidor de la fuerza de una contraseña: cuántos bits de entropía tiene, qué patrones la debilitan y cuánto tardarían en adivinarla.

## Uso

1. Escribí o pegá una contraseña (con **👁️ Ver** la mostrás).
2. Arriba aparece el nivel (de *Muy débil* a *Muy fuerte*) y los bits estimados, junto a la cuenta ingenua que solo mira los tipos de caracteres.
3. **Cómo la ve un atacante** la parte en trozos: contraseñas populares (incluidas variantes con a→@, o→0 y mayúsculas), años, secuencias (`abc`, `321`), filas del teclado (`qwerty`, `asdf`), repeticiones y caracteres sin patrón, con los bits de cada uno.
4. **Tiempo para adivinarla** compara cuatro escenarios: en línea con y sin límite de intentos, y base filtrada con hash lento (bcrypt) o rápido (MD5/SHA-1).
5. **Para mejorarla** sugiere qué cambiar.

La contraseña no se envía, no se guarda en el navegador y no viaja en el link. Para generar una, está [Sauriopass](../sauriopass/).

## Límites

Es una estimación inspirada en zxcvbn, mucho más chica: la lista de contraseñas comunes tiene unas 100 entradas y no hay diccionario de palabras, así que una frase de palabras comunes puede salir más fuerte de lo que es. Tomalo como un techo.
