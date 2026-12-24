# Gobul

Cuaderno de pesca para aficionados. Apuntas capturas y salidas desde el móvil, guardas tus spots en privado y
completas un bestiario de 62 especies. Está en español e inglés y se instala como una app.

<p>
  <img src="docs/pantallas/portada.webp" width="49%" alt="Portada en un ordenador: Gobul, el siluro, pesca desde su barca frente a un pueblo de la costa">
  <img src="docs/pantallas/noche.webp" width="49%" alt="La misma portada de noche, con la luna, el faro, el farol de la barca y las ventanas del pueblo">
</p>
<p>
  <img src="docs/pantallas/fondo.webp" width="49%" alt="Final de la portada, en el fondo del mar: Cranc, el cangrejo, junto a un cofre lleno de monedas">
  <img src="docs/pantallas/ordenador.webp" width="49%" alt="Bestiario en un ordenador, con el modo oscuro: una caja de madera con las especies y la ficha de la lubina">
</p>
<p>
  <img src="docs/pantallas/inicio.webp" width="24%" alt="Inicio en el móvil: 58 semanas de racha, dos cofres por abrir y la salida de otro pescador">
  <img src="docs/pantallas/registro.webp" width="24%" alt="Primer paso del registro guiado: elegir la especie">
  <img src="docs/pantallas/cofre.webp" width="24%" alt="Un cofre recién abierto: ha tocado una corona para Gobul">
  <img src="docs/pantallas/medicion.webp" width="24%" alt="Medición por foto: dos puntos en los extremos del pez y una talla estimada de 42 cm, con un margen de 1 cm">
</p>

<sub>Los pescadores son ficticios y las fotos están generadas.</sub>

## Qué hace

- **Registro guiado.** Una captura se apunta con una pregunta por pantalla. Solo hacen falta la especie y la fecha; lo
  demás queda «Sin apuntar» y se añade cuando quieras.
- **Salidas.** Se empiezan y terminan en el agua, o se añaden después, con spot, modalidad, equipo y notas.
- **Bestiario.** Una caja con un hueco para cada especie. Las que pescas pasan de silueta a color, con su ficha de
  récords y capturas, y cada perfil tiene la suya.
- **Racha semanal.** Basta una salida o una captura a la semana. Una semana libre se perdona; dos seguidas la apagan.
- **Cofres.** Llegan con las capturas y con la racha, y traen doce premios: sombreros y colores para la mascota. No hay
  nada de pago.
- **Talla con una foto.** Con el pez junto a un marcador impreso o una tarjeta, la app corrige la perspectiva y calcula
  la talla con su margen. La foto no sale del móvil.
- **Spots en el mapa**, privados mientras no digas lo contrario.
- **Equipo y estadísticas**, con récords y evolución por meses.
- **Otros pescadores.** Seguir, me gusta, comentarios y ranking mensual.
- **Cuatro personajes que reaccionan a lo que haces.** Gobul, el siluro del logo, celebra las capturas; Pop, el
  pulpo, lleva las salidas; Gavina, la gaviota, trae los me gusta y los comentarios, y Cranc, el cangrejo, guarda los
  cofres.
- **Portada en 3D.** Se baja desde la barca de Gobul hasta el fondo del mar siguiendo el sedal. Los peces se apartan del
  ratón o del dedo y, de noche, las luces responden a su paso.
- **Modo claro y oscuro**, en el móvil y en el ordenador. De entrada sigue al dispositivo.

## Arrancarla

### Con Docker

```bash
cp .env.example .env         # pon una contraseña en POSTGRES_PASSWORD
docker compose up --build    # http://localhost:3000
```

Las migraciones se aplican solas. Los datos de ejemplo se añaden aparte, y al terminar se muestran el correo y la
contraseña de la cuenta demo:

```bash
docker compose exec app node seed.mjs --demo
```

### Sin Docker

Hace falta Node 24 o posterior. PostgreSQL 18 viene con las dependencias.

```bash
npm install
cp .env.example .env
npm run dev           # http://localhost:3000
npm run db:seed       # opcional, en otra terminal: datos de ejemplo
```

`npm run dev` arranca también la base de datos y aplica las migraciones. La cuenta demo es `demo@example.com`, con
contraseña `demo-demo`.

npm 12 avisa de que ha bloqueado unos scripts de instalación. No hacen falta.

Lo que se ve sin cobertura solo se activa en la versión final: `npm run build && npm start`, con la base de datos
abierta en otra terminal mediante `npm run db:start`.

## Comandos

| Comando                    | Qué hace                                                                      |
| -------------------------- | ----------------------------------------------------------------------------- |
| `npm run lint`             | ESLint. Falla si un componente lleva un texto visible escrito directamente    |
| `npm run types`            | TypeScript. Falla si se usa una clave de traducción que no existe             |
| `npm test`                 | Tests de reglas, permisos, privacidad y medición, con su propia base de datos |
| `npm run test:e2e`         | Recorridos en Chrome contra la app en marcha. `BASE_URL` los dirige a otra    |
| `npm run measure:accuracy` | Repite la tabla del error de la medición                                      |
| `npm run db:generate`      | Crea una migración a partir de los cambios en `db/schema.ts`                  |
| `npm run build:art`        | Vuelve a dibujar los personajes, los paisajes, los iconos y la portada        |
| `npm run build:species`    | Vuelve a dibujar las especies de `scripts/species`                            |
| `npm run build:icons`      | Genera los iconos a partir de `design/logo`                                   |

