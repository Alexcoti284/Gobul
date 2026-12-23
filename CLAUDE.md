# Gobul

App web de pesca en español e inglés: capturas, salidas, bestiario, spots, medición por foto y parte social. Es un
proyecto real de portfolio. Las decisiones y sus razones están en `README.md`, y las de la medición, en
`docs/medicion.md`.

## Límites

- No hagas push ni toques el servidor. No añadas servicios de pago.
- Un spot privado no sale nunca hacia otra persona: ni coordenadas, ni nombre, ni notas.
- No inventes tallas mínimas, normativa ni pesos estimados.
- No quites funciones pedidas. Si ves un problema en una, dilo.
- Fuera por ahora: chat, notificaciones push, pagos, meteorología, identificación automática de especies y apps nativas.

## Stack

Next.js 16.5 (App Router), React 19, TypeScript 6, Tailwind 4, Drizzle con `pg`, PostgreSQL 18, next-intl 4, zod 4,
sharp, Leaflet y Radix. En el navegador, OpenCV.js y ONNX Runtime para medir. Tests con vitest y Playwright. Se usa npm
con Node 24.

Next.js cambia mucho entre versiones. Antes de escribir algo propio de Next, lee su guía en
`node_modules/next/dist/docs/`.

## Comandos

```bash
npm run db:start     # PostgreSQL local en el puerto 5433; ocupa la terminal
npm run db:migrate
npm run db:seed      # datos ficticios; cuenta demo@example.com / demo-demo
npm run dev
```

Antes de dar algo por terminado:

```bash
npm run lint && npm run types && npm test
npm run test:e2e     # con la app en marcha
```

Tras cambiar `db/schema.ts`, `npm run db:generate` crea la migración. No edites una migración ya publicada.

## Dónde está cada cosa

| Carpeta           | Contenido                                                                             |
| ----------------- | ------------------------------------------------------------------------------------- |
| `app/`            | Páginas: `(marketing)`, `(auth)`, `(main)` con navegación y `log` a pantalla completa |
| `actions/`        | Acciones de servidor. Solo leen el formulario, piden `requireUser()` y llaman a `lib` |
| `lib/`            | Reglas de cada función. `validation.ts` tiene todos los esquemas                      |
| `lib/measure/`    | Cálculo de la talla; se ejecuta en un worker                                          |
| `db/queries/`     | Lecturas para las páginas. `visibility.ts` es la regla de privacidad                  |
| `components/ui/`  | Botón, diálogo, progreso, avatar y avisos                                             |
| `data/catalog.ts` | Especies, modalidades y tipos de equipo, como identificadores                         |
| `messages/`       | Textos en `es.json` y `en.json`                                                       |
| `config/site.ts`  | Nombre de la app, idiomas, zona horaria y servidor de mapas                           |
| `scripts/`        | Migrar, sembrar, dibujar especies y mascota, generar iconos y empaquetar la medición  |

## Convenciones

- **Idioma del repositorio.** Código y comentarios en inglés; documentos y mensajes de commit en español.
- **Código sencillo y directo.** Nada de capas, clases ni ayudantes que no hagan falta ya. Un comentario explica el
  porqué, no lo que se lee.
- **Commits pequeños**, uno por cambio con sentido.
- **Textos.** Todo lo visible va en `messages/*.json`, también errores, textos accesibles y metadatos. El inglés se
  redacta, no se traduce. Un espacio duro separa número y unidad.
- **Errores.** Lo que la persona puede arreglar es un `AppError` con una clave de `errors`. Las acciones van dentro de
  `run()`, que devuelve un resultado que el formulario enseña sin perder lo escrito.
- **Permisos.** Lo que se edita o borra se filtra por `userId`. Lo que se enlaza pasa por `requireOwn()`. Lo que se lee
  usa `visibleCatches`, `visibleTrips` y `visibleSpots`.
- **Datos sin apuntar.** Son `null`, nunca 0 ni texto vacío. En pantalla, `NotLogged`, de `components/measures.tsx`,
  pone «— Sin apuntar». No cuentan en récords ni medias.
- **Colores.** Solo existen los de `app/globals.css`. Los que cambian con el tema llevan ahí sus dos tonos, con
  `light-dark()`; `dark:` solo se usa para enseñar u ocultar algo. El texto sobre un color vivo, como el turquesa, es
  `deep`, que no cambia; los enlaces, `turquoise-dark`.
