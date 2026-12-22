# Medición por foto

La app calcula la talla de un pez a partir de una foto en la que se ve también una referencia de tamaño
conocido: el marcador que se imprime desde la propia app (un cuadrado negro de 10 cm) o una tarjeta estándar
(85,6 × 53,98 mm, ISO/IEC 7810 ID-1). Todo ocurre en el móvil. La foto que se hace para medir no se envía ni se
guarda.

## Cómo funciona

1. **Busca la referencia** con OpenCV.js. Primero el marcador (ArUco, diccionario `DICT_4X4_50`, número 0) y, si no
   está, una tarjeta.
2. **Afina sus cuatro esquinas** por debajo del píxel: recorre cada lado, busca dónde cambia el color y ajusta una
   recta.
3. **Corrige la perspectiva** con la homografía que lleva esas esquinas a sus milímetros reales.
4. **Propone el hocico y la cola** con U²-Netp, un modelo de 4,6 MB que separa el objeto principal del fondo. Los
   extremos son los dos puntos más alejados de su silueta.
5. **La persona corrige los puntos** con una lupa y confirma. La talla se redondea a medio centímetro y se enseña con
   su margen.

La app no da ningún número si no encuentra una referencia, si la foto está inclinada más de 40° o si la referencia se
ve tan pequeña o tan lejos del pez que la duda pasa del 5 %. En esos casos explica cómo repetir la foto y deja
escribir la talla a mano.

Son unos 12 MB que se descargan la primera vez que se usa, y no antes. Después quedan en la caché del navegador.

El código está en `lib/measure` y las pantallas, en `components/measure`.

## Error obtenido

### Fotos generadas, de medidas conocidas

192 fotos calculadas con una cámara de móvil simulada (26 mm, 1600 × 1200) y con desenfoque, ruido, sombras y
compresión JPEG. Hay tres fondos y cuatro inclinaciones, de 0° a 30°. Los extremos del pez se conocen, así que la tabla
mide solo el error del cálculo, antes de redondear. Se repite con `npm run measure:accuracy`.

| Referencia | Junto al | Pez    | Fotos con talla | Error mediano | Error máximo | Dentro del margen |
| ---------- | -------- | ------ | --------------- | ------------- | ------------ | ----------------- |
| Marcador   | centro   | 20 cm  | 12 de 12        | 0,15 %        | 0,18 %       | 12 de 12          |
| Marcador   | centro   | 40 cm  | 12 de 12        | 0,19 %        | 0,25 %       | 12 de 12          |
| Marcador   | centro   | 70 cm  | 12 de 12        | 0,26 %        | 0,39 %       | 12 de 12          |
| Marcador   | centro   | 100 cm | 9 de 12         | 0,27 %        | 0,67 %       | 9 de 9            |
| Marcador   | hocico   | 20 cm  | 12 de 12        | 0,17 %        | 0,23 %       | 12 de 12          |
| Marcador   | hocico   | 40 cm  | 12 de 12        | 0,17 %        | 0,31 %       | 12 de 12          |
| Marcador   | hocico   | 70 cm  | 4 de 12         | 0,30 %        | 1,05 %       | 4 de 4            |
| Marcador   | hocico   | 100 cm | 0 de 12         | —             | —            | —                 |
| Tarjeta    | centro   | 20 cm  | 12 de 12        | 0,61 %        | 0,73 %       | 12 de 12          |
| Tarjeta    | centro   | 40 cm  | 10 de 12        | 0,61 %        | 1,34 %       | 10 de 10          |
| Tarjeta    | centro   | 70 cm  | 0 de 12         | —             | —            | —                 |
| Tarjeta    | centro   | 100 cm | 0 de 12         | —             | —            | —                 |
| Tarjeta    | hocico   | 20 cm  | 4 de 12         | 0,23 %        | 1,08 %       | 4 de 4            |
| Tarjeta    | hocico   | 40 cm  | 0 de 12         | —             | —            | —                 |
| Tarjeta    | hocico   | 70 cm  | 0 de 12         | —             | —            | —                 |
| Tarjeta    | hocico   | 100 cm | 0 de 12         | —             | —            | —                 |

