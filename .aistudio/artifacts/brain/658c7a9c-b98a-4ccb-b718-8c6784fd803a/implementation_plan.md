# Limpieza Automática de GitHub Actions y Nuevo ID de App

Este plan actualiza el flujo de compilación remota con Sanny Builder en GitHub Actions para mantener el repositorio automático limpio sin acumulación de carpetas ni historial de compilaciones repetidas, y cambia el identificador de paquete de la aplicación Android a `com.cleostudio.kzmpxq`.

## User Review & Critical Decisions

> [!IMPORTANT] Todas las decisiones principales fueron confirmadas durante la fase de aclaración y se aplicarán de forma automática tras aprobar este plan.

- **Confirmed Decision 1 (Archivo fuente único en el repositorio)**: En lugar de crear carpetas nuevas con marca de tiempo en cada compilación, la app reutilizará y sobrescribirá siempre un único archivo fuente fijo para el código CLEO activo y limpiará carpetas temporales heredadas si existen.
- **Confirmed Decision 2 (Limpieza automática de Actions)**: Al finalizar la descarga del archivo `.csa` o `.csi` compilado (o al recoger el registro de error), la app eliminará automáticamente el artefacto ZIP generado y borrará las ejecuciones anteriores de GitHub Actions para no saturar el historial ni el almacenamiento de la cuenta.
- **Requested Update 3 (Identificador de paquete)**: Se actualizará el identificador de aplicación (`applicationId`) de `com.aistudio.cleostudio.kzmpxq` a `com.cleostudio.kzmpxq`, manteniendo intacto el espacio de nombres interno para preservar recursos y compatibilidad del proyecto.

---

## 1. Overview & Core Concept

- **What It Does**: Optimiza el repositorio privado automático usado por CLEO Studio en GitHub para que funcione como un entorno de compilación limpio y reciclable: siempre actualiza el mismo archivo fuente, evita colas duplicadas mediante concurrencia, y elimina artefactos y ejecuciones antiguas en segundo plano. Además, asigna el identificador definitivo `com.cleostudio.kzmpxq` al paquete Android generado.
- **Target Audience / Persona**: Desarrolladores de mods CLEO para GTA San Andreas Android que compilan múltiples versiones o pruebas seguidas desde su teléfono usando su cuenta de GitHub.
- **Key Value**: Mantiene el repositorio ordenado con un solo archivo de trabajo, evita consumir cuota de almacenamiento de artefactos de GitHub Actions y deja una sola ejecución limpia visible en la cuenta.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. El usuario pega o importa su código CLEO en la pestaña GitHub y pulsa **Compilar con Sanny Builder (GitHub)**.
  2. La tarjeta de estado en tiempo real muestra las fases habituales (`Preparando repositorio`, `Subiendo código`, `En cola`, `Compilando`, `Descargando`) sin pasos manuales extra.
  3. Tras descargar el binario compilado `.csa`/`.csi` y guardarlo en **Archivos**, la app ejecuta automáticamente la limpieza en segundo plano (elimina el artefacto temporal de la nube y borra las ejecuciones anteriores del workflow) antes de mostrar el resultado final listo para descargar al dispositivo.
  4. Al instalar la app compilada en Android, el paquete queda registrado bajo el nuevo identificador `com.cleostudio.kzmpxq`.
- **Visual Identity & Theme**: Conserva íntegramente el diseño Material 3 actual en modo claro y oscuro de CLEO Studio, manteniendo sin cambios los indicadores de progreso, botones accesibles y estados visuales de la pestaña GitHub.
- **Interactive Feedback & Motion**: Durante la limpieza final, la barra de progreso avanza hacia el 98% indicando brevemente la limpieza de compilaciones anteriores, y la app nunca falla si una petición opcional de limpieza encuentra un artefacto o ejecución ya expirada.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Archivo fijo sobrescribible y despacho directo del workflow**:
  - *Chosen Approach*: Guardar el script siempre en una única ruta fija dentro del repositorio, actualizarlo mediante su SHA existente para no multiplicar archivos, y lanzar el workflow mediante evento `workflow_dispatch` pasando el nombre de salida deseado (`.csa` o `.csi`) y un identificador de ejecución.
  - *Why*: Evita crear docenas de carpetas por compilación, impide que actualizar el propio workflow dispare compilaciones vacías por error y permite recompilar exactamente el mismo código varias veces sin depender de cambios en git.
  - *Alternatives Considered*: Crear carpetas con fecha o usar solo `on: push`; se descartó porque llena el árbol de archivos del repositorio y omite ejecuciones si el usuario recompila sin modificar texto.

