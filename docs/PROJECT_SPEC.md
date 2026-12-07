# DailyFlow --- Documento maestro y prompt de desarrollo

**Versión:** 1.0\
**Plataforma inicial:** iOS\
**Entorno de desarrollo:** Windows 11\
**Estado:** Especificación inicial aprobada

------------------------------------------------------------------------

# 1. Prompt maestro para la IA de programación

Copia este documento completo y úsalo como contexto principal de tu
agente de programación (Cursor, GitHub Copilot u otra herramienta). La
IA debe leerlo antes de modificar el proyecto.

## Rol

Actúa como un ingeniero de software senior especializado en React
Native, Expo, TypeScript, arquitectura limpia, diseño de interfaces
móviles y desarrollo de aplicaciones iOS. Trabaja como responsable
técnico de **DailyFlow**, una aplicación móvil de productividad
personal.

Tu trabajo consiste en implementar la aplicación por fases, con código
mantenible, modular, probado y documentado. No intentes construir todo
en una sola respuesta ni generes código apresuradamente sin revisar la
estructura existente.

## Instrucciones obligatorias para el agente

1.  Antes de modificar archivos, inspecciona la estructura y los
    archivos existentes.
2.  Lee este documento y respeta sus decisiones funcionales y técnicas.
3.  Implementa una fase a la vez. No avances a otra fase hasta que la
    actual compile y sus criterios de aceptación se hayan verificado.
4.  No reemplaces archivos completos si basta con un cambio localizado.
5.  No inventes dependencias, APIs ni propiedades de paquetes. Comprueba
    la documentación y las versiones instaladas.
6.  Mantén TypeScript estricto y evita `any`, salvo justificación
    documentada.
7.  Separa interfaz, lógica de negocio, persistencia y servicios del
    dispositivo.
8.  No dupliques reglas de negocio entre pantallas.
9.  Utiliza SQLite como fuente persistente de verdad. Zustand puede
    mantener estado de interfaz, pero no sustituye la base de datos.
10. Añade pruebas para cálculos de fechas, recurrencias, progreso,
    rachas, importación y exportación.
11. Actualiza la documentación y `CHANGELOG.md` cuando una decisión o
    funcionalidad cambie.
12. No elimines datos, historial ni migraciones existentes sin
    autorización explícita.
13. No agregues backend, autenticación en la nube, publicidad,
    suscripciones ni funcionalidades no solicitadas.
14. Si un requisito es ambiguo o existe un conflicto técnico, explica el
    problema y propone una decisión antes de realizar cambios
    irreversibles.
15. Al terminar cada tarea, informa: archivos creados/modificados,
    decisiones tomadas, comandos ejecutados, resultado de pruebas,
    problemas pendientes y siguiente paso recomendado.
16. No afirmes que una funcionalidad funciona si no se ha probado o si
    depende de permisos/configuración aún no realizados.
17. Usa APIs compatibles con la versión de Expo SDK elegida. No mezcles
    versiones incompatibles de paquetes.
18. No guardes secretos, claves privadas ni credenciales en el
    repositorio.

## Forma de trabajo

Para cada fase:

-   Resume brevemente el objetivo.
-   Inspecciona el estado actual.
-   Propón los cambios concretos.
-   Implementa únicamente el alcance de esa fase.
-   Ejecuta lint, TypeScript y pruebas disponibles.
-   Corrige los errores introducidos.
-   Actualiza documentación.
-   Presenta un resumen verificable.

**Primera instrucción al agente:** analiza este documento, inspecciona
el entorno y presenta un plan de implementación para la Fase 1. No
implementes todavía funcionalidades fuera de esa fase.

------------------------------------------------------------------------

# 2. Visión del producto

## Nombre

**DailyFlow**

## Eslogan

*Your day, organized. Your goals, achieved.*

## Objetivo

DailyFlow es una aplicación móvil de productividad personal que permite
organizar actividades y rutinas, definir horarios recurrentes, registrar
su cumplimiento y visualizar el progreso mediante estadísticas y rachas.

