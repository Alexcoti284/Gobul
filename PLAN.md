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

- [x] **1. Base limpia.** Next.js 16, Tailwind 4 con paleta marina en variables, i18n es/en, PostgreSQL con migraciones, tests, logo y navegación.
- [x] **2. Cuentas.** Registro, login con límite de intentos, logout, perfil, avatar, borrado de cuenta.
- [x] **3. Capturas y salidas.** Registro guiado, fotos sin EXIF, salidas en curso y pasadas, "Sin apuntar" editable.
- [x] **4. Bestiario.** Catálogo, ilustraciones propias, cuadrícula, ficha de especie, bestiario por perfil.
- [x] **5. Resto.** Spots con mapa, equipo, estadísticas, feed, me gusta, comentarios, ranking, PWA.
- [x] **6. Medición por foto.** ArUco y tarjeta con OpenCV.js, extremos propuestos, lupa, error documentado.
- [x] **7. Despliegue y cierre.** Docker, compose, guía de Coolify, seed, E2E, revisión visual a 375 y 1440 px en ambos idiomas.

## Riesgos y en qué quedaron

- **Docker no está disponible en esta máquina.** La imagen no se ha construido nunca. Se comprobó por partes lo que hace:
  dependencias para ARM64, compilación desde una copia limpia, migraciones desde cero, arranque, memoria y datos de
  ejemplo.
- **Medición:** una tarjeta pequeña extrapola mal a un pez largo. Se confirmó con fotos de medidas conocidas, y por eso
  la app solo la recomienda hasta unos 50 cm y no da número si la duda pasa del 5 %.
- **Modelo para proponer los extremos:** U²-Netp acierta en ocho de cada diez fotos reales. Es bastante para proponerlos,
  y la persona siempre los confirma. Los datos están en `docs/medicion.md`.
