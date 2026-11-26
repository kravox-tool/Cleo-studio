# CLEO Studio: Flujo Inicial del Editor y Funciones SCM Definitivas

Este plan reorganiza la pestaña **Editor** para exigir primero la creación o apertura de un archivo antes de mostrar el área de código, permite cerrar todas las pestañas abiertas y añade compilación completa de funciones SCM (`function ... end` y `ret`) al motor CLEO.

---

## Decisiones Confirmadas y Alcance

> [!IMPORTANT]
> Se aplican exactamente las preferencias confirmadas durante la aclaración previa, manteniendo intactas las funciones ya implementadas (compilador/desensamblador binario real, sincronización con GitHub Sanny Builder Library y corrección con IA).

- **Estado Inicial del Editor**: Al abrir la pestaña **Editor** sin archivos abiertos, se mostrará una tarjeta de bienvenida con tres acciones directas: crear un script nuevo, abrir un archivo `.csa`/`.csi` del dispositivo o elegir una plantilla.
- **Cierre de Pestañas**: Se habilitará el botón `×` incluso cuando solo quede una pestaña abierta; al cerrarla, la vista regresará automáticamente a la tarjeta inicial de creación/apertura.
- **Compilador Sanny Builder Definitivo**: Se integrará soporte completo para funciones locales SCM (`function ... end`, parámetros con alias o tipo, `ret` automático y llamadas directas `MiFuncion(...)` compiladas a `0AB1` / `0AB2`).

---

## 1. Visión General y Flujo Principal

- **Qué resuelve**: Evita que el usuario caiga en un editor vacío genérico sin nombre ni formato definido al pulsar **Editor**; ahora cada sesión de edición nace explícitamente de un archivo `.csa` o `.csi` creado, abierto o cargado desde plantilla.
- **Compatibilidad CLEO / Sanny Builder**: Al sumar bloques `function ... end` con reubicación automática fuera del flujo principal y llamadas tipo función, cualquier script moderno de Sanny Builder orientado a Android CLEO (opcodes hex, sintaxis sin hex, `Clase.Método()`, estructuras de control, arreglos, cadenas, enums de GitHub y funciones SCM) compilará de extremo a extremo.

---

## 2. Experiencia de Usuario y Diseño Visual

### Flujos de Usuario en la Pestaña Editor

1. **Sin archivos abiertos (`openTabs.length === 0`)**:
   - El selector superior (`Editor CLEO | Ver .csa/.csi`), la barra de pestañas, el cuadro de código y la consola quedan ocultos para mantener la vista limpia.
   - En su lugar aparece una tarjeta centrada con icono de script, título **"Crea o abre un script CLEO"** y botones táctiles de mínimo `48dp`:
     - **+ Crear nuevo archivo** (abre el modal de creación con nombre y selector `.CSA` / `.CSI`).
     - **Abrir .csa / .csi** (lanza el selector nativo del sistema y desensambla el binario).
     - **Explorar Plantillas** (cambia a la pestaña de plantillas listas).
   - Debajo se mantiene la lista de **Archivos guardados** (si el usuario ya tiene proyectos guardados) para abrir cualquiera con un toque.

2. **Con uno o más archivos abiertos**:
   - Al crear un archivo nuevo, abrir uno existente o usar una plantilla, se abre su pestaña en la barra superior (`+` rápido al lado de las pestañas para crear otro) y se despliega el editor completo con resaltado, opcodes rápidos y consola.
   - Todas las pestañas muestran su botón `×` de cierre; al cerrar la última, la pantalla vuelve al estado inicial limpio sin perder los archivos ya guardados en la base de datos.

### Identidad Visual y Tema

- **Paleta y tokens CSS existentes**: Conserva fielmente los colores claros (`--bg-app: #f4f6f1`, `--bg-surface: #ffffff`, `--bg-card: #edf0ea`, `--accent: #085a29`) y oscuros (`--bg-app: #0d130f`, `--bg-surface: #141c17`, `--accent: #16803c`), con alternancia instantánea desde el botón Sol / Luna.
- **Tipografía y jerarquía**: Mantiene tipografía sans-serif nativa de sistema para controles y monoespaciada de alta legibilidad para nombres `.csa`/`.csi`, etiquetas de formato y código CLEO, asegurando contraste alto y objetivos táctiles cómodos.

