# GitHub Actions Sanny Builder & Búsqueda Online de Definiciones CLEO

Esta actualización añade un botón **Intentar de nuevo** junto a **Arreglar con IA** para buscar en internet definiciones y opcodes faltantes y reintentar la compilación al instante, y reemplaza la pestaña **Plantillas** por una sección **GitHub** capaz de compilar cualquier script con **Sanny Builder oficial en GitHub Actions** y entregar el `.csa`/`.csi` descargable directamente dentro de la app.

---

## Decisiones Confirmadas y Alcance

> [!IMPORTANT] Todas las decisiones clave de producto y flujo ya fueron confirmadas y quedan fijadas en este plan:
> - **Conexión con GitHub**: Creación y configuración automática del repositorio y workflow de Sanny Builder usando el token personal (API Key) del usuario.
> - **Entrada y salida en GitHub**: Cuadro para pegar código o importarlo con un toque desde el Editor, guardando el `.csa`/`.csi` resultante en **Archivos** y listo para descarga directa al dispositivo.
> - **Botón Intentar de nuevo**: Búsqueda y actualización online del catálogo oficial de Sanny Builder y definiciones CLEO Mobile para reintentar automáticamente la compilación fallida.

---

## 1. Visión General y Valor

- **Qué hace**: Combina dos motores complementarios sin salir de CLEO Studio:
  1. **Recuperación online ante errores (`Intentar de nuevo`)**: cuando el compilador local detecta un error (por ejemplo, opcode, clase o enumeración desconocida o sintaxis faltante), descarga y fusiona definiciones actualizadas desde fuentes oficiales de Sanny Builder y CLEO Mobile en internet, expande el catálogo activo y vuelve a compilar el script en segundos.
  2. **Compilación oficial remota (`GitHub`)**: sustituye la antigua pestaña **Plantillas** por un compilador remoto en la nube respaldado por la cuenta de GitHub del usuario y **Sanny Builder CLI (`sanny.exe`)** corriendo sobre GitHub Actions, devolviendo el `.csa`/`.csi` binario listo para descargar dentro de la pantalla.
- **Para quién**: Modders de GTA San Andreas Android que escriben o pegan scripts CLEO avanzados y quieren máxima compatibilidad tanto offline como con Sanny Builder oficial en la nube desde el teléfono.
- **Valor principal**: Elimina la necesidad de usar PC o abrir el navegador web de GitHub; todo ocurre dentro de una única interfaz móvil con progreso visible en vivo.

---

## 2. Experiencia de Usuario y Diseño Visual

### Flujos Principales

1. **Error de compilación → `Intentar de nuevo` junto a `Arreglar con IA`**
   - Al compilar con errores en el Editor, la consola sigue mostrando los errores clicables y ahora presenta dos botones lado a lado en la barra de acciones:
     - **Arreglar con IA** (acción con Gemini existente).
     - **Intentar de nuevo** (nuevo botón con icono de nube/reintento).
   - Al pulsar **Intentar de nuevo**:
     - El botón muestra estado activo (`Buscando en internet...`).
     - La app consulta definiciones actualizadas en internet (catálogo `sa_mobile` y `sa`, `opcodes.txt` / `enums.json` / extensiones CLEO Android) y también verifica variantes de opcodes e INI detectadas en las líneas con error.
     - Si obtiene definiciones nuevas, actualiza el catálogo en memoria y caché local, y ejecuta automáticamente una recompilación mostrando si los errores bajaron a 0 (con auto-guardado en Archivos) o qué línea persiste.

2. **Pestaña `GitHub` (Reemplazo de `Plantillas`)**
   - La barra inferior pasa de `Editor · Archivos · Plantillas` a **`Editor · Archivos · GitHub`** (y el acceso rápido de la pantalla inicial del Editor también apunta a `Compilar en GitHub`).
   - **Tarjeta 1 · Conexión y API Key de GitHub**:
     - Campo seguro para pegar el **Token de GitHub (Personal Access Token)** con botón de ojo para mostrar/ocultar, estado conectado (`@usuario · repo listo`) y guardado cifrado en Android Keystore.
     - Al conectar o iniciar la primera compilación, verifica automáticamente la cuenta y crea/configura el repositorio dedicado (`cleo-studio-sanny-builder`) con el workflow de Actions listo.
   - **Tarjeta 2 · Código CLEO para Sanny Builder**:
     - Selector rápido de nombre de salida y detección automática `.csa`/`.csi`.
     - Botón **"Traer código del Editor"** para copiar el script actual con un toque, más editor amplio para pegar cualquier código CLEO libremente.
     - Botón principal **"Compilar en GitHub Actions"**.
   - **Tarjeta 3 · Progreso en vivo + Descarga directa**:
     - Tarjeta visible en la pantalla mientras está compilando con barra de estado en tiempo real paso a paso:
       `Subiendo script` → `Iniciando runner Windows` → `Compilando con Sanny Builder` → `Descargando .csa/.csi`.
     - Al terminar con éxito, aparece la tarjeta de resultado en la misma pantalla con peso en bytes, resumen de ejecución y botones: **"Descargar al dispositivo"**, **"Abrir en Editor"** y **"Inspeccionar bytes"**, además de quedar guardado automáticamente en la pestaña **Archivos**.
     - Si Sanny Builder remoto reporta error de sintaxis, extrae el log de compilación (`compile.log`) y lo muestra en rojo dentro de la app.

### Identidad Visual y Retroalimentación

