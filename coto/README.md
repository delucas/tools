# Coto

Armá un pedido con tus productos habituales y cargalo de una en el carrito de [COTO](https://www.coto.com.ar), sin navegar su web.

## Uso

1. Instalá el favorito **Cargar pedido** arrastrándolo a la barra de favoritos del navegador (una sola vez).
2. Tildá productos y ajustá cantidades. Para sumar uno nuevo, pegá su link de COTO: el nombre, la foto, la categoría y el precio se completan solos.
3. Tocá `Copiar pedido y abrir COTO` y, ya en COTO con tu sesión iniciada y el domicilio elegido, tocá el favorito. Agrega los productos de a uno y al final muestra cuáles no entraron y por qué.

Si el favorito no anda, `Usar la consola` copia un script equivalente.

El catálogo arranca vacío. El catálogo y el pedido se guardan en el navegador. Compartir copia un link con el pedido y Reiniciar borra las dos cosas.

## Catálogo en un archivo

- `💾 Guardar catálogo` descarga `coto-catalogo.json` con tus productos y favoritos, sin el pedido ni los precios.
- `📂 Cargar catálogo` suma los productos del archivo a los que ya tenés: actualiza los repetidos, no borra ninguno y no toca el pedido.

## Límites

- El total es estimado: usa el precio de lista, sin promociones ni envío. El stock recién se conoce al cargar el pedido.
- Solo productos por unidad. Los que se venden por peso hay que agregarlos a mano.
- Pensado para envío a domicilio; el retiro en sucursal no está probado.
- Si un producto ya estaba en el carrito, puede cambiarle la cantidad en vez de sumar.
- Usa las llamadas internas de la web de COTO, que no son una API pública: si las cambian, hay que ajustar `cargarEnCoto` y `consultar` en `index.html`.