---

## 3. Decisiones Clave de Producto

- **Reubicación automática de bloques `function ... end` (Hoisting SCM)**
  - *Enfoque elegido*: Al compilar, el preprocesador extrae todos los bloques `function Nombre(...) ... end` al final del flujo principal del script, garantizando que el hilo principal nunca ejecute accidentalmente el cuerpo de una función al avanzar línea por línea.
  - *Alternativa descartada*: Dejar las funciones en el mismo orden lineal exigiendo al usuario escribir saltos manuales sobre ellas, lo cual rompería scripts estándar de Sanny Builder.

- **Borrador limpio frente a archivo creado**
  - *Enfoque elegido*: Iniciar con `openTabs` vacío cuando el usuario no ha creado ni abierto ningún archivo (o cuando cierra todas sus pestañas), mostrando la tarjeta de creación en **Editor**.
  - *Por qué*: Respeta la expectativa del usuario de nombrar y elegir `.csa` o `.csi` antes de editar, manteniendo la pestaña **Archivos** y **Plantillas** sincronizadas al instante.

---

## 4. Arquitectura Técnica y Estrategia de Datos

```
┌──────────────────────────────────────────────────────────────────────┐
│                  WebView UI (HTML5 / CSS3 / JS 120 FPS)              │
│                                                                      │
│   openTabs.length === 0 ──▶ [ Tarjeta Inicial: Crear / Abrir / Tpl ] │
│   openTabs.length > 0   ──▶ [ Pestañas + Editor + Inspector + Consola]│
│                                      │                               │
│                                      ▼                               │
│                 Motor CLEO / Sanny Builder (JS compilado)            │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │ 1. Preprocesador: const, var, hex, if/while/for/switch       │   │
│   │ 2. Funciones SCM: function Nombre(p1, p2: Float) ... ret ... │   │
│   │    └─ Llamada: res = Nombre(a, b) ──▶ 0AB1: cleo_call @Nombre│   │
│   │    └─ Retorno: ret x / cleo_return / end ──▶ 0AB2: cleo_ret  │   │
│   │ 3. Catálogo: Integrado + GitHub Sanny Builder Library (2500+)│   │
│   │ 4. Ensamblador / Desensamblador binario (.csa / .csi SCM)    │   │
│   └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ @JavascriptInterface
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│              Capa Nativa Android (Kotlin + Dispatchers.IO)           │
│   • Persistencia local Room (proyectos y preferencia de tema)        │
│   • Catálogo offline sbl_catalog.json sincronizado desde GitHub      │
│   • Selector de archivos del sistema (SAF) y bóveda Keystore IA      │
└──────────────────────────────────────────────────────────────────────┘
```

### Detalle del Mapeo de Estado y Compilación

- **Estado de pestañas en el Editor**:
  - Se elimina la creación automática de una pestaña fantasma `nuevo_mod.csa` al arrancar sin proyectos o al cerrar pestañas.
  - Cada archivo abierto desde **Archivos**, **Plantillas** o el modal **+ Nuevo** agrega su pestaña real en `openTabs` y conmuta la vista al área de edición; cerrar la última pestaña restablece `activeTabId = null` y muestra la tarjeta inicial.
  - Se añade un botón compacto `+` al extremo de la tira de pestañas cuando el editor está activo para crear archivos adicionales sin salir del Editor.

- **Compilación real de `function ... end`**:
  - Sintaxis soportada: `function Nombre(a, b: Float)` o `function Nombre` sin paréntesis.
  - Los parámetros declarados entre paréntesis sustituyen sus nombres dentro del cuerpo por variables locales consecutivas (`0@`, `1@`, `2@`...) respetando el tipo `Float` si se indica.
  - La instrucción `ret` (con 0 o más argumentos) se traduce a `0AB2: cleo_return <N> [args...]`; si una función termina en `end` sin `ret`/`cleo_return` explícito, se emite `0AB2: cleo_return 0` automáticamente.
  - Las invocaciones `Nombre(x, y)` o `$OUT = Nombre(x, y)` o `a, b = Nombre(x, y)` se resuelven a `0AB1: cleo_call @Nombre <numInputs> x y [outs...]`.
  - Se actualiza también el resaltado de sintaxis del editor para destacar `function` y `ret` junto al resto de palabras clave Sanny Builder.
