# Rueca

El bastón (*distaff*) de Loom para tocar en el navegador, con un libro de patrones para anotar los borradores de tu partida.

## Uso

1. **Tocar**: con el teclado como en el juego (`c d e f g a b`, y `Shift`+`C` para el do agudo) o tocando las notas en pantalla. Cada 4 notas forman una frase; una pausa de 3 s la corta.
2. **Libro de patrones**: el juego sortea las notas de cada borrador en cada partida, así que se anotan a mano (4 letras, p. ej. `ecgd`) o tocándolas y copiando las últimas 4 con ⬅️. ▶ toca el borrador anotado.
3. Al completar una frase, si coincide con un borrador anotado se muestra su nombre; si coincide al revés, se avisa (en el juego, tocar un borrador al revés lo invierte).

## Estado

- Guarda los borradores anotados en `localStorage['rueca']` como `{ "Apertura (Opening)": "ecgd", … }`.
- `🔗 Compartir` copia un link con los borradores (`?b=` JSON); un link compartido no pisa lo guardado.
- Se integra con `💾 Escritorio` del índice raíz.
