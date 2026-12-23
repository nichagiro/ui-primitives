# Changelog

Todos los cambios notables de este proyecto se documentarán en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.9.9] - 2026-12-23

### Cambiado
- `fetcher` (`src/api/fetcher.ts`): en desarrollo local (`localhost`, `127.0.0.1`, `[::1]`) ahora conserva solo el path relativo (ej. `/WebApiSiamComunesAuth/...`) sin anteponer `http://coimbandev05`; en producción mantiene `window.location.origin`.

## [1.9.8] - 2026-12-23

### Cambiado
- `BuscarPaciente`, `DocumentCollector` y `PendientesAdmision`: el valor por defecto de `useMock` ahora es siempre `false` (se elimina la detección por `import.meta.env.DEV`). Para habilitar el modo mock debe pasarse explícitamente `useMock={true}`.
- `PendientesAdmision`: actualizada la ruta del endpoint a `/siamapi/api/v1/admissions/patients/{id}/pending`.
- Demo local (`src/demo/FeaturesTab.tsx`): los componentes de features pasan `useMock` explícitamente en `true`.

## [1.9.7] - 2026-12-20

### Cambiado
- `BuscarPaciente`: eliminadas las props `className`, `columns`, `closeOnSelect`, `triggerLabel` y `title`; las columnas (`DEFAULT_PATIENT_COLUMNS`) pasan a ser internas, el modal siempre se cierra al confirmar selección y se remueve el export `DEFAULT_PATIENT_COLUMNS`.
- `PendientesAdmision`: eliminadas las props `closeOnSelect`, `triggerLabel` y `title`; el modal siempre se cierra al confirmar selección.
- `DocumentCollector`: eliminadas las props `triggerLabel` y `title`.

## [1.9.6] - 2026-12-20

### Cambiado
- `BuscarPaciente`: eliminadas las props `endpoint` y `onSearch`; la consulta al API `/WebApiSiamComunesAuth/api/buscarpacienteplus` pasa a ser interna y se remueve el export `DEFAULT_PATIENTS_SEARCH_URL`.
- `PendientesAdmision`: eliminadas las props `endpoint`, `onFetch`, `columns`, `isRowHighlighted` y `className`; la URL `/api/v1/admissions/patients/{id}/pending`, las columnas (`DEFAULT_PENDING_COLUMNS`) y el resaltado de citas vencidas (`isOverdueAppointment`) pasan a ser internos. Se remueven los exports `DEFAULT_PENDING_ADMISSIONS_URL` y `DEFAULT_PENDING_COLUMNS`.

## [1.9.5] - 2026-12-18

### Corregido
- `BuscarPaciente`: ahora envía siempre `nombre`, `apellidos` e `identificacion`; los parámetros que no corresponden al criterio de búsqueda se envían vacíos.

## [1.9.4] - 2026-12-18

### Cambiado
- `fetcher` (`src/api/fetcher.ts`): para rutas relativas (`/…`), antepone `http://coimbandev05` cuando se ejecuta en desarrollo local (`localhost`, `127.0.0.1`, `[::1]`) y `window.location.origin` en producción.

## [1.9.3] - 2026-12-18

### Corregido
- `BuscarPaciente`, `DocumentCollector` y `PendientesAdmision`: el valor por defecto de `useMock` ahora usa `import.meta.env.DEV` (`true` solo en desarrollo local de la librería y compilado a `false` en el paquete publicado), evitando que quede en modo mock al consumirse en aplicaciones ejecutándose en `localhost`.

## [1.9.2] - 2026-12-18

### Corregido
- Eliminada la dependencia de `process.env.NODE_ENV` y el `define` en `vite.config.ts` que provocaban `ReferenceError: process is not defined` en el build de producción de Storybook.

### Cambiado
- `fetcher` (`src/api/fetcher.ts`): resuelve automáticamente las rutas relativas (`/…`) anteponiendo `window.location.origin` sin necesidad de helper externo ni de inyectar el origin desde los hooks.
- `BuscarPaciente`, `DocumentCollector` y `PendientesAdmision`: eliminado `src/lib/env.ts`; el default de `useMock` ahora evalúa `window.location.hostname` (`localhost`, `127.0.0.1`, `[::1]`).