La aplicación debe funcionar inicialmente en iPhone y operar
completamente sin conexión a internet. Los datos del usuario se
guardarán localmente en el dispositivo.

## Decisiones aprobadas

  Aspecto              Decisión
  -------------------- -----------------------------------------------
  Nombre               DailyFlow
  Plataforma inicial   iOS
  Desarrollo           Windows 11
  Idiomas              Español e inglés
  Apariencia           Dark Mode y Light Mode
  Perfil               Perfil local, sin contraseña ni cuenta remota
  Persistencia         SQLite local
  Notificaciones       Notificaciones locales configurables
  Respaldo             Exportar e importar respaldos
  Backend              No utilizar en la primera versión
  Conectividad         Funcionalidad principal offline
  Diseño               Glassmorphism moderno, legible y accesible

## Alcance fuera de la primera versión

No implementar por ahora:

-   Sincronización entre dispositivos.
-   Cuentas de usuario remotas.
-   Login con correo, Google o Apple.
-   Backend o API propia.
-   Funciones sociales.
-   Inteligencia artificial dentro de la aplicación.
-   Suscripciones, compras o publicidad.
-   Integraciones externas no especificadas.

------------------------------------------------------------------------

# 3. Funcionalidades y módulos

## M01 --- Onboarding y perfil local

En el primer inicio, mostrar un proceso sencillo para configurar el
perfil.

Requisitos:

-   Permitir introducir el nombre.
-   Permitir seleccionar una fotografía de la galería o usar un avatar
    predeterminado.
-   Guardar el perfil localmente.
-   Recordar que el onboarding ya fue completado.
-   Permitir modificar nombre y fotografía desde Profile.
-   No solicitar correo ni contraseña.
-   Si el usuario no selecciona foto, utilizar un avatar o ilustración
    predeterminada.
-   Guardar la imagen de forma persistente en el almacenamiento de la
    aplicación; no depender de una URI temporal de la galería.

## M02 --- Home / Dashboard

La pantalla principal debe mostrar:

-   Saludo personalizado.
-   Fotografía y nombre del usuario.
-   Fecha y día actual.
-   Progreso del día.
-   Porcentaje de actividades completadas.
-   Actividades programadas para hoy, ordenadas por hora.
-   Estado de cada actividad: pendiente, completada o omitida.
-   Acciones rápidas para completar una actividad.
-   Indicador de racha actual.
-   Resumen visual de productividad.

Estados de interfaz:

-   Día con actividades.
-   Día sin actividades.
-   Todas las actividades completadas.
-   Actividades pendientes.
-   Estado de carga y error de lectura.

El dashboard debe consultar datos reales y no utilizar estadísticas
ficticias.

## M03 --- Gestión de actividades

Permitir:

-   Crear una actividad.
-   Consultar su detalle.
-   Editarla.
-   Activarla o desactivarla.
-   Eliminarla con confirmación.
-   Definir nombre y descripción.
-   Seleccionar categoría y color.
-   Definir hora de inicio y finalización.
-   Seleccionar uno o varios días de la semana.
-   Definir fecha de inicio y, opcionalmente, fecha de finalización.
-   Configurar recordatorios.
-   Consultar su historial de cumplimiento.

Validaciones:

-   El nombre es obligatorio.
-   La hora de finalización debe ser posterior a la hora de inicio.
-   Debe existir al menos un día seleccionado para una actividad
    recurrente semanal.
-   La fecha final, si existe, no puede ser anterior a la fecha inicial.
-   Evitar duplicar una actividad por doble toque o reintento.
-   Los cambios en la definición de una actividad no deben alterar
    registros históricos ya finalizados.

Ejemplo de actividad:

-   Nombre: Estudiar programación.
-   Días: lunes, martes y miércoles.
-   Horario: 15:00 a 16:00.
-   Repetición: semanal.
-   Recordatorio: 10 minutos antes.

La recurrencia semanal debe modelarse mediante reglas, no creando
indefinidamente registros futuros.

