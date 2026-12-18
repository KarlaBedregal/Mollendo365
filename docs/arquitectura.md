# Arquitectura

## Vista general

```mermaid
flowchart TD
    P[Pantallas] --> R[Reglas en src/lib]
    P --> S[Almacenamiento]
    D[Datos de ejemplo] --> P
    S --> L[(localStorage)]
    P --> M[Leaflet y OpenStreetMap]
```

Todo corre en el navegador. Las vistas de visitante y negocio comparten datos dentro del mismo navegador, lo que basta para demostrar el flujo.

## Decisiones

| Decisión | Motivo | Consecuencia |
|---|---|---|
| Web en vez de app móvil | Se abre con un enlace o QR | No usa funciones nativas |
| Sin backend | Menos puntos de falla en la demo | No sincroniza entre dispositivos |
| Datos en un archivo TypeScript | Los tipos detectan errores | Cambiar datos requiere publicar de nuevo |
| `HashRouter` | Funciona en hosting estático sin configuración | Las rutas llevan `#` |
| Leaflet | No requiere clave | El mapa de fondo necesita internet |
| Confirmación manual | Evita prometer cupos inexistentes | El negocio debe responder |

## Módulos

| Archivo | Responsabilidad |
|---|---|
| `src/types.ts` | Forma de todos los datos |
| `src/lib/reglas.ts` | Estados, aforo, filtros, alternativas y presupuesto |
| `src/lib/plan.ts` | Cambios del plan, solicitudes y enlace compartido |
| `src/lib/fechas.ts` | Sábados, temporadas y formato de fechas y soles |
| `src/lib/indicadores.ts` | Cálculos de la pantalla Datos |
| `src/lib/almacen.ts` | Validar, guardar y sincronizar |
| `src/components/` | Mapa, meses, ilustración, avisos y piezas compartidas |
| `src/pages/` | Una pantalla por archivo |
| `e2e/` | Recorridos en el navegador |

Las pantallas nunca modifican datos directamente: llaman a `actualizar` con una función de `plan.ts`.

## Rutas

| Ruta | Pantalla |
|---|---|
| `/` | Inicio, selector de meses y planes sugeridos |
| `/explorar` | Lista, mapa y filtros |
| `/opcion/:id` | Detalle de un lugar o negocio |
| `/plan` | Plan, presupuesto y solicitudes |
| `/compartido/:codigo` | Plan recibido por enlace |
| `/negocio` | Panel del negocio |
| `/destino` | Indicadores y aporte DTI |

## Modelo de datos

La definición vigente está en `src/types.ts`.

```mermaid
erDiagram
    OPCION ||--o{ ITEM : aparece_en
    ITINERARIO ||--o{ ITEM : contiene
    OPCION ||--o{ SOLICITUD : recibe
    ITINERARIO ||--o{ SOLICITUD : genera
```

- **Opción:** lugar público o negocio que se puede agregar al plan.
- **Itinerario:** grupo, fechas y opciones elegidas.
- **Solicitud:** pedido de reserva a un negocio.
- **Ajuste:** precio, aforo o pausa que un negocio cambió desde su panel.

## Estados de una solicitud

```mermaid
stateDiagram-v2
    [*] --> enviada
    enviada --> confirmada: negocio acepta
    enviada --> rechazada: negocio rechaza
    enviada --> cancelada: visitante cancela
    confirmada --> cancelada: cualquiera cancela
    rechazada --> [*]
    cancelada --> [*]
```

Si el grupo o la fecha cambian después de enviar, la solicitud queda desactualizada. Al reenviarla se cancela la anterior y se crea otra.

## Cálculo del presupuesto

```text
precio por persona: monto × personas
precio por grupo:   monto
```

El hospedaje cuenta una noche. Lo que no tiene precio se avisa y no se suma.

## Temporadas

Diciembre a marzo es verano. Abril a noviembre es modo Invierno. La temporada sale de la fecha del plan, no se guarda aparte.

## Guardado y sincronización

`almacen.ts` guarda un solo objeto `Estado` en `localStorage`. Al abrir se valida campo por campo y, si algo está dañado, empieza de cero. Cada cambio parte de lo último guardado y el evento `storage` avisa a las demás pestañas.

## Plan compartido

El enlace contiene el plan codificado, sin servidor. Al abrirlo se valida todo, porque cualquiera puede editar una dirección. Codificar no es cifrar: quien tenga el enlace puede ver el nombre del organizador y las opciones.

## Después del prototipo

Para un piloto real harían falta una base de datos compartida, acceso para negocios, notificaciones, política de privacidad y permiso de cada negocio para publicar sus datos. También hay que verificar los requisitos legales antes de vender paquetes turísticos.