De aquí salen los consejos de la app: la referencia va junto al centro del pez, y la tarjeta solo se recomienda para
peces de hasta unos 50 cm.

### Una foto real

Las fotos generadas son más limpias que las de verdad. Por eso el margen se ajustó con una foto real de un tablero
impreso, de la documentación de OpenCV. Con casillas de solo 46 píxeles como referencia se midieron 341 distancias del
tablero:

- El 96 % quedó dentro del margen calculado, que apunta al 95 %.
- En las que la app habría aceptado (duda menor del 5 %), el error mediano fue del 0,8 % y el 95 % no pasó del 2,7 %.

### Encontrar la referencia sobre fondos reales

33 fotos reales de peces, de iNaturalist y con licencia abierta, con la referencia dibujada encima en perspectiva. No
se incluyen en el repositorio.

| Referencia                 | Encontrada | No encontrada | Confundida con otra cosa |
| -------------------------- | ---------- | ------------- | ------------------------ |
| Marcador                   | 33 de 33   | 0             | 0                        |
| Tarjeta, en cinco colores  | 151 de 165 | 14            | 0                        |
| Ninguna (no hay que verla) | —          | —             | 0 de 33                  |

### Los extremos propuestos

En esas mismas 33 fotos, con los extremos reales marcados a mano:

| Referencia     | A menos del 5 % | A menos del 10 % | Error mediano de la talla |
| -------------- | --------------- | ---------------- | ------------------------- |
| Marcador       | 27 de 33        | 30 de 33         | 0,9 %                     |
| Tarjeta azul   | 27 de 33        | 29 de 33         | 0,8 %                     |
| Tarjeta dorada | 26 de 32        | 27 de 32         | 1,3 %                     |

Acierta en ocho de cada diez. En el resto hay que mover algún punto, y por eso la talla nunca se guarda sin que la
persona confirme.

## Decisiones, con la prueba que las decidió

- **Homografía y no la posición de la cámara.** Calcular la postura de la cámara necesita suponer su focal y a veces
  elige la solución reflejada: el error del percentil 95 fue del 9 al 14 %, frente al 0,5–1,3 % de la homografía.
- **El marcador se busca siempre primero.** Es más exacto que la tarjeta y no se confunde con nada.
- **La tarjeta se comprueba cuatro veces.** Sus lados tienen que verse, su proporción y sus ángulos tienen que ser
  posibles desde una cámara de móvil, el resultado tiene que repetirse y sus lados no pueden seguir más allá de las
  esquinas. Esto último evita tomar por tarjeta un trozo de un folio o de un mantel de cuadros.
- **U²-Netp para los extremos.** GrabCut solo acertó en 8 de 33 fotos. U²-Netp funciona en el navegador con ONNX
  Runtime en unos 2 segundos, y su licencia (Apache 2.0) permite distribuirlo. El módulo de redes de OpenCV.js tardaba
  más de 15 con el mismo modelo.
- **Los dos puntos no se llaman hocico y cola.** El modelo no los distingue siempre y la medida es la misma en los dos
  sentidos.
- **1600 píxeles bastan.** A partir de ahí manda la altura del pez sobre el suelo, que no depende de la resolución.

## Límites

- **No se ha probado con un marcador impreso y un pez de verdad.** Antes de fiarte, mide con la app un objeto que
  hayas medido con una cinta.
- El pez tiene grosor, así que sus extremos quedan algo más cerca de la cámara que la referencia y parece más largo.
  Cada centímetro de altura a 70 cm de distancia añade un 1,4 %. El margen cuenta con un 2 %.
- Un pez curvado mide menos en línea recta que estirado.
- El marcador tiene que salir de la impresora al 100 %. Si mide 9,7 cm, la talla sale un 3 % más grande.
- Hay que hacer la foto sin zoom. Con el teleobjetivo o el gran angular, en cuanto la foto está algo inclinada las
  proporciones de una tarjeta dejan de encajar y la app no la acepta.
- Una tarjeta de color parecido al fondo puede no encontrarse. Sobre un fondo liso y distinto va mejor.