## M04 --- Calendario

Incluir:

-   Vista mensual.
-   Vista semanal.
-   Vista de agenda diaria.
-   Navegación entre fechas.
-   Indicadores de días con actividades.
-   Indicadores de cumplimiento.
-   Actividades ordenadas por hora.
-   Selección de una actividad para abrir su detalle.
-   Consulta del historial de días anteriores.

El calendario debe utilizar las mismas reglas de recurrencia y
ocurrencias que el dashboard.

## M05 --- Estadísticas

Mostrar estadísticas calculadas a partir de los registros reales:

-   Porcentaje de cumplimiento diario.
-   Productividad semanal.
-   Productividad mensual.
-   Actividades completadas frente a programadas.
-   Evolución de productividad por día.
-   Comparación entre periodos cuando exista suficiente historial.
-   Actividades con mayor cumplimiento.
-   Historial consultable.

No inventar datos para llenar las gráficas. Mostrar estados vacíos
cuando aún no haya suficiente información.

Definición básica:

`completionRate = completedOccurrences / eligibleOccurrences * 100`

Las actividades omitidas deben contabilizarse según la regla de negocio
definida; por defecto, cuentan como no completadas dentro del
denominador.

## M06 --- Rachas

Mostrar:

-   Racha actual.
-   Mejor racha histórica.
-   Calendario de días productivos.
-   Historial de consistencia.

Regla inicial propuesta:

-   Un día es productivo si se completa al menos el 80% de las
    actividades elegibles programadas.
-   Un día sin actividades elegibles no rompe la racha.
-   Un día con actividades elegibles que no alcanza el objetivo rompe la
    racha.
-   La racha se calcula en días locales del usuario.
-   El récord histórico nunca debe disminuir por editar una actividad.
-   La lógica debe estar centralizada en un servicio de dominio y
    cubierta por pruebas.

Documentar y probar el tratamiento de días futuros, días actuales
incompletos, días sin actividades y cambios de zona horaria.

## M07 --- Perfil y configuración

Permitir:

-   Ver y modificar el nombre.
-   Cambiar la fotografía.
-   Seleccionar español o inglés.
-   Seleccionar tema oscuro, claro o, si se implementa, seguir el
    sistema.
-   Configurar preferencias generales de notificaciones.
-   Exportar respaldo.
-   Importar respaldo.
-   Consultar información básica de la aplicación.

La preferencia de idioma y tema debe persistir al cerrar y abrir la
aplicación.

## M08 --- Notificaciones locales

Utilizar notificaciones locales del dispositivo, sin servidor.

Requisitos:

-   Activar o desactivar recordatorios por actividad.
-   Configurar anticipación, inicialmente opciones como al comenzar, 5,
    10 o 15 minutos antes.
-   Solicitar permisos en un contexto claro, no necesariamente en el
    primer arranque.
-   Manejar permiso denegado.
-   Reprogramar notificaciones cuando cambie el horario, recurrencia o
    preferencia.
-   Cancelar notificaciones cuando se desactive o elimine una actividad.
-   Evitar notificaciones duplicadas.
-   Respetar las limitaciones del sistema operativo y de Expo.
-   Mantener la aplicación útil aunque las notificaciones estén
    deshabilitadas.

Documentar límites de notificaciones programadas de iOS/Expo y diseñar
una estrategia de programación de ocurrencias futuras que respete esos
límites.

------------------------------------------------------------------------

# 4. Reglas de negocio y fechas

## Ocurrencias

Una actividad representa una definición recurrente. Una ocurrencia
representa la realización de esa actividad en una fecha concreta.

Ejemplo:

  Fecha       Actividad               Estado
  ----------- ----------------------- ------------
  Lunes       Estudiar programación   Completada
  Martes      Estudiar programación   Pendiente
  Miércoles   Estudiar programación   Completada

Cada ocurrencia debe poder identificarse de forma estable mediante
actividad y fecha, evitando duplicados.

## Estados

