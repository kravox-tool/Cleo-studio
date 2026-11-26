# CLEO Studio — Expansión del Compilador y Desensamblador Real

Esta actualización amplía el motor SCM/CLEO en TypeScript para hacerlo compatible con scripts reales complejos de GTA San Andreas y CLEO Android escritos tanto en formato hexadecimal (`XXXX:`), como en sintaxis Sanny Builder de alto nivel, bloques de control estructurados y binarios `.csa`/`.csi` compilados externamente.

---

## Decisiones y Alcance Confirmado

> [!IMPORTANT] Ampliación solicitada directamente para compatibilidad amplia con scripts CLEO reales.

- **Compilación real multi-sintaxis**: Un mismo archivo podrá combinar libremente opcodes hexadecimales (`00A5:`), mnemónicos Sanny Builder (`create_car`), notación orientada a objetos (`Car.Create`, `Actor.PutAt`, `Model.Load`) y bloques estructurados (`if/else/end`, `while/end`, `repeat/until`, `for/end`).
- **Compatibilidad con binarios externos**: El desensamblador incorporará decodificación heurística de operandos SCM para opcodes fuera del catálogo principal, evitando que archivos `.csa`/`.csi` reales descargados de internet fallen al inspeccionarse.

---

## 1. Visión General y Valor

- **Qué agrega**: Convierte a CLEO Studio en un compilador completo capaz de procesar mods reales de la comunidad de GTA San Andreas Android sin exigir reescritura manual de bucles, constantes ni etiquetas simples.
- **Beneficio clave**: Mejora drásticamente la tasa de éxito al compilar scripts copiados de foros/tutoriales y al abrir archivos binarios `.csa`/`.csi` existentes desde el almacenamiento del dispositivo.

---

## 2. Flujo de Compilación y Experiencia en el Editor

- **Editor y Resaltado de Sintaxis**:
  - Se colorean automáticamente los nuevos bloques y palabras clave (`if`, `then`, `else`, `end`, `while`, `repeat`, `until`, `for`, `to`, `step`, `break`, `continue`, `const`, `var`, `hex`, y métodos con punto como `Actor.`, `Car.`, `Player.`, `Model.`).
  - La barra rápida de opcodes y la consola de errores mantienen su diseño actual; si un bloque `while` o `if` queda sin `end` o tiene un `break` fuera de bucle, la consola reporta la línea exacta para corregirlo manualmente o con **Arreglar con IA**.
- **Desensamblador e Inspector Binario (`Ver .csa/.csi`)**:
  - Muestra todas las instrucciones decodificadas y bytes hexadecimales incluso cuando el mod binario contiene opcodes avanzados de CLEO 4 / CLEO Android.

---

## 3. Decisiones Técnicas y Trade-Offs

- **Compilador de Dos Pasadas con Desazucarado de Bloques**:
  - *Enfoque elegido*: Pre-procesar bloques estructurados (`if/else/end`, `while/end`, `repeat/until`, `for/end`, `const`, `var`, `hex`) en un flujo intermedio de etiquetas y saltos SCM reales (`00D6`, `004D`, `0002`, `0006`, `000A`) antes del cálculo de offsets en bytes.
  - *Por qué*: Garantiza que las direcciones negativas de salto (`-offset`) sean 100% exactas byte a byte en cualquier nivel de anidamiento sin depender de parches posteriores.
- **Catálogo Extendido + Parser por Tablas + Respaldo Tipado**:
  - *Enfoque elegido*: Ampliar el diccionario a más de 200 opcodes de GTA SA y CLEO Android (vehículos, actores, armas, cámara, clima, texto GXT, memoria, touch/widget CLEO Android) más soporte para notación de punto (`Class.Method(...)`).
  - *Por qué*: Cubre el repertorio práctico de los mods reales manteniendo el tamaño del motor ligero y un tiempo de compilación menor a 15 ms en móvil.
- **Decodificación Heurística en el Desensamblador**:
  - *Enfoque elegido*: Cuando el desensamblador encuentre un opcode hexadecimal no registrado en el diccionario, leerá secuencialmente los tags de tipo SCM (`0x01`..`0x0F`) hasta detectar el siguiente límite válido de instrucción en lugar de abortar.
  - *Por qué*: Permite inspeccionar y modificar scripts `.csa`/`.csi` binarios de terceros sin bloqueos.

---

## 4. Arquitectura del Motor Ampliado

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Código Fuente CLEO (.txt / Editor)                                      │
│  (Directivas {$CLEO}, const/var/hex, XXXX:, Sanny Builder, Class.Method)│
└───────────────────────────────┬─────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Fase 1: Preprocesador Léxico & Expansión de Bloques                     │
│  ├─ Resolución de const / var (tipos Int/Float/String)                  │
│  ├─ Pila de control: if/then/else/end, while/end, repeat/until, for/end │
│  ├─ Bloques hex..end → emisión directa de bytes crudos                  │
│  └─ Normalización Class.Method(...) y conteo automático de `if and/or`  │
└───────────────────────────────┬─────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Fase 2: Compilador SCM de Dos Pasadas                                   │
│  ├─ Catálogo 200+ opcodes GTA SA + CLEO Android + Modelos/Armas/Peds    │
│  ├─ Pasada 1: validación estricta de tipos y cálculo de offsets         │
│  └─ Pasada 2: bytes LE 16-bit + tags SCM (0x01..0x0E) + saltos (-off)   │
└───────────────────────────────┬─────────────────────────────────────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Binario Real (.csa / .csi)  ◄──►  Desensamblador SCM + Modo Heurístico  │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Compatibilidad de Integración**: Todo el motor sigue ejecutándose en memoria dentro del `WebView` mediante `cleo_engine.js` generado desde el código TypeScript validado con pruebas unitarias automáticas en Node, manteniendo intactos el puente `AndroidBridge`, Room, SAF y **Arreglar con IA**.
