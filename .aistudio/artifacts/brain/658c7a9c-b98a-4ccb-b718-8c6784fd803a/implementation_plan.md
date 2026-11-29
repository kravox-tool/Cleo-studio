# Configuración Unificada, Mensajes Sin Internet y Detección .TXT en GitHub

Este plan reorganiza los controles superiores en una ventana unificada de **Configuración** (tema, claves API y recreación limpia del repositorio de GitHub), corrige el icono visual de ojo abierto/cerrado en todos los campos de clave, añade avisos claros cuando falta conexión a internet en las acciones de GitHub y hace que el indicador de formato de la pestaña GitHub comience en `.TXT` hasta detectar la directiva CLEO correspondiente.

## User Review & Critical Decisions

> [!IMPORTANT] Todas las preferencias de interacción quedaron confirmadas durante la fase de aclaración y se aplicarán automáticamente al aprobar este plan.

- **Confirmed Decision 1 (Gestión de API Keys en Configuración)**: Dentro del panel de Configuración se mostrará el estado actual de cada clave (Google AI Studio y GitHub) junto a un botón **Configurar** que abre su ventana dedicada para editarla o borrarla.
- **Confirmed Decision 2 (Confirmación para recrear repositorio)**: El botón **Eliminar y crear repo nuevo** dentro de Configuración pedirá confirmación explícita antes de borrar el repositorio remoto y volverlo a crear limpio con el mismo nombre y el workflow de Sanny Builder.
- **Confirmed Decision 3 (Detección de formato en pestaña GitHub)**: La etiqueta de formato iniciará en `.TXT` cuando el campo esté vacío o sin directiva, y cambiará automáticamente a `.CSA` o `.CSI` únicamente al detectar `{$CLEO .csa}`, `{$CLEO .csi}` (o `.cs`) en el código.

---

## 1. Overview & Core Concept

- **What It Does**: Simplifica la barra superior dejando un único botón de tuerca para acceder a la configuración global, añade una herramienta de recuperación automática del repositorio de GitHub en caso de daño, corrige la retroalimentación visual del botón de visibilidad de contraseñas, detecta la ausencia de conexión antes y durante peticiones a GitHub con mensajes específicos, y alinea la detección de formato de la pestaña GitHub con la lógica del Editor.
- **Target Audience / Persona**: Usuarios de CLEO Studio que editan scripts sin conexión o compilan en la nube con GitHub Actions desde Android.
- **Key Value**: Barra superior limpia, diagnóstico inmediato si el teléfono está sin internet al usar GitHub, recuperación en un toque de repositorios dañados y menor confusión al escribir o pegar tokens y códigos.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Configuración desde la tuerca**: El usuario pulsa el icono de engranaje en la esquina superior derecha para abrir el modal **Configuración**, donde puede alternar entre tema **Claro / Oscuro**, revisar y abrir la configuración de sus claves de **Google AI Studio** y **GitHub**, o pulsar **Eliminar y crear repo nuevo** para reiniciar el repositorio remoto tras confirmar.
  2. **Ocultar y mostrar claves**: En cualquier campo de API Key o Token, mientras la clave está oculta (`••••`), el botón muestra el **ojo cerrado** (tachado); al pulsar para revelar el texto, cambia al **ojo abierto**, y al volver a ocultarla regresa al **ojo cerrado**.
  3. **Avisos sin conexión en GitHub**: Si el usuario intenta validar su API Key de GitHub, subir un código para compilar o recrear el repositorio sin acceso a internet, la interfaz muestra de inmediato un mensaje específico indicando que requiere conexión a internet para esa acción.
  4. **Etiqueta `.TXT` en pestaña GitHub**: Al abrir la pestaña GitHub o borrar el código, la etiqueta muestra `.TXT`; en cuanto el código incluya `{$CLEO .csa}` o `{$CLEO .csi}`, cambia automáticamente al formato detectado.