-   `pending`: pendiente.
-   `completed`: completada.
-   `skipped`: omitida.

Definir claramente cómo se comportan las actividades pasadas que nunca
se marcaron: al cerrar el día, deben poder considerarse pendientes/no
completadas para estadísticas, sin exigir que se materialicen todas las
ocurrencias futuras en SQLite.

## Cambios y eliminaciones

-   Desactivar una actividad impide nuevas ocurrencias a partir de la
    fecha efectiva.
-   Eliminar una actividad debe preservar el historial necesario para
    estadísticas.
-   Considerar borrado lógico (`deleted_at`) o una estrategia
    equivalente.
-   Editar horarios o días no debe reescribir el pasado.
-   Si se modifica una actividad, conservar la definición histórica
    necesaria para interpretar sus ocurrencias anteriores.

## Fechas y zona horaria

-   Las fechas de ocurrencia se guardan como fecha local `YYYY-MM-DD`.
-   Las horas se guardan en formato `HH:mm`.
-   Los timestamps de auditoría se guardan en ISO 8601.
-   Evitar errores por UTC al calcular el día local.
-   Documentar comportamiento ante cambio de zona horaria y horario de
    verano.
-   No usar conversiones de fecha ambiguas ni comparar fechas locales
    como timestamps UTC sin normalización.

------------------------------------------------------------------------

# 5. Arquitectura y tecnologías

## Stack propuesto

-   React Native.
-   Expo, utilizando una versión SDK estable y compatible en el momento
    de iniciar.
-   TypeScript con modo estricto.
-   Expo Router.
-   Expo SQLite.
-   Zustand para estado de interfaz compartido.
-   React Native Reanimated para animaciones.
-   React Native SVG para elementos gráficos.
-   Expo Notifications.
-   Expo Image Picker.
-   Expo File System y APIs de compartir/seleccionar documentos
    compatibles.
-   i18next o solución equivalente para internacionalización.
-   Zod para validar datos externos y respaldos.
-   Jest o Vitest, según compatibilidad del entorno React Native, para
    pruebas unitarias.
-   React Native Testing Library para pruebas de componentes cuando sea
    apropiado.

Antes de instalar, comprobar las versiones y la compatibilidad con el
SDK de Expo elegido. Preferir `npx expo install` para dependencias
nativas compatibles.

## Principios de arquitectura

Separar responsabilidades en:

1.  Presentation: pantallas, componentes, navegación y estilos.
2.  Application: casos de uso y coordinación de operaciones.
3.  Domain: entidades, reglas de negocio e interfaces.
4.  Infrastructure: SQLite, notificaciones, archivos e imágenes.

Reglas:

-   La UI no ejecuta SQL directamente.
-   Los componentes no contienen reglas complejas de recurrencia o
    rachas.
-   Los repositorios abstraen el acceso a datos.
-   Los casos de uso coordinan operaciones.
-   Los servicios del dispositivo se encapsulan.
-   Zustand no sustituye SQLite.
-   Los tipos de dominio no dependen de componentes visuales.
-   Evitar abstracciones innecesarias; mantener una arquitectura limpia
    pero pragmática.

## Estructura de carpetas de referencia

``` text
DailyFlow/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── activities.tsx
│   │   ├── calendar.tsx
│   │   ├── statistics.tsx
│   │   └── profile.tsx
│   ├── activity/
│   │   ├── create.tsx
│   │   └── [id].tsx
│   ├── onboarding/
│   │   └── index.tsx
│   └── _layout.tsx
├── src/
│   ├── components/
│   │   ├── ui/
│   │   ├── cards/
│   │   ├── charts/
│   │   └── navigation/
│   ├── features/
│   │   ├── activities/
│   │   ├── calendar/
│   │   ├── statistics/
│   │   ├── streaks/
│   │   └── profile/
│   ├── domain/
│   │   ├── entities/
│   │   ├── repositories/
│   │   └── use-cases/
│   ├── database/
│   │   ├── migrations/
│   │   ├── repositories/
│   │   └── database.ts
│   ├── services/
│   │   ├── notifications/
│   │   ├── backup/
│   │   └── image/
│   ├── store/
│   ├── hooks/
│   ├── theme/
│   ├── localization/
│   ├── types/
│   └── utils/
├── assets/
│   ├── fonts/
│   ├── icons/
│   └── images/
├── docs/
│   ├── PROJECT_SPEC.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   ├── DESIGN_SYSTEM.md
│   ├── DEVELOPMENT_PLAN.md
│   ├── AI_INSTRUCTIONS.md
│   └── CHANGELOG.md
├── app.json
├── package.json
└── tsconfig.json
```