## [1.9.1] - 2026-12-18

### Cambiado
- `BuscarPaciente`, `DocumentCollector` y `PendientesAdmision`: el valor por defecto de `useMock` ahora es `true` solo en entorno de desarrollo (`process.env.NODE_ENV === 'development'`, preservado en el build de librería) y `false` en producción u otros entornos.
- `BuscarPaciente`, `DocumentCollector` y `PendientesAdmision`: las URLs por defecto de las APIs ahora se resuelven siempre contra `window.location.origin` sin dominios hardcodeados.
- `BuscarPaciente`: actualizado endpoint por defecto a `/WebApiSiamComunesAuth/api/buscarpacienteplus` con query params `identificacion`, `nombre` y `apellidos`, exigido mínimo de 3 caracteres en todos los filtros (incluido `documentNumber` y `autoSubmit`), y habilitada la búsqueda local en la tabla de resultados (`searchable={true}`).
- `DocumentCollector`: eliminadas las notificaciones `toast` al adicionar o eliminar documentos; solo se muestra `<Alert variant="error">` interno cuando ocurre un error del servidor.

## [1.9.0] - 2026-12-18

### Añadido
- `PendientesAdmision`: nuevo componente de lógica extendida en `src/components/features/PendientesAdmision/` para consultar y seleccionar pendientes de admisión por paciente (`GET /api/v1/admissions/patients/{id}/pending`), con búsqueda integrada en `DataTable`, filas hijas (`children`) visibles con prefijo `↳`, resaltado configurable (`isRowHighlighted`, por defecto citas vencidas), selección simple o múltiple, `hideTrigger`, reseteo de estado al cerrar y modo `useMock`.
- `BuscarPaciente`: nuevo componente de lógica extendida en `src/components/features/BuscarPaciente/` para buscar y seleccionar pacientes por documento o nombres y apellidos, con `autoSubmit` opcional (por defecto `false`), `hideTrigger`, reseteo de estado al cerrar y modo `useMock`.
- `DocumentCollector`: nuevo componente de lógica extendida en `src/components/features/DocumentCollector/` para consultar, adjuntar, descargar y eliminar documentos clínicos con filtrado local de alcance (`Históricos` / `Actuales`), procedimientos, formatos `image/*` y `.pdf`, `autoSubmit` opcional (por defecto `false`), `hideTrigger`, reseteo de estado al cerrar y modo `useMock`.
- `DataTable`: props `headerVariant?: 'muted' | 'soft' | 'solid'` e `isRowSelectable?: (row: T) => boolean` para excluir filas específicas de la selección (sin indicador visual ni interacción) manteniendo su apariencia normal.
- `Select`: prop `options` para pasar opciones estructuradas, virtualización de listas grandes y lookups O(1).
- `Modal`: soporte de `variant` y `colorScheme` en el encabezado.
- Capa HTTP interna (`src/api/`) con `fetcher` y `unwrapApiResponse`, y hook `useRequest` (`src/hooks/`).
- `RadioGroup`: soporte para `value` controlado y `defaultValue`.
- `Icons`: agregados `DownloadIcon`, `TrashIcon` y `PlusIcon`.

## [1.8.10] - 2026-12-09

### Corregido
- `Select`: extracción de texto plano desde `ReactNode` (`getOptionText`) para opciones con contenido JSX compuesto (ej. `{code}-{name}`), evitando comas de `Array.prototype.toString()` tanto en el texto seleccionado/tooltip como en el filtrado por búsqueda.

### Seguridad
- Actualización de `cross-spawn` (`7.0.6` -> `7.1.2`, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f) y `minimatch` (override `^11.0.10`, GHSA-3924-r96c-gp9w) en dependencias de desarrollo.

## [1.8.9] - 2026-11-11

