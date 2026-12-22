# Plan

App web de pesca (nombre provisional en `config/site.ts`), mobile-first, en español e inglés, instalable como PWA.

## Punto de partida

Se parte de [sanidhyy/duolingo-clone](https://github.com/sanidhyy/duolingo-clone) (MIT, commit `954feb1`). Revisado el código, compensa usarlo:

| Se aprovecha                                                            | Se elimina                                                           |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Layout con barra lateral, columna fija derecha y `FeedWrapper`          | Clerk, Stripe, Neon, Vercel, panel `react-admin`                     |
| `components/ui` (botón con relieve, diálogo, progreso, avatar, avisos)  | Cursos, unidades, lecciones, vidas, tienda, promociones              |
| Flujo de lección: cabecera con progreso, tarjetas de opción, pie, final | Todos los SVG, sonidos, mascotas, nombre y logo                      |
| Ranking y tarjeta de misiones (pasa a progreso del bestiario)           | `zustand`, `react-use`, `react-confetti` (se resuelven sin librería) |

## Bloques

- [ ] **1. Base limpia.** Next.js 16, Tailwind 4 con paleta marina en variables, i18n es/en, PostgreSQL con migraciones, tests, logo y navegación.
- [ ] **2. Cuentas.** Registro, login con límite de intentos, logout, perfil, avatar, borrado de cuenta.
- [ ] **3. Capturas y salidas.** Registro guiado, fotos sin EXIF, salidas en curso y pasadas, "Sin apuntar" editable.
- [ ] **4. Bestiario.** Catálogo, ilustraciones propias, cuadrícula, ficha de especie, bestiario por perfil.
- [ ] **5. Resto.** Spots con mapa, equipo, estadísticas, feed, me gusta, comentarios, ranking, PWA.
- [ ] **6. Medición por foto.** ArUco y tarjeta con OpenCV.js, extremos propuestos, lupa, error documentado.
- [ ] **7. Despliegue y cierre.** Docker, compose, guía de Coolify, seed, E2E, revisión visual a 375 y 1440 px en ambos idiomas.

## Riesgos conocidos

- **Docker no está disponible en esta máquina.** Se valida todo lo que se pueda sin él (salida `standalone`, migraciones desde cero, dependencias ARM64 en el lockfile) y se deja constancia de lo que no.
- **Medición:** una tarjeta pequeña extrapola mal a un pez largo. Se mide el error con imágenes de medidas conocidas antes de decidir el método y los límites.
- **Modelo para proponer los extremos:** se evalúa con fotos reales; si no es fiable, los marca el usuario.