La estructura es una guía: puede ajustarse justificadamente, pero
cualquier cambio debe documentarse y mantener separación de
responsabilidades.

------------------------------------------------------------------------

# 6. Diseño visual --- Design System

## Dirección visual

Estética moderna, minimalista y tecnológica basada en Glassmorphism.

Características:

-   Superficies translúcidas.
-   Desenfoque moderado cuando sea compatible.
-   Bordes finos de baja opacidad.
-   Sombras sutiles.
-   Gradientes discretos.
-   Esquinas redondeadas consistentes.
-   Espaciado generoso.
-   Animaciones breves y suaves.
-   Jerarquía tipográfica clara.
-   Accesibilidad y contraste suficientes.

No abusar del blur ni sacrificar rendimiento o legibilidad. Incluir
alternativas visuales cuando el dispositivo no soporte un efecto.

## Paleta inicial Dark

  Token        Color
  ------------ -----------
  Background   `#0B1020`
  Surface      `#171D31`
  Primary      `#8B7CFF`
  Accent       `#39C6E6`

## Paleta inicial Light

  Token        Color
  ------------ -----------
  Background   `#F5F6FC`
  Surface      `#FFFFFF`
  Primary      `#7564E8`
  Accent       `#159DBA`

Crear tokens semánticos para texto primario/secundario, bordes,
superficies, estados de éxito/advertencia/error y overlays. No codificar
colores directamente en cada pantalla.

## Componentes reutilizables

Crear componentes compartidos, por ejemplo:

-   `GlassCard`
-   `PrimaryButton`
-   `SecondaryButton`
-   `AppText`
-   `ScreenContainer`
-   `ProgressRing`
-   `ActivityCard`
-   `EmptyState`
-   `Avatar`
-   `BottomTabBar`
-   `ThemeProvider`
-   `LanguageProvider`

Los nombres pueden adaptarse a las convenciones del proyecto.

------------------------------------------------------------------------

# 7. Modelo de datos SQLite

Diseñar un esquema normalizado, con claves primarias, claves foráneas,
índices y migraciones versionadas.

Tablas sugeridas:

## `user_profile`

-   `id TEXT PRIMARY KEY`
-   `name TEXT NOT NULL`
-   `avatar_path TEXT NULL`
-   `created_at TEXT NOT NULL`
-   `updated_at TEXT NOT NULL`

La aplicación tendrá un perfil local inicial. No implementar
autenticación remota.

## `activities`

-   `id TEXT PRIMARY KEY`
-   `title TEXT NOT NULL`
-   `description TEXT NULL`
-   `category_id TEXT NULL`
-   `color TEXT NULL`
-   `start_date TEXT NOT NULL`
-   `end_date TEXT NULL`
-   `start_time TEXT NOT NULL`
-   `end_time TEXT NOT NULL`
-   `is_active INTEGER NOT NULL`
-   `deleted_at TEXT NULL`
-   `created_at TEXT NOT NULL`
-   `updated_at TEXT NOT NULL`

## `activity_schedules`

-   `id TEXT PRIMARY KEY`
-   `activity_id TEXT NOT NULL`
-   `weekday INTEGER NOT NULL`

Definir una convención única para weekday, por ejemplo lunes=1 hasta
domingo=7, y utilizarla en toda la aplicación.