- **Decision 2 — Control de concurrencia + borrado automático de artefactos y ejecuciones pasadas**:
  - *Chosen Approach*: Configurar `concurrency` con cancelación en curso en la definición del workflow, fijar retención mínima (`1` día) como respaldo y ejecutar llamadas REST `DELETE` desde Android tanto sobre el artefacto recién descargado como sobre las ejecuciones previas del workflow, dejando únicamente la última ejecución completada.
  - *Why*: Garantiza que no se acumulen múltiples compilaciones simultáneas si el usuario cancela y reintenta, libera al instante la cuota de almacenamiento de GitHub Artifacts y mantiene limpia la pestaña Actions de GitHub.
  - *Alternatives Considered*: Depender únicamente de la expiración automática a 3 días; se descartó porque el historial de Actions y los artefactos seguirían acumulándose durante días.

- **Decision 3 — Cambio de `applicationId` preservando `namespace`**:
  - *Chosen Approach*: Actualizar exclusivamente el `applicationId` público a `com.cleostudio.kzmpxq` dejando el `namespace` interno sin cambios.
  - *Why*: Cumple con el identificador solicitado para el APK/AAB sin romper referencias internas de recursos ni requerir refactorización de paquetes fuente.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                     CLEO Studio Android (com.cleostudio.kzmpxq)         │
│                                                                         │
│  [Pestaña GitHub UI] ──▶ [Puente Nativo] ──▶ [Compilador Remoto GitHub] │
└─────────────────────────────────────────────────────────┬───────────────┘
                                                          │
          ┌───────────────────────────────────────────────┘
          ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Ciclo Limpio en GitHub REST + Actions                │
│                                                                         │
│  1. Verificar repo privado + actualizar workflow (v2 con concurrency)   │
│  2. Sobrescribir único archivo fijo (consulta SHA actual -> PUT)        │
│  3. Limpiar carpetas heredadas previas si existieran                    │
│  4. Disparar workflow_dispatch (nombre salida + tag único)              │
│  5. Monitorear estado y descargar artefacto .csa / .csi                 │
│  6. Limpieza automática:                                                │
│     ├─ DELETE artefacto recién descargado                               │
│     └─ DELETE ejecuciones anteriores (deja solo la actual)              │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - Se actualiza la versión del workflow remoto para incluir disparador `workflow_dispatch` con parámetros (`output_name`, `build_tag`) y grupo de concurrencia `cleo-studio-compile` con `cancel-in-progress: true`.
  - El repositorio remoto mantiene un único archivo fuente activo en la carpeta de código fuente en lugar de rutas únicas por marca de tiempo.
  - La configuración de compilación Android refleja `com.cleostudio.kzmpxq` como identificador único de aplicación.

- **Interactive Component & State Mapping**:
  - **Botón Compilar en GitHub**: Valida el token guardado, sobrescribe el archivo fuente único, lanza el despacho del workflow, correlaciona la ejecución creada mediante su marca temporal/ID, actualiza la tarjeta de progreso en vivo, descarga el binario resultante, ejecuta la limpieza silenciosa de artefacto y runs previos, y guarda el resultado final en **Archivos**.
  - **Botón Cancelar**: Interrumpe la corrutina de sondeo en Android; si el usuario vuelve a compilar inmediatamente, la regla de concurrencia en GitHub cancela automáticamente cualquier ejecución anterior en cola o en curso.