### Añadido
- `Toast`: soporte para toasts persistentes (sin barra de progreso ni auto-dismiss) mediante `persistent: true` o `duration: 0`.
- `Toast`: soporte para botones interactivos con `action` (acción afirmativa/primaria) y `cancel` (acción de cancelación/descarte con `onClick` opcional para cerrar directamente). Ambos botones cierran el toast al hacer clic por defecto (salvo `autoDismiss: false`).
- `Toast`: persistencia automática por defecto cuando se define `action` o `cancel`, configurable con temporizador explícito pasando `duration`.
- `Toast`: ocultamiento automático del icono temático y de la "X" superior derecha en presencia de botones de acción para optimizar el ancho disponible y evitar desalineaciones en mensajes multilínea; configurable con `showIcon: true`.
- `Toaster`: prop `autoClose?: boolean` (default `true`) para configurar persistencia por defecto a nivel global.
- Tipos públicos exportados: `ToastAction`, `ToastOptions`, `ToastEntry` y `ToasterProps`.

## [1.8.8] - 2026-11-06

### Cambiado
- `Check` (variante switch): el track en estado unchecked ahora es `bg-card` con `border border-border` y hover `peer-hover:border-foreground/30` (antes `bg-muted` sin borde, apenas visible sobre el fondo). Con `error`, el borde pasa a `border-danger`. Al checkear, el borde adopta el color del scheme (`peer-checked:border-*`). El knob agrega `border border-border` cuando está unchecked y `border-transparent` al checkear.

## [1.8.7] - 2026-10-27

### Añadido
- `DataTable`: prop `pageSizeOptions` para personalizar las opciones del selector "filas por página". Si no se pasa o `pageSize` no está en las opciones, se usa el primer valor de `pageSizeOptions`.

## [1.8.6] - 2026-10-15

### Seguridad
- Resueltas 2 vulnerabilidades **transitivas de `devDependencies`** (no afectan a quienes consumen la librería publicada) mediante `pnpm.overrides`:
  - `braces` (high, GHSA-vfj7-8cjw-p6xm) vía `@tailwindcss/cli > @parcel/watcher > micromatch`: se fija `@parcel/watcher@2.6.0`, que reemplaza `micromatch` por `picomatch` y elimina la cadena vulnerable.
  - `uuid` (moderate, GHSA-w5hq-g745-h8pq) vía `@hookform/devtools`: se fija `uuid@^11.1.1`.

### Cambiado
- Actualización de `devDependencies`: `@storybook/*` a `10.6.2`, `vitest`/`@vitest/*` a `5.0.5`, `vite` a `8.3.4`, `eslint` a `10.12.0`, `react-hook-form` a `7.90.0`, `react`/`react-dom` a `19.3.1`, entre otras.
- `README`: lista de componentes actualizada — agrega `Tabs`, `Loading`, `FormError` y el helper `toast`, reflejando las exportaciones reales del barrel.

## [1.8.5] - 2026-10-15

### Añadido
- Tests para `FileUpload` (11 casos: subida, single/multiple, duplicados, `maxSize`, modo controlado, `disabled`) y para `Toaster`/`toast` (8 casos: variantes, duraciones, `maxVisible`, cierre por botón y programático, portal) — dos componentes públicos que no tenían test.