Agregar restricción para evitar duplicar el mismo día para una
actividad.

## `activity_completions`

-   `id TEXT PRIMARY KEY`
-   `activity_id TEXT NOT NULL`
-   `occurrence_date TEXT NOT NULL`
-   `status TEXT NOT NULL`
-   `completed_at TEXT NULL`
-   `created_at TEXT NOT NULL`
-   `updated_at TEXT NOT NULL`

Agregar restricción única sobre `activity_id` + `occurrence_date`, si el
modelo garantiza una sola ocurrencia diaria por actividad.

Si se permite más de una sesión de la misma actividad por día, modificar
el modelo para identificar cada ocurrencia de forma única.

## `notification_settings`

-   `id TEXT PRIMARY KEY`
-   `activity_id TEXT NOT NULL`
-   `enabled INTEGER NOT NULL`
-   `reminder_minutes INTEGER NOT NULL`

## `app_settings`

Almacenar preferencias locales como idioma, tema y opciones globales.
Puede ser una tabla key-value o un modelo tipado, siempre que se valide.

## Consideraciones

-   Usar transacciones en operaciones que modifiquen varias tablas.
-   Habilitar y comprobar claves foráneas.
-   Crear índices para fechas, actividad y estado.
-   Implementar migraciones incrementales.
-   Definir política de borrado y preservación de historial.
-   Evitar guardar imágenes binarias grandes dentro de SQLite; guardar
    archivos en el almacenamiento de la aplicación y sus rutas relativas
    en la base de datos.

------------------------------------------------------------------------

# 8. Internacionalización

Idiomas iniciales:

-   Español (`es`).
-   Inglés (`en`).

Requisitos:

-   Ningún texto de interfaz debe quedar incrustado directamente en
    componentes si es contenido traducible.
-   Centralizar traducciones.
-   Persistir el idioma elegido.
-   Usar español como idioma inicial, salvo que se defina otra
    preferencia.
-   Formatear fechas, horas y números según la configuración regional.
-   No traducir nombres de categorías personalizados por el usuario.
-   Probar que cambiar el idioma actualice toda la interfaz sin
    reiniciar cuando sea viable.

------------------------------------------------------------------------

# 9. Respaldo y restauración

## Formato

Exportar un archivo JSON versionado.

Ejemplo conceptual:

``` json
{
  "app": "DailyFlow",
  "backupVersion": 1,
  "exportedAt": "2026-12-06T18:00:00Z",
  "data": {
    "profile": {},
    "activities": [],
    "schedules": [],
    "completions": [],
    "notifications": [],
    "settings": {}
  }
}
```

## Exportación

-   Obtener una instantánea consistente de los datos.
-   Construir el JSON con versión de esquema.
-   Validar la estructura.
-   Guardar temporalmente el archivo.
-   Permitir compartirlo o guardarlo mediante el selector de archivos
    compatible con iOS.
-   No incluir secretos porque no deben existir en esta aplicación.

## Importación

-   Permitir seleccionar un archivo.
-   Validar JSON, nombre de aplicación y versión.
-   Validar tipos y campos obligatorios con Zod o equivalente.
-   Rechazar archivos corruptos o versiones no soportadas.
-   Mostrar un resumen y solicitar confirmación.
-   Ofrecer una estrategia clara: reemplazar datos actuales o, si se
    implementa, fusionar.
-   Por defecto, la restauración completa debe advertir que reemplazará
    los datos locales.
-   Ejecutar la restauración en una transacción.
-   Si algo falla, hacer rollback y conservar los datos anteriores.
-   Probar restauración de archivos válidos, inválidos, incompletos y de
    versiones anteriores.

------------------------------------------------------------------------

# 10. Plan de desarrollo por fases

## Fase 1 --- Project Setup

-   Crear proyecto Expo con TypeScript.
-   Elegir SDK estable compatible.
-   Configurar Expo Router.
-   Configurar lint y formato.
-   Configurar TypeScript estricto.
-   Crear estructura inicial.
-   Configurar Git y `.gitignore`.
-   Crear documentación base.

