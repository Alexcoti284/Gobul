# Logo

Siluro de frente con sombrero de fieltro. Las tres propuestas comparten la idea y cambian la construcción:

1. **Una sola línea** (`propuesta-1-una-linea.svg`): la boca y los bigotes son un único trazo y las puntas se cierran como anzuelos. **Es la elegida**: tiene la silueta más reconocible, es la más simple y la que mejor aguanta al reducirla.
2. **Contorno cerrado** (`propuesta-2-sello.svg`): labios gruesos y bigotes en S. Más cómica, pero los bigotes parecen añadidos y a 32 px la boca se empasta.
3. **Medallón** (`propuesta-3-medallon.svg`): el sombrero y los bigotes rompen un aro. Funciona como sello grande, pero el aro compite con la mandíbula y roba tamaño a la cara.

| Archivo                              | Uso                                                             |
| ------------------------------------ | --------------------------------------------------------------- |
| `simbolo.svg`, `simbolo-claro.svg`   | Símbolo sobre fondo claro u oscuro                              |
| `logotipo.svg`, `logotipo-claro.svg` | Símbolo con el nombre                                           |
| `simbolo-pequeno.svg`                | 32 px o menos: trazo más grueso, sin barbillas, sombrero macizo |
| `favicon.svg`                        | Favicon, a partir del símbolo pequeño                           |
| `icono.svg`, `icono-maskable.svg`    | Iconos de la PWA                                                |

`npm run build:icons` genera los PNG y el `.ico` a partir de estos archivos.