### Cambiado
- Refactor de `className` inline fuera del JSX hacia constantes/funciones (`styles.ts` en `form/`, a nivel módulo o `helpers.ts` en `ui/`) en: Check, RadioGroup, FieldWrapper, Select, SelectOptionsList, FileDropzone, Panel, Pagination, Loading, Modal, ToastItem, DataTable (Toolbar, SelectionCell, SortIcon, helpers). Misma salida renderizada.
- `DataTable`: refactor interno dividiendo el JSX en `TableHeader`, `TableBody`, `TableRow`, `TableSkeleton`, `TableEmpty` y `TableFooter`, más el hook `useDataTable` con la lógica de selección, orden, paginación, edición y expansión; la config compartida viaja agrupada en la prop interna `view: TableView<T>`. `DataTable.tsx` pasa de ~480 a ~36 líneas. `rowClassName` ahora se evalúa una vez por fila en lugar de tres.
- `Select`: extracción del hook `useSelect` (estado del dropdown, navegación con teclado, selección). `Select.tsx` pasa de 367 a 128 líneas.
- `ui/`: componentes unificados a la estructura de carpetas (`index.ts` + `types.ts` + `styles.ts` + componente), igual que `form/` — Alert, Button, Chip, Loading, Modal, Pagination, Panel y Tabs (con sus hooks `useModal` y `useTabs`), y `getPageNumbers` movido a `Pagination/helpers.ts`. Sin cambios en la API pública.
- `dist/style.css`: se dejó de emitir una utilidad de `display` (modo tabla) que se generaba de forma incidental por el nombre de una variable interna ya eliminada en este refactor; ningún componente de la librería la usaba.

## [1.8.4] - 2026-10-15

### Cambiado
- `FileUpload`: refactor interno dividiendo el componente en `FileDropzone` (área de drop + input), `FileList` (lista de archivos con preview y eliminar) y `helpers.ts` (`formatSize`, `isImage`). Sin cambios en la API pública.

## [1.8.3] - 2026-09-16

### Añadido
- `Tabs`: prop `keepMounted` — opcional (default `false`). Al activarla, los paneles inactivos permanecen montados (ocultos con `display: none`) preservando su estado interno al cambiar de tab. Los tabs deshabilitados nunca se montan. Con `false` (default) se mantiene el comportamiento actual de desmontar los paneles inactivos.

## [1.8.2] - 2026-09-15

### Cambiado
- Eliminado `src/lib/colorSchemes.ts`: cada componente vuelve a definir sus mapas de clases por color scheme en archivos locales (`styles.ts`).
- Componentes de formulario reorganizados en carpetas propias (`Input/`, `TextArea/`, `Check/`, `RadioGroup/`, `FileUpload/`, `FieldWrapper/`, `FormError/`), cada una con su `types.ts`, `styles.ts` e `index.ts`, siguiendo el patrón de `Select/`. Types por componente en lugar de `form/types.ts`. Sin cambios en la API pública.
- Migración del merge de clases a la utilidad `cn()` en componentes UI (Alert, Button, Chip, Modal, DataTable, Icons).

## [1.8.0] - 2026-09-11

### Añadido
- `DataTable`: prop `disabledRows` — array de row keys que deshabilita filas (sin selección, expansión, edición ni `onRowClick`). Funciona en modos `single` y `multiple`; `select-all` ignora las filas deshabilitadas. Estilo visual: `opacity-50` + `pointer-events-none` + `aria-disabled`.
- Story `DisabledRows` y secciones de demo con filas deshabilitadas.

## [1.7.2] - 2026-09-10

### Corregido
- `Select`: soporte uniforme de `value` como `string | number` en opciones. Comparaciones tipo-agnósticas (`String()` en ambos lados) en toggle de selección, selectAll, labels seleccionados y estado visual del dropdown — elimina duplicación tipo `[1,1,1,1,1]` al seleccionar opciones con value numérico.
- `Select`: eliminada conversión `Number()` del sync con react-hook-form para que los valores del hidden input se conserven como string tal cual llegan del DOM.

### Cambiado
- `Select`: el botón "Deseleccionar todos" ahora siempre muestra "Seleccionar todos".

## [1.7.1] - 2026-09-10

### Añadido
- `CHANGELOG.md` con historial de versiones y flujo de release.

### Corregido
- `Select`: eliminado scroll automático fantasma al hacer hover con mouse en opciones del dropdown en modo múltiple con `selectAll`.

### Cambiado
- Refactor de tipos de formulario: centralización en `src/components/form/types.ts`, extracción de `FormError` y división de `Select` en carpeta.
- Centralización de los color schemes en `src/lib/colorSchemes.ts`.

## [1.7.0] - 2026-09-02

### Añadido
- Componente `Loading` con variantes spinner, dots y bars.

