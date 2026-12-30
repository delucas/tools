# Notas

Calculadora de notas de examen hecha con Vue: calificás cada consigna (B, B-, R, R-, M, N/C) y te dice la nota.

## Uso

1. Armá el examen: una fila por consigna. Las que dejes sin puntaje se reparten en partes iguales lo que falta para 100; si la suma no puede dar 100, avisa y no calcula. Arrastrá el control ⠿ para reordenarlas: cada una conserva su nombre, su puntaje y lo ya calificado.
2. Tocá la calificación de cada consigna. La nota aparece al instante, y es provisoria hasta calificarlas todas.
3. Siguiente estudiante guarda y pasa al próximo. Tocá un nombre de la tabla para corregirlo.
4. Debajo de la tabla, el histograma cuenta estudiantes por nota: el 4 va de 4,00 a 4,99 (o de a 10 si la nota es el porcentaje). Solo entran los que están calificados del todo.
5. 📋 Copiar para planilla copia calificaciones, porcentaje y nota de todos, separados por tabs y con coma decimal.
6. Todo se guarda en el navegador. 🔗 Compartir copia un link con el examen, nunca con los estudiantes.

La solapa 📝 Calificar es para el uso diario; ⚙️ Examen reúne la configuración (consignas, conversión y calificaciones).

## Valores iniciales

| Calificación | B | B- | R | R- | M | N/C |
|---|---|---|---|---|---|---|
| Parte del puntaje | 100 % | 75 % | 50 % | 25 % | 0 % | 0 % |

- Conversión por referencias: 0 % es 1, 60 % es 4, 80 % es 7 y 100 % es 10. Entre referencias, la nota sube en línea recta, y la lista se ordena sola por porcentaje. También puede ser igual al porcentaje.
- Menos de 4 es un 2: nadie saca 3, la nota salta de 2 a 4. Al desactivarlo se respeta la escala lineal, con una nota mínima de 2 que se puede cambiar o dejar vacía. Nada de esto corre si la nota es igual al porcentaje.
- Redondeo a dos decimales. Al redondear al entero más cercano, un 3,5 pasa a 4 aunque no llegue al 60 %; para evitarlo, usá "siempre para abajo".

El color de cada calificación sale de su porcentaje, de verde (100 %) a rojo (0 %); N/C va en blanco. Arrastrá el control ⠿ para cambiar el orden en que aparecen; no afecta las notas.

Todo es editable. Si cambiás el examen, se recalculan las notas de todos.
