# AGENTS.md

Instrucciones para cualquier agente de código que trabaje en MOLLENDO 365.

## Contexto

Prototipo web para la Innovathon Mollendo 2026. Ayuda a grupos pequeños de Arequipa a organizar un fin de semana en Mollendo, sobre todo entre abril y noviembre. Se muestra en un pitch de 4 minutos: **un flujo estable vale más que muchas funciones a medias**.

Lee antes de programar:

1. `ESTADO.md`: qué está listo y qué falta.
2. `docs/producto.md`: alcance y criterios.
3. `docs/arquitectura.md`: decisiones y modelo de datos.
4. `docs/diseno.md`: solo si vas a tocar la interfaz.

## Comandos

```bash
npm install
npm run dev
npm test
npm run build
npm run test:e2e
```

Antes de dar una tarea por terminada, las tres últimas deben pasar. Los recorridos usan el Chrome instalado; sin él, ver `docs/pruebas.md`.

## Dónde va cada cosa

| Cambio | Archivo |
|---|---|
| Lugar, negocio o precio | `src/data/opciones.ts` |
| Plan sugerido | `src/data/planes.ts` |
| Aforo, filtros, presupuesto, estados | `src/lib/reglas.ts` |
| Agregar, quitar, solicitar, compartir | `src/lib/plan.ts` |
| Fechas y temporadas | `src/lib/fechas.ts` |
| Métricas del destino | `src/lib/indicadores.ts` |
| Leer o guardar datos | `src/lib/almacen.ts` |
| Colores y botones | `src/index.css` |
| Recorridos en el navegador | `e2e/` |

## Reglas del producto

Estas reglas no se rompen aunque simplifiquen el código:

1. **Nunca mostrar una reserva como confirmada** si el negocio no la aceptó. Toda solicitud nace como `enviada`.
2. **Una confirmación deja de valer** si cambia el grupo o la fecha: hay que reenviarla.
3. **Decir "disponibilidad referencial"**, nunca "disponibilidad real" ni "en tiempo real".
4. **No presentar datos inventados como reales.** Todo registro con `esEjemplo: true` muestra la etiqueta "Ejemplo".
5. **Avisar si el grupo supera el aforo** y ofrecer opciones de la misma categoría.
6. **Un rechazo no borra el plan.** El usuario cambia solo esa parte.
7. **No pedir datos personales innecesarios.** Basta un nombre o apodo.

## Reglas de código

- TypeScript estricto. No usar `any` ni `@ts-ignore`.
- Nombres del dominio en español, igual que en `src/types.ts`.
- Las reglas de negocio son funciones puras en `src/lib/`, con pruebas. Las pantallas solo las llaman.
- Todo cambio de estado de una solicitud pasa por `cambiarEstado`.
- Todo cambio de datos pasa por `actualizar`. Solo `almacen.ts` toca `localStorage`.
- Si cambia la forma de `Estado`, sube `version` y ajusta `esEstado`.
- Los colores salen de las variables de `src/index.css`. La ilustración de `Escena.tsx` es la excepción.
- No agregar dependencias, backend, autenticación ni pagos sin que el equipo lo apruebe.
- No guardar claves ni tokens en el repositorio.

## Interfaz

- Diseñar primero para un celular de 360 px y luego para proyector.
- Textos en español peruano, cortos y de "tú".
- Botones de al menos 44 px, foco visible y etiquetas en todos los campos.
- No comunicar estados solo con color: acompañar con texto.
- Cada pantalla contempla vacío, error y contenido normal.
- Si el mapa no carga, la lista debe seguir funcionando.

## Forma de trabajo

1. Toma la primera tarea pendiente de `ESTADO.md`.
2. Haz el cambio más pequeño que la resuelva.
3. Si cambia lo que el usuario puede hacer, agrega o ajusta un recorrido en `e2e/`.
4. Ejecuta las pruebas y revisa la pantalla en celular.
5. Actualiza `ESTADO.md`, `docs/plan.md` y `CHANGELOG.md`.
6. Si cambia una decisión, actualiza el documento correspondiente.

**Los commits y push los hace Karla.** El agente no ejecuta `git commit` ni `git push`: deja los cambios listos y propone el mensaje.

Mensajes cortos en español: `feat: agrega filtro de invierno`, `fix: corrige total por grupo`.

## Cuándo preguntar

Pregunta al equipo antes de cambiar el público objetivo, las metas, el modelo de ingresos o el alcance. Pregunta también antes de publicar datos de un negocio real.