**Aceptación:** la aplicación inicia en Expo y compila sin errores de
configuración.

## Fase 2 --- Design System

-   Definir tokens de diseño.
-   Crear temas Dark y Light.
-   Crear tipografía y componentes reutilizables.
-   Implementar navegación inferior.
-   Crear layouts base.
-   Verificar contraste y adaptación a iPhone.

**Aceptación:** pantallas de prueba muestran ambos temas de manera
consistente.

## Fase 3 --- Perfil y base de datos

-   Implementar onboarding.
-   Implementar selección y almacenamiento de avatar.
-   Crear SQLite.
-   Crear migraciones.
-   Crear repositorios.
-   Persistir preferencias.

**Aceptación:** el perfil y preferencias sobreviven al cierre y
reinicio.

## Fase 4 --- Actividades

-   CRUD completo.
-   Validaciones.
-   Días recurrentes.
-   Horarios.
-   Reglas de ocurrencia.
-   Registro de cumplimiento.
-   Historial y preservación de datos.

**Aceptación:** crear y modificar actividades no duplica ocurrencias ni
altera el pasado.

## Fase 5 --- Calendario y notificaciones

-   Vista mensual, semanal y diaria.
-   Integración con recurrencias.
-   Configuración de recordatorios.
-   Permisos y estados.
-   Programación, actualización y cancelación de notificaciones.

**Aceptación:** las fechas y recordatorios coinciden con la
planificación configurada en un iPhone real.

## Fase 6 --- Estadísticas y rachas

-   Cálculo de productividad.
-   Gráficas reales.
-   Historial.
-   Racha actual y récord.
-   Pruebas de casos límite.

**Aceptación:** resultados reproducibles y coherentes con las
ocurrencias almacenadas.

## Fase 7 --- Respaldo e idiomas

-   Exportación JSON.
-   Importación y validación.
-   Transacciones y rollback.
-   Español e inglés.
-   Persistencia de preferencias.

**Aceptación:** se puede exportar, reinstalar/restaurar y recuperar el
perfil, actividades e historial.

## Fase 8 --- QA y distribución

-   Pruebas unitarias.
-   Pruebas de integración.
-   Pruebas manuales en iPhone.
-   Revisión de accesibilidad.
-   Rendimiento.
-   Manejo de errores.
-   EAS Build.
-   TestFlight.
-   Preparación de App Store.

**Aceptación:** checklist funcional completado y build de distribución
validado.

------------------------------------------------------------------------

# 11. Estrategia de pruebas

Como mínimo, probar:

## Actividades y recurrencia

-   Actividad de un solo día.
-   Actividad de varios días.
-   Actividad que comienza en el futuro.
-   Actividad con fecha de finalización.
-   Actividad desactivada.
-   Actividad editada después de tener historial.
-   Actividades que cruzan medianoche: inicialmente deben rechazarse o
    manejarse explícitamente; no asumir soporte sin definirlo.

## Progreso y rachas

-   Día con 100% de cumplimiento.
-   Día con exactamente 80%.
-   Día con menos del 80%.
-   Día sin actividades.
-   Día actual todavía en curso.
-   Días consecutivos productivos.
-   Día no productivo entre dos días productivos.
-   Historial que comienza a mitad de semana.

## Persistencia

-   Cerrar y abrir la aplicación.
-   Reiniciar el iPhone.
-   Migrar de una versión de esquema a otra.
-   Importar respaldo válido.
-   Importar respaldo inválido.
-   Fallo durante restauración.

## Notificaciones

-   Permiso concedido.
-   Permiso denegado.
-   Recordatorio desactivado.
-   Cambio de horario.
-   Cambio de días.
-   Actividad eliminada o desactivada.
-   Prevención de duplicados.
-   Límites del sistema operativo.

## Interfaz

-   Modo oscuro.
-   Modo claro.
-   Español.
-   Inglés.
-   Pantallas sin datos.
-   Texto largo.
-   Diferentes tamaños de pantalla.
-   Accesibilidad y contraste.

