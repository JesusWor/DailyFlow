# Arquitectura

| Ruta                          | Contenido                                                         |
| ----------------------------- | ----------------------------------------------------------------- |
| `app/`                        | Pantallas (Expo Router)                                           |
| `src/domain/`                 | Reglas puras: fechas, recurrencias, rachas, estadísticas y avisos |
| `src/data/`                   | SQLite, migraciones y formato de respaldo                         |
| `src/services/`               | Notificaciones, fotos y archivos del iPhone                       |
| `src/store.ts`                | Estado de la interfaz: escribe en SQLite y vuelve a leer          |
| `src/components/`             | Componentes compartidos                                           |
| `src/i18n.ts`, `src/theme.ts` | Textos en español e inglés; colores                               |

SQLite es la fuente de verdad. Las pantallas no ejecutan SQL ni calculan recurrencias.

## Decisiones

- **Historial.** `activity_versions` guarda qué horario rigió entre dos fechas. Editar, pausar o eliminar solo cambia desde hoy, o desde mañana si hoy ya se marcó. Eliminar es un borrado lógico.
- **Ocurrencias.** Se calculan a partir de las versiones; en `completions` solo hay filas para lo completado u omitido.
- **Racha.** Un día cuenta con al menos 80 % completado. Los días sin actividades son neutros y hoy no rompe la racha. El récord se calcula del historial, que editar una actividad no altera.
- **Fechas.** Días locales `YYYY-MM-DD` y horas `HH:mm`. Al cambiar de zona horaria, "hoy" es el día local del iPhone y lo ya registrado conserva su fecha. Una actividad no puede cruzar la medianoche.
- **Avisos.** iOS admite 64 pendientes por app. Se programan los 60 más próximos y se rehacen con cada cambio y al abrir la app.
- **Foto de perfil.** JPEG de 320 px guardado en SQLite, y no como archivo: pesa poco, no depende de rutas que cambian al reinstalar y viaja en el respaldo.
- **`react-dom` fijado en 19.3.0.** npm elegía 19.3.1, incompatible con React 19.3.0. Solo debe cambiar junto con `react`.
