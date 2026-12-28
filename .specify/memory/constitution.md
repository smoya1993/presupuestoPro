<!--
Sync Impact Report
- Versión: (plantilla sin rellenar) → 1.0.0
- Principios definidos (primera adopción):
  I. Simplicidad ante todo
  II. Español de España y euro
  III. Cero alcance fantasma
  IV. Verificable por una persona no técnica
  V. Respeto por los datos del usuario
- Secciones añadidas: Límites de la versión 1, Flujo de trabajo, Gobernanza
- Secciones eliminadas: ninguna
- TODO pendientes: ninguno
-->

# Constitución de PresupuestosPro

PresupuestosPro es una herramienta web para que freelancers generen presupuestos en PDF.

## Core Principles

### I. Simplicidad ante todo

- Ante dos soluciones válidas, se elige SIEMPRE la más simple.
- Esto es una versión 1: no se añade complejidad "por si acaso" (capas, configuraciones o
  dependencias que hoy no hacen falta).

**Por qué**: lo simple se construye antes, falla menos y se cambia con facilidad.

### II. Español de España y euro

- Todo el producto (textos, mensajes, PDF, errores) está en español de España.
- La única moneda es el euro (€), con el formato habitual en España (p. ej. `1.234,56 €`).

**Por qué**: el producto se dirige a freelancers del mercado español.

### III. Cero alcance fantasma

- NO se implementa ninguna funcionalidad que no esté escrita en la spec.
- Si surge una idea nueva, se propone (para añadirla a la spec), pero no se construye.

**Por qué**: cada extra no pedido cuesta tiempo, añade errores y retrasa lo importante.

### IV. Verificable por una persona no técnica

- Cada criterio de éxito DEBE poder comprobarse usando la app, sin leer código.
- Un criterio que solo se pueda verificar mirando el código no es válido y debe reescribirse.

**Por qué**: quien decide si algo está terminado es quien usa el producto.

### V. Respeto por los datos del usuario

- Se pide al usuario solo la información imprescindible para generar el presupuesto.
- NUNCA se escriben claves, contraseñas ni secretos en el código.

**Por qué**: menos datos significa menos riesgo y más confianza.

## Límites de la versión 1

- Si una decisión técnica choca con un principio, gana el principio.
- Cualquier excepción a la simplicidad se justifica por escrito en el plan.

## Flujo de trabajo

- Orden: spec → plan → tareas → implementación.
- Antes de dar algo por terminado, se comprueban sus criterios de éxito usando la app.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica del proyecto.
- Cambiarla requiere explicar el motivo y actualizar la versión:
  MAYOR (se elimina o redefine un principio), MENOR (se añade uno), PARCHE (redacción).
- Cada spec, plan y revisión comprueba que se cumplen estos principios.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