- **Visual Identity & Theme**: Mantiene la estética utilitaria Material 3 de CLEO Studio con tarjetas limpias (`--bg-card`), bordes sutiles (`--border-subtle`), acentos verdes de estado (`--accent`) y controles destructivos diferenciados (`--danger`), adaptándose automáticamente a los temas Claro y Oscuro y respetando áreas táctiles cómodas.
- **Interactive Feedback & Motion**: Indicadores de progreso y bloqueo temporal de botones durante el reinicio remoto del repositorio, banners de error visibles en modales cuando falta red o permisos (`delete_repo`), y toasts claros al completar la recreación.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Barra superior unificada bajo Configuración**:
  - *Chosen Approach*: Sustituir los tres iconos superiores (GitHub, llave de IA y selector de tema) por un único icono de tuerca que concentra tema, acceso a ambas API Keys y mantenimiento del repositorio.
  - *Why*: Reduce ruido visual en pantallas móviles estrechas y agrupa todas las preferencias globales y acciones avanzadas (como recrear el repo) en un lugar predecible.
  - *Alternatives Considered*: Añadir un cuarto icono en la barra superior; descartado por saturar el encabezado junto al título de la app.

- **Decision 2 — Verificación previa de conectividad + manejo de errores de red**:
  - *Chosen Approach*: Consultar el estado de red del dispositivo antes de llamar a GitHub y capturar excepciones de red/DNS/tiempo de espera en el cliente remoto para devolver mensajes concretos por operación (validar clave, subir/compilar código o recrear repositorio).
  - *Why*: Evita mostrar errores técnicos en inglés como timeouts o fallos de DNS cuando el dispositivo no tiene datos ni Wi-Fi.
  - *Alternatives Considered*: Mostrar solo mensajes genéricos de fallo HTTP; descartado por no orientar al usuario sobre la falta de conexión.

- **Decision 3 — Recreación limpia del repositorio con verificación de permisos**:
  - *Chosen Approach*: Solicitar confirmación previa, eliminar el repositorio actual vía API REST de GitHub, esperar brevemente la liberación del nombre, crear un repositorio privado nuevo con el mismo nombre y registrar de nuevo el workflow de Sanny Builder v2. Si el token carece del permiso `delete_repo`, mostrar un aviso claro indicando qué permiso activar en el token.
  - *Why*: Permite reparar un repositorio corrupto o desincronizado sin salir de la app ni perder el vínculo de la cuenta.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Encabezado Principal (Botón Tuerca)                  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Modal de Configuración                            │
│  ├─ Apariencia: Selector Tema Claro / Oscuro                            │
│  ├─ Claves API: Estado + Configurar (AI Studio / GitHub con ojo sync)   │
│  └─ Mantenimiento GitHub: Eliminar y crear repo nuevo (con confirmación)│
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 Puente Nativo + Verificador de Red                      │
│  ├─ Comprueba conectividad activa antes de validar, compilar o recrear  │
│  └─ Emite mensajes específicos en español si el dispositivo está offline │
└────────────────────────────────────┬────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Cliente GitHub REST & Actions                       │
│  ├─ DELETE repositorio existente (con manejo de permiso delete_repo)    │
│  ├─ POST creación limpia con mismo nombre + espera de inicialización    │
│  └─ PUT workflow Sanny Builder v2 en el repositorio restaurado          │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - El estado visual de los botones de visibilidad sincroniza el icono SVG según el atributo `type` (`password` = ojo cerrado, `text` = ojo abierto).
  - La detección de formato en la pestaña GitHub utiliza el mismo detector con respaldo `.txt` cuando no hay directiva `{$CLEO}` ni extensión explícita en el nombre, resolviendo a `.csa` como formato de compilación por defecto si el usuario pulsa compilar sin directiva.
  - El repositorio objetivo conserva el nombre configurado (`cleo-studio-sanny-builder`) y actualiza los metadatos locales de propietario/repositorio al completarse la recreación.

- **Interactive Component & State Mapping**:
  - **Botón Tuerca**: Abre el modal de Configuración sincronizando tema activo, estado de la clave de IA, estado/usuario de GitHub y habilitación del botón de reinicio de repositorio.
  - **Botones de Ojo (3 campos de clave)**: Cambian `type` entre `password` y `text` y actualizan el icono SVG entre ojo cerrado y ojo abierto; al abrir cualquier modal se reinician en modo oculto con ojo cerrado.
  - **Botón Eliminar y crear repo nuevo**: Abre confirmación; al confirmar, verifica token y red, ejecuta eliminación + recreación + carga del workflow y notifica éxito o error específico en pantalla.