## Cómo está hecha

Next.js 16, React 19, TypeScript, Tailwind 4, Drizzle, PostgreSQL 18 y next-intl. La medición usa OpenCV.js y ONNX
Runtime en el navegador; el mapa, Leaflet, y la portada, three.js.

```
app/          páginas: portada, acceso, la app y el registro guiado
actions/      acciones de servidor: leen el formulario y llaman a lib
lib/          reglas, validación y permisos; en lib/measure, el cálculo de la talla, y en lib/landing, la escena 3D
db/           esquema y consultas
components/   interfaz
messages/     todos los textos, en español e inglés
data/         catálogo de especies, personajes y premios
config/       nombre de la app, idiomas y servidor de mapas
scripts/      migraciones, datos de ejemplo, dibujos e iconos
models/       modelos 3D de otros autores y el de la medición
design/logo/  las tres propuestas de logo y sus versiones
```

El nombre de la app se cambia en `config/site.ts`.

## Decisiones técnicas

**Base**

- **Se parte de [duolingo-clone](https://github.com/sanidhyy/duolingo-clone).** Su estructura, sus botones con relieve
  y su flujo de lecciones encajaban con el registro guiado y ahorraban más trabajo del que daban. Clerk, Stripe, Neon,
  el panel de administración y todos sus dibujos y sonidos se han quitado.
- **TypeScript 6 y no 7.** `typescript-eslint` todavía no admite la 7.
- **La salida se llama `trip` en el código.** «Sesión» se confundía con «iniciar sesión», también en la interfaz.

**Datos**

- **El catálogo de especies está en el código** y la base de datos guarda solo el identificador. Añadir una especie no
  necesita migración. Los nombres científicos están contrastados con GBIF y WoRMS.
- **La talla va en milímetros y el peso en gramos, como enteros.** Lo que falta es `null`, y la base de datos rechaza
  el cero.
- **Una captura sin spot propio ocurrió donde su salida.** Se resuelve al leer y hereda la privacidad de la salida.
- **Nadie más ve una salida en curso.** Diría dónde estás en ese momento.
- **El ranking corta los meses en hora peninsular** para que sea igual para todos. Las estadísticas usan la hora de
  cada persona.
- **El móvil elige el identificador de cada captura.** Si se envía dos veces porque se perdió la respuesta, se guarda
  una.

**Cuentas**

- **Las sesiones están en la base de datos.** La cookie lleva un valor aleatorio, y la base de datos guarda solo su
  huella.
- **Las contraseñas usan scrypt, que ya viene en Node**, con los parámetros que recomienda OWASP. Así no hay módulos
  nativos que compilar para ARM64.
- **Los límites de intentos se guardan en PostgreSQL.** Sobreviven a un reinicio y no hace falta Redis.

**Fotos**

- **Se vuelven a codificar al subirlas.** Así pierden los metadatos, GPS incluido, y se comprueba que son imágenes. Van
  de una en una: con ocho fotos enormes a la vez, la memoria bajó de 467 a 242 MB.
- **Se sirven por una ruta que comprueba permisos.** La foto de una captura privada también es privada.

**Interfaz**

- **El idioma no va en la dirección.** Un enlace compartido se abre en el idioma de quien lo recibe.
- **Los personajes, los paisajes y los iconos son modelos 3D escritos en código**, en `scripts/art`. Comparten luz y
  colores, y un comando los vuelve a dibujar todos. Los iconos pequeños, como el lápiz o la papelera, son de línea: a
  ese tamaño se leen mejor.
- **La app enseña imágenes planas, no 3D.** Cada personaje son unas pocas piezas recortadas de su modelo, y cada gesto
  dice cómo se mueven. Un gesto pesa unos 5 kB y no necesita librerías.
- **El 3D en directo está solo en la portada.** Mientras llega se ven imágenes de la misma escena, y son las que se
  quedan si el dispositivo no puede con él, ahorra datos o pide menos movimiento.
- **Las especies son pixel art.** Las 62 comparten trazo y colores, y corregir una regla las corrige todas.
- **La racha es semanal y perdona una semana.** Casi nadie puede pescar a diario. Los demás ven la tuya contando solo
  lo público.
- **Los cofres van numerados y los decide el servidor.** Pedir dos veces el mismo da el mismo premio. Las capturas
  privadas también cuentan: nadie tiene que publicar para conseguirlos.
- **El tema se guarda en una cookie.** El servidor ya envía la página con el tema elegido, y no hay un destello blanco
  al abrirla de noche.
- **Sin cobertura, el envío espera y se repite al volver.** El móvil no guarda páginas ni fotos: son privadas y los
  móviles se prestan.

**Despliegue**

- **Las migraciones se aplican al arrancar.** Si fallan, la versión nueva no llega a ponerse en marcha.
- **`docker-compose.yml` no publica puertos.** El de la app se abre solo en local, con `docker-compose.override.yml`.

Las de la medición, con las pruebas que las decidieron, están en [docs/medicion.md](docs/medicion.md).

## Precisión de la medición

Con fotos generadas de medidas conocidas, el error mediano va del 0,15 al 0,30 % con el marcador y del 0,23 al 0,61 %
con la tarjeta; el peor caso fue del 1,34 %. Con una foto real de un tablero impreso, el error mediano fue del 0,8 %.

Eso es solo el cálculo. Los extremos que propone la app aciertan en ocho de cada diez fotos reales, y por eso siempre
hay que confirmarlos. Todavía no se ha probado con un marcador impreso y un pez de verdad. El método, las tablas y los
límites están en [docs/medicion.md](docs/medicion.md).

## Privacidad y seguridad

- La regla de quién ve qué está en un solo archivo, `db/queries/visibility.ts`. De un spot privado, los demás solo
  reciben que existe: ni nombre ni coordenadas.
- La ubicación se pide solo al pulsar «Usar mi ubicación».
- El navegador pide el mapa a openstreetmap.org, que ve la IP y la zona que se mira. El servidor de mapas se cambia en
  `config/site.ts`.
- El login admite cinco intentos por correo e IP cada 15 minutos. También hay límites para registrarse, comentar y
  subir fotos.
- La política de contenido es estricta: solo se ejecutan los scripts de la propia app.
- Los registros del servidor no incluyen los valores de una consulta fallida.
- Al borrar la cuenta se borran todos sus datos y sus fotos.

## Desplegar en Coolify

Las imágenes base y las dependencias tienen versión para ARM64. En marcha, la app está limitada a 512 MB y PostgreSQL,
a 256 MB. La construcción necesita unos 2 GB de memoria libre.

1. Sube el repositorio a GitHub u otro servidor de Git.
2. En Coolify, abre el proyecto, pulsa **+ New** y elige el repositorio y la rama. Si es privado, conecta antes la
   GitHub App de Coolify o una clave de despliegue.
3. En **General > Build pipeline**, elige **Compose**. Pon `/` en **Base Directory** y `/docker-compose.yml` en
   **Docker Compose Location**.
4. En **Environment Variables**, rellena:

   | Variable            | Valor                                                           |
   | ------------------- | --------------------------------------------------------------- |
   | `APP_URL`           | La dirección pública, como `https://gobul.example.com`          |
   | `POSTGRES_PASSWORD` | Una contraseña hecha con `openssl rand -hex 24`                 |
   | `DEMO_PASSWORD`     | Opcional: la contraseña de la cuenta demo, si la vas a publicar |

5. En **Domains**, añade el dominio al servicio `app` con el puerto interno: `https://gobul.example.com:3000`. El
   puerto solo le dice al proxy dónde escucha la app; la dirección pública no lo lleva.
6. Pulsa **Deploy** y comprueba que `https://gobul.example.com/api/health` responde `{"ok":true}`.
7. Si quieres la cuenta demo, abre la terminal del contenedor `app` y ejecuta `node seed.mjs --demo`.

Ten en cuenta:

- **No añadas `ports:` a PostgreSQL ni actives «Connect to predefined network».** Así la base de datos solo es
  accesible para la app.
- **La contraseña de PostgreSQL se fija en el primer arranque.** Cambiar la variable después no la cambia en la base de
  datos.
- **Con Cloudflare delante en modo proxy, la app ve la IP de Cloudflare** y personas distintas compartirían los límites
  por IP. Deja el registro DNS en «DNS only».
- **Una cuenta demo pública la puede cambiar cualquiera.** Repetir el paso 7 la deja como nueva sin tocar a nadie más.

### Copias de seguridad

Hay que copiar la base de datos y las fotos. Coolify añade un identificador a los nombres; míralos con `docker ps` y
`docker volume ls`.

```bash
docker exec CONTENEDOR_DB pg_dump -U app -Fc app > gobul.dump
docker run --rm -v VOLUMEN_FOTOS:/data -v "$PWD":/copia alpine tar czf /copia/fotos.tgz -C /data .
```

Para restaurarlas:

```bash
docker exec -i CONTENEDOR_DB pg_restore -U app -d app --clean --if-exists < gobul.dump
docker run --rm -v VOLUMEN_FOTOS:/data -v "$PWD":/copia alpine tar xzf /copia/fotos.tgz -C /data
```

## Limitaciones

- No se puede recuperar una contraseña olvidada, porque la app no envía correos.
- Lo que se guarda sin cobertura espera con la app abierta. Si la cierras antes de recuperar la señal, se pierde.
- No hay panel de moderación. Un comentario solo lo pueden borrar quien lo escribió y quien publicó la captura o la
  salida.

## Licencia

MIT. Una parte viene de duolingo-clone y su aviso tiene que conservarse; la licencia del resto se puede cambiar. Las
librerías, fuentes y modelos de terceros están en [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Los autores de los
modelos 3D salen también en la página de créditos de la app, enlazada desde la portada.
