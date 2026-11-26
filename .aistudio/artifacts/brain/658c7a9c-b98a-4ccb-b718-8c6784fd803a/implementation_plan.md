# Actualización de Flujo del Editor y Compilador Definitivo CLEO Studio

Este plan simplifica la interfaz del Editor eliminando controles manuales redundantes, convierte el botón **Compilar mod** en la acción única de compilación y guardado automático sin errores, e incorpora compatibilidad completa de estilo Sanny Builder para compilar mods reales de GTA San Andreas Android.

## Decisiones Confirmadas

> [!IMPORTANT]
> Estas preferencias fueron confirmadas y guiarán la implementación completa:

- **Detección automática de formato (`.csa` / `.csi`)**: Se eliminan todos los selectores manuales de formato. El compilador detecta `{$CLEO .csa}` o `{$CLEO .csi}` directamente desde el código (aceptando también `{$CLEO .cs}` y `{$CLEO}`) y usa `.csa` por defecto cuando no hay directiva explícita.
- **Botón único "Compilar mod" = compilar + guardar solo si no hay errores**: Se quita el botón **Guardar** del Editor. Al pulsar **Compilar mod**, si la compilación termina con `0 errores`, el proyecto se guarda automáticamente en la biblioteca; si hay errores, se muestran en consola junto al botón **Arreglar con IA** sin sobrescribir archivos guardados.
- **Editor limpio sin lista inferior de archivos**: Se quita por completo la sección **Archivos guardados** de la vista Editor; toda la gestión de archivos guardados e importados permanece exclusivamente en la pestaña **Archivos**.
- **Compatibilidad Sanny Builder ampliada**: Soporte completo de comentarios multilínea (`/* ... */` y `{ ... }`), nombres de opcodes y palabras clave flexibles, orden de parámetros con y sin `=`, condiciones compuestas en una línea, variables tipadas separadas por comas y catálogo ampliado de opcodes CLEO 4 / Android.

---

## 1. Resumen y Flujo General

El usuario entra al **Editor** viendo la pantalla de bienvenida para crear un archivo, abrir un binario real `.csa`/`.csi` o elegir una plantilla. Al crear o abrir un script, ya no tiene que elegir manualmente si es `.csa` o `.csi`: basta escribir el nombre y trabajar con el código. El área de trabajo muestra solo las pestañas abiertas, el editor con resaltado de sintaxis, los chips rápidos, el botón único **Compilar mod** y la consola del compilador (con **Arreglar con IA** cuando existan errores).

---

## 2. Experiencia de Usuario e Interfaz del Editor