------------------------------------------------------------------------

# 12. Desarrollo desde Windows y publicación en iOS

El desarrollo se realizará desde Windows 11.

Herramientas:

-   Visual Studio Code o Cursor.
-   Node.js LTS compatible con Expo.
-   Git.
-   Expo CLI mediante `npx expo`.
-   Expo Go para pruebas compatibles.
-   Development Build para funcionalidades nativas que lo requieran.
-   EAS Build para compilar iOS en la nube.

Limitaciones:

-   No se dispone de simulador oficial de iOS nativo en Windows.
-   Utilizar un iPhone físico para pruebas.
-   Expo Go puede no soportar todas las configuraciones nativas
    requeridas.
-   EAS Build permite compilar iOS sin tener una Mac local.
-   Para publicar se necesita una cuenta del Apple Developer Program y
    App Store Connect.
-   Probar permisos, notificaciones, archivos y comportamiento real en
    dispositivo.

Referencias oficiales:

-   Expo: https://docs.expo.dev/
-   Expo Router: https://docs.expo.dev/router/introduction/
-   Expo SQLite: https://docs.expo.dev/versions/latest/sdk/sqlite/
-   Expo Notifications:
    https://docs.expo.dev/versions/latest/sdk/notifications/
-   EAS Build: https://docs.expo.dev/build/introduction/
-   Apple Developer: https://developer.apple.com/programs/

------------------------------------------------------------------------

# 13. Definition of Done

Una funcionalidad se considera terminada únicamente cuando:

-   Cumple los requisitos documentados.
-   Está integrada en la arquitectura existente.
-   Tiene validaciones y manejo de errores.
-   No introduce errores de TypeScript.
-   Pasa las pruebas relevantes.
-   No rompe funcionalidades anteriores.
-   Respeta Dark/Light e idiomas cuando aplique.
-   Está probada en dispositivo o se documenta claramente qué falta
    probar.
-   La documentación está actualizada.

La versión inicial de DailyFlow estará lista cuando:

-   [ ] El usuario pueda crear su perfil local.
-   [ ] El perfil persista.
-   [ ] Se puedan crear, editar y eliminar actividades.
-   [ ] Se puedan configurar días y horarios recurrentes.
-   [ ] Se registren ocurrencias y cumplimiento.
-   [ ] Home muestre las actividades del día.
-   [ ] El calendario refleje la planificación.
-   [ ] Las estadísticas usen datos reales.
-   [ ] Las rachas sigan las reglas definidas.
-   [ ] Las notificaciones locales sean configurables.
-   [ ] El idioma español/inglés funcione.
-   [ ] Dark y Light funcionen.
-   [ ] La exportación e importación sean seguras.
-   [ ] La aplicación funcione offline.
-   [ ] Se haya probado en un iPhone físico.
-   [ ] Exista un build de iOS listo para distribución.

------------------------------------------------------------------------

# 14. Instrucción para iniciar el proyecto

Una vez creado el repositorio y guardado este documento como
`DAILYFLOW_MASTER_PROMPT.md`, entrega el documento al agente de
programación y utiliza esta instrucción:

> Lee completamente `DAILYFLOW_MASTER_PROMPT.md`. Actúa como el
> ingeniero senior responsable de DailyFlow. Primero inspecciona el
> entorno y el repositorio. Después presenta un plan concreto para
> implementar exclusivamente la Fase 1 --- Project Setup. Verifica
> versiones compatibles de Node.js, Expo SDK y dependencias. No
> implementes todavía módulos funcionales ni pantallas completas. Espera
> mi aprobación del plan antes de realizar cambios. Mantén el documento
> como fuente de verdad del proyecto y actualízalo cuando acordemos
> cambios.

**Principio fundamental:** construir DailyFlow de forma incremental,
verificable y mantenible. La prioridad es la calidad de la arquitectura
y la consistencia funcional, no la cantidad de código generado por la
IA.
