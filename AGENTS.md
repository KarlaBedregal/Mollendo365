# AGENTS.md

Instrucciones para cualquier agente de código que trabaje en MOLLENDO 365.

## Contexto

Prototipo web para la Innovathon Mollendo 2026. Ayuda a grupos pequeños de Arequipa a organizar un fin de semana en Mollendo, sobre todo entre abril y noviembre. Se muestra en un pitch de 4 minutos: **un flujo completo y estable vale más que muchas funciones a medias**.

Lee antes de programar:

1. `docs/plan.md`: qué tarea sigue.
2. `docs/producto.md`: alcance y criterios de aceptación.
3. `docs/arquitectura.md`: decisiones y modelo de datos.
4. `docs/diseno.md`: solo si vas a tocar la interfaz.

## Comandos

```bash
npm install
npm run dev
npm test
npm run build
```

Antes de dar una tarea por terminada, `npm test` y `npm run build` deben pasar.

## Reglas del producto

Estas reglas no se rompen aunque simplifiquen el código:

1. **Nunca mostrar una reserva como confirmada** si el negocio no la aceptó. Toda solicitud nace como `enviada`.
2. **Decir "disponibilidad referencial"**, nunca "disponibilidad real" ni "en tiempo real".
3. **No presentar datos inventados como reales.** Todo registro con `esEjemplo: true` muestra la etiqueta "Ejemplo".
4. **Avisar si el grupo supera el aforo** y ofrecer otras opciones de la misma categoría.
5. **Un rechazo no borra el itinerario.** El usuario reemplaza solo esa parte.
6. **No pedir datos personales innecesarios.** Basta un nombre o alias para la demo.

## Reglas de código

- TypeScript estricto. No usar `any` ni `@ts-ignore`.
- Nombres del dominio en español (`Solicitud`, `itinerario`), igual que en `src/types.ts`.
- Las reglas de negocio van en `src/lib/` como funciones puras con pruebas. Las pantallas solo las llaman.
- Los cambios de estado de una solicitud pasan siempre por `cambiarEstado`.
- El acceso a `localStorage` va en un solo módulo, con `try/catch` y valores por defecto.
- Los colores salen de las variables de `src/index.css`; no escribir hexadecimales en los componentes.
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

1. Toma la primera tarea pendiente de `docs/plan.md`.
2. Haz el cambio más pequeño que cumpla sus criterios.
3. Ejecuta pruebas y build, y revisa la pantalla en celular.
4. Marca la tarea como hecha solo si funciona de principio a fin.
5. Si cambia una decisión, actualiza el documento correspondiente.

**Los commits y push los hace Karla.** El agente no ejecuta `git commit` ni `git push`: deja los cambios listos y propone el mensaje.

Mensajes cortos en español: `feat: agrega filtro de invierno`, `fix: corrige total por grupo`.

## Cuándo preguntar

Pregunta al equipo antes de cambiar el público objetivo, las metas, el modelo de ingresos o el alcance P0. Pregunta también antes de publicar datos de un negocio real.