```
┌──────────────────────────────────────────────┐
│  Pestaña Editor (sin archivos abiertos)      │
│  ┌────────────────────────────────────────┐  │
│  │  Pantalla inicial:                     │  │
│  │  [ + Crear nuevo archivo ]             │  │
│  │  [ Abrir .csa/.csi ]   [ Plantillas ]  │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
                      │ Crear / Abrir
                      ▼
┌──────────────────────────────────────────────┐
│  [Editor CLEO] | [Ver .csa/.csi]             │
│  [ mi_mod.csa × ] [ + ]   (etiqueta .CSA)    │
│  ┌────────────────────────────────────────┐  │
│  │ {$CLEO .csa}                           │  │
│  │ ... código Sanny Builder / XXXX: ...   │  │
│  └────────────────────────────────────────┘  │
│  [         ▶ Compilar mod (auto-guarda)    ]  │
│  ┌────────────────────────────────────────┐  │
│  │ Consola del compilador                 │  │
│  │ • 0 errores -> Guardado y exportable   │  │
│  │ • Con errores -> [ ✨ Arreglar con IA ]│  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

- **Modal "Nuevo script CLEO"**: Conserva únicamente **Nombre del archivo** y **Descripción**, eliminando los botones `.CSA` / `.CSI`. La plantilla inicial generada arranca con `{$CLEO .csa}`, que el usuario puede cambiar en cualquier momento en el propio código a `{$CLEO .csi}` para que el compilador actualice la extensión automáticamente al compilar.
- **Barra de pestañas abiertas**: Muestra el nombre detectado de cada archivo (actualizando `.csa` o `.csi` al vuelo tras compilar) y una insignia informativa no interactiva del formato detectado (o sin selector manual).
- **Sin sección inferior de archivos en Editor**: Se elimina el bloque **Archivos guardados** del Editor; los archivos guardados, importados o desensamblados se consultan únicamente desde la pestaña **Archivos**.
- **Acción única de compilación y guardado**: Botón único **Compilar mod** a ancho completo. Cuando logra `0 errores`, compila el binario SCM real, actualiza la extensión/formato detectado, guarda el proyecto en disco/base local y habilita la descarga e inspección de bytes.

---

## 3. Decisiones Técnicas y Motor Definitivo Sanny Builder

```
Código fuente CLEO / Sanny Builder
  │
  ├──► Limpieza multilínea (//, ;, /* ... */, { ... } conservando {$...})
  │
  ├──► Detección automática de directiva ({$CLEO .csa}, {$CLEO .csi}, {$CLEO .cs}, {$CLEO})
  │
  ├──► Preprocesador estructurado:
  │      • const / var (incluye listas 0@, 1@, 2@ : Float) / hex..end
  │      • if/and/or (multilínea e inline) / else / end
  │      • while / repeat..until / for..to/downto/step / switch..case..default
  │      • function..end / ret / llamadas adelantadas 0AB1..0AB2
  │
  └──► Emisor binario SCM (Little Endian):
         • Nombres flexibles y palabras descriptivas en opcodes XXXX:
         • Orden natural de operandos (con "=" y sin "=")
         • Arreglos SCM (0x07/0x08), cadenas s$/v$/@s/@v, modelos #NOMBRE/#ID
         • Opcodes CLEO 4 (archivos, INI, memoria), conversiones int/float y Android
```

1. **Comentarios multilínea reales**: Seguimiento de estado para bloques `/* ... */` y `{ ... }` de varias líneas sin romper cadenas entre comillas ni directivas `{$CLEO ...}`, `{$NOSOURCE}`, `{$VERSION}`, `{$USE}`, `{$INCLUDE}`.
2. **Detección automática de extensión**:
   - `{$CLEO .csi}` -> compila y guarda como `.csi`.
   - `{$CLEO .csa}`, `{$CLEO .cs}` o `{$CLEO}` o sin directiva -> compila y guarda como `.csa` por defecto.
3. **Resolución flexible de opcodes y parámetros**:
   - Cuando una línea usa formato explícito `XXXX: ...`, se aceptan tanto los mnemónicos canónicos como alias de Sanny Builder (por ejemplo `char`/`actor`, `car`/`vehicle`, `is_player_playing`, `request_model`, `give_weapon_to_char`, palabras de enlace), validando que el número y los tipos de operandos coincidan exactamente con la firma del opcode.
   - Si una instrucción tiene formato `XXXX: <nombre> arg1 arg2 ...` sin `=`, se ordenan los operandos siguiendo el orden SCM nativo para todos los opcodes (incluidos los integrados, no solo los de la biblioteca externa), soportando tanto sintaxis de asignación (`03C0: $CAR = actor $PLAYER_ACTOR car`) como sintaxis clásica GTA3script/Sanny (`03C0: store_car_char_is_in_no_save $PLAYER_ACTOR $CAR`).
4. **Cobertura ampliada de sintaxis y opcodes**:
   - Declaraciones múltiples en bloques `var` (`0@, 1@, 2@ : Float` o `$X, $Y : Int`).
   - Condiciones compuestas en una línea (`if cond1 and cond2 then`, `if cond1 or cond2 then`).
   - Opcodes adicionales de uso habitual en mods Android y PC: conversiones `int`/`float` (`008C..0093`), bitwise/módulo (`0B10..0B16`), operaciones de archivos e INI CLEO 4 (`0A9A..0AA1`, `0AF0..0AF5`), cadenas (`05AA`, `06D1`, `0AD4`) y controles táctiles CLEO Android (`0E00..0E09`), manteniendo total compatibilidad con el catálogo sincronizado desde GitHub (`sannybuilder/library`).