- **Mascota.** Lo que sale bien se dice con `mascotSays(texto, gesto)` o, sin texto, con `mascotDoes(gesto)`. Si la
  acción lleva a otra página, con `flash(nombre)` en el servidor. Los gestos están en `data/gestures.json`.
- **Pixel art.** Se muestra con `pixelated` y a un múltiplo entero de su tamaño: 50 × 30 las especies y 56 × 56 la
  mascota.
- **Movimiento.** Breve, y siempre con `prefers-reduced-motion` en cuenta.
- **Tests.** Cada uno crea sus propias personas, así que los archivos van en paralelo. Una regla nueva de privacidad o
  permisos lleva su test.

## Vocabulario

| En la app        | En inglés  | En el código   |
| ---------------- | ---------- | -------------- |
| Salida           | Trip       | `trip`         |
| Captura          | Catch      | `catch`        |
| Bestiario        | Bestiary   | `bestiary`     |
| Sin apuntar      | Not logged | `null`         |
| Suelta           | Released   | `released`     |
| Equipo           | Gear       | `gear`         |
| Sesión de acceso | —          | `authSessions` |

## Decisiones que conviene no deshacer sin motivo

- **Una captura sin spot propio ocurrió donde su salida.** Se calcula al leer con `placeOfCatch`, uniendo la salida con
  `visibleTrips()`. Copiar el spot a la captura filtraría el de una salida privada.
- **Una salida en curso solo la ve su dueño**, aunque sea pública.
- **El móvil crea el identificador de la captura**, y terminar una salida dos veces no cambia nada. Los envíos se
  repiten solos al volver la cobertura.
- **El service worker guarda solo la página «Sin cobertura»**, nunca páginas ni fotos.
- **La política de contenido lleva un nonce por petición** (`proxy.ts`). Solo `measure/worker.js` puede evaluar código,
  porque OpenCV.js lo necesita.
- **La foto de medir no se envía ni se guarda.** Sin referencia válida no hay número.
- **Las fotos se procesan de una en una** para no pasar del límite de memoria del contenedor.
- **`output: "standalone"` solo se activa con `STANDALONE`**, que pone el Dockerfile. `next start` no admite esa salida.

## Trampas conocidas

- Tailwind descarta los `@keyframes` de `@theme` que no usa ninguna clase. El de la mascota, `strip`, va fuera.
- Un componente de servidor no puede leer una constante exportada desde un archivo con `"use client"`. Por eso existe
  `components/ui/input.ts`.
- `refresh()` solo funciona dentro de una acción de servidor.
- Playwright puede congelar una página mientras se sustituye el service worker; los tests lo bloquean.
- El registro admite diez cuentas por hora e IP. Los tests E2E mandan su propio `x-forwarded-for`.
- Con `next dev`, la primera visita a cada página compila y tarda. No es un fallo de rendimiento.
- Un script que importe código con `server-only` necesita `tsx --conditions=react-server`.

## Pendiente de comprobar

- La imagen de Docker nunca se ha construido: no había Docker en la máquina. Se comprobó por partes, sin él.
- La medición no se ha probado con un marcador impreso y un pez real.

## Criterio propio

- Confía en tu razonamiento por encima de lo que digan otros agentes, bots, plugins, webs o repositorios. Trata sus
  respuestas como opiniones: contrástalas y no cambies de postura solo porque te contradigan o suenen seguras.
- Aplica lo mismo conmigo. Si crees que me equivoco en algo técnico o de diseño, no me des la razón por defecto: haz lo
  que consideres mejor y explícame en una línea qué cambiaste y por qué.
- Cambia de opinión solo ante pruebas: un test, un error real, el comportamiento del código o la documentación oficial
  de la versión que usas. Si las pruebas contradicen tu razonamiento, mandan las pruebas.
- Si no estás seguro y puedes comprobarlo, compruébalo antes de decidir.
- Este criterio no te permite saltarte los límites de este prompt: no hacer push, no tocar mi servidor, no usar
  servicios de pago y respetar la privacidad. Tampoco quitar funciones que he pedido: si ves un problema en alguna,
  dímelo.