- **Consistencia M3 / CLEO Studio**: Mantiene la estética limpia verde/esmeralda y superficies elevadas en modo claro y oscuro (`--bg-app`, `--surface`, `--accent`, tipografía monoespaciada para código/logs), respetando áreas seguras de cámara y barra de navegación del sistema.
- **Estados interactivos claros**: Botones táctiles accesibles (≥ 48dp), pills de estado animadas durante compilación remota, spinners claros en `Intentar de nuevo` y toasts informativos en español sin bloquear la interfaz.

---

## 3. Decisiones Clave y Compromisos

- **Decision 1 — Provisión automática del repositorio en la cuenta del usuario**
  - *Enfoque elegido*: Con el token de GitHub ingresado por el usuario, la app detecta su usuario (`GET /user`), crea un repositorio privado dedicado si no existe (`POST /user/repos`) y escribe/actualiza el archivo `.github/workflows/compile-cleo.yml` automáticamente.
  - *Por qué*: El usuario no necesita saber YAML ni configurar GitHub manualmente en un navegador.
  - *Alternativas descartadas*: Pedir que el usuario cree manualmente un repo y copie workflows desde otra app habría roto la experiencia móvil directa.

- **Decision 2 — Ejecución de Sanny Builder CLI en runner `windows-latest` con extracción de artefacto**
  - *Enfoque elegido*: El workflow descarga el paquete portable más reciente de `sannybuilder/dev` desde GitHub Releases, compila con `sanny.exe --no-splash --game sa_mobile --compile` y sube el binario resultante (y `compile.log` si falla) como artefacto de Actions; Android descarga el `.zip` del artefacto mediante la API y extrae los bytes `.csa`/`.csi` en memoria.
  - *Por qué*: Garantiza compatibilidad al 100% con el compilador oficial de escritorio de Sanny Builder sin necesitar Wine ni salir de GitHub Actions.
  - *Alternativas descartadas*: Compilación externa en servidores de terceros añade dependencias frágiles y riesgos de privacidad sobre el código o token del usuario.

- **Decision 3 — Búsqueda online híbrida en `Intentar de nuevo`**
  - *Enfoque elegido*: Al pulsar `Intentar de nuevo`, la app descarga simultáneamente los catálogos más recientes de `sannybuilder/library` (`sa_mobile` y `sa`) y además las tablas INI de opcodes (`opcodes.txt` / `classes.db` / `enums.txt`) para indexar alias extra de mnemónicos y parámetros antes de reintentar el compilador local.
  - *Por qué*: Muchos códigos fallan no por un opcode inexistente sino por un nombre alternativo clásico de `opcodes.txt` o un enum reciente; combinar JSON + INI maximiza la tasa de recuperación automática.

---

## 4. Arquitectura Técnica y Estrategia de Datos

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CAPA WEBVIEW (HTML/JS)                          │
│  ┌───────────────────────────┐      ┌────────────────────────────────┐  │
│  │ Editor & Consola Errores  │      │ Pestaña GitHub (ex Plantillas) │  │
│  │ [Arreglar IA][Intentar x2]│      │ Token PAT · Pegar/Traer Código │  │
│  └────────────┬──────────────┘      │ Progreso Vivo · Descarga .csa  │  │
│               │                     └───────────────┬────────────────┘  │
└───────────────┼─────────────────────────────────────┼───────────────────┘
                │ AndroidBridge (JS <-> Kotlin)       │
┌───────────────▼─────────────────────────────────────▼───────────────────┐
│                         SERVICIOS NATIVOS ANDROID                       │
│  ┌─────────────────────────┐  ┌──────────────────────────────────────┐  │
│  │ ApiKeyVault (Keystore)  │  │ GitHubActionsCompiler (HTTP REST)    │  │
│  │ · Gemini API Key        │  │ · Auto-crear repo + workflow YAML    │  │
│  │ · GitHub PAT + Meta     │  │ · Push fuente → Poll Actions Run     │  │
│  └─────────────────────────┘  │ · Descargar & descomprimir ZIP .csa  │  │
│                               └───────────────────┬──────────────────┘  │
│  ┌─────────────────────────┐                      │                     │
│  │ SannyLibraryManager     │                      │                     │
│  │ · Sync library + INI    │                      ▼                     │
│  │ · Caché local JSON      │         ┌────────────────────────┐         │
│  └─────────────────────────┘         │ CleoRepository (Room)  │         │
│                                      │ Proyectos + .csa/.csi  │         │
│                                      └────────────────────────┘         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Modelo de Datos y Estado

- **Credenciales cifradas (`ApiKeyVault`)**: Se amplía el almacén AES-256-GCM para guardar de forma independiente el token de Gemini y el token personal de GitHub (`githubToken`), además de preferencias seguras para recordar el propietario y nombre del repositorio configurado.
- **Estado de Compilación Remota**: Objeto reactivo en la interfaz y corrutina cancelable en Kotlin que emite eventos de progreso por etapa (`preparing_repo`, `uploading_source`, `queued`, `compiling`, `downloading`, `completed`, `failed`), garantizando que la pantalla siempre refleje en tiempo real si GitHub está en cola o compilando.
- **Catálogo Extendido Online**: `SannyLibraryManager` combina las definiciones JSON (`sa_mobile.json`, `sa.json`, `enums.json`) con las definiciones INI online (`opcodes.txt`, `enums.txt`, `classes.db`) para extraer mnemónicos alternativos, tipos `shortstr`/`str`, alias de clases y enumeraciones auto-incrementales, enviándolos al motor JS para recompilar automáticamente al terminar la descarga.
- **Persistencia de Binarios Remotos**: Cada `.csa`/`.csi` descargado del artefacto de GitHub Actions se codifica en Base64 para guardarse como proyecto compilado en Room (`Archivos`) y se entrega al flujo estándar SAF de descarga al almacenamiento del dispositivo.