## [1.6.1] - 2026-09-02

### Corregido
- Rotación del spinner en el estado de carga de `Button`.

## [1.6.0] - 2026-08-26

### Añadido
- Componente `Tabs` con variantes underline, pill y cards.
- Soporte de props en los inputs del `CellEditor` de `DataTable`.

## [1.5.0] - 2026-08-26

### Cambiado
- `Select` renderiza el dropdown en un overlay ancestro cuando está dentro de dialog/modal.

## [1.4.4] - 2026-08-18

### Corregido
- Ruta de tipos en `package.json` (`dist/src/index.d.ts` → `dist/index.d.ts`).

## [1.4.3] - 2026-08-18

### Corregido
- `DataTable`: separación de props `scrollable`/`scrollHeight` y bug de scroll virtual.

## [1.4.2] - 2026-08-13

### Cambiado
- `DataTable`: windowing manual en modo scrollable vía `rowHeight`, sin virtualizar con `renderExpanded`.

## [1.4.1] - 2026-08-13

### Corregido
- El editor de input en `DataTable` solo hace commit de `onCellEdit` cuando el valor cambia.

## [1.4.0] - 2026-08-12

### Añadido
- Edición inline en `DataTable` (input/select/check) con doble-clic o ícono de lápiz.

## [1.3.6] - 2026-08-06

### Añadido
- `DataTable`: expandir con click en la fila, prop `expandOnRowClick` y `rowClassName`.

## [1.3.5] - 2026-08-04

### Cambiado
- `Select` renderiza el dropdown vía portal a `document.body`.
- Documentación de `Toast` en Storybook.

## [1.3.4] - 2026-07-08

### Eliminado
- Prop `toolbarActions` de `DataTable`.

## [1.3.3] - 2026-07-07

### Cambiado
- `DataTable`: la prop `card` se reemplaza por `shadow-sm` permanente.

## [1.3.2] - 2026-07-03

### Cambiado
- `Panel`: se elimina la lógica de borde coloreado; siempre renderiza el botón del header con chevron.

## [1.3.1] - 2026-07-03

### Cambiado
- CSS: consolidación de `tokens.css` y `style.css` en un único `src/index.css` con estructura `@layer`.

## [1.3.0] - 2026-07-03

### Añadido
- `DataTable`: filas expandibles con panel de detalle + reestructuración de tabs del demo.

## [1.2.8] - 2026-06-30

### Añadido
- `Modal`: posicionamiento y estilos mejorados con stories y tests adicionales.

## [1.2.7] - 2026-06-30

### Corregido
- `Modal`: posicionamiento fijo y auto-centrado del elemento `dialog`.

## [1.2.6] - 2026-06-30

### Corregido
- `Select`: posición fija + detección de flip para overflow dentro de `Panel`.

## [1.2.5] - 2026-06-23

### Añadido
- Prop `isRequired` en componentes de formulario (asterisco visual sin validación nativa).

## [1.2.4] - 2026-06-23

### Cambiado
- Limpieza y ajustes en componentes de formulario, stories y tests.

## [1.2.3] - 2026-06-23

### Cambiado
- Refactor de componentes de formulario y `Panel`/`Toast` con actualización de stories y tests.

## [1.2.2] - 2026-06-22

### Añadido
- CSS compilado, carpeta `styles`, limpieza de `DESIGN.md` y documentación de theming en `README`.

## [1.2.1] - 2026-06-22

### Corregido
- Externalización de `jsx-runtime` y ruta de tipos en `package.json`.

## [1.2.0] - 2026-06-22

### Añadido
- Animación de colapso/expansión en `Panel`.

## [1.1.0] - 2026-06-22

### Añadido
- Componente `Panel`.
- Actualización de configuración de ESLint.

### Cambiado
- Eliminación de CI.
- Corrección de tests de `Modal` y `RadioGroup`.

## [1.0.0] - 2026-06-19

### Añadido
- Primera versión estable de la librería con README, CI y configuración de publicación.