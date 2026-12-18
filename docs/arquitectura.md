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

## Rutas

| Ruta | Pantalla | Prioridad |
|---|---|---|
| `/` | Inicio | P0 |
| `/explorar` | Mapa, lista y filtros | P0 |
| `/itinerario` | Plan y presupuesto | P0 |
| `/solicitudes` | Estado de las solicitudes | P0 |
| `/negocio` | Panel del negocio | P0 |
| `/destino` | Indicadores DTI | P1 |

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

## Cálculo del presupuesto

```text
precio por persona: monto × cantidad × personas
precio por grupo:   monto × cantidad
```

`cantidad` representa noches en un hospedaje y unidades en los demás casos.

## Después del prototipo

Para un piloto real harían falta una base de datos compartida, acceso para negocios, notificaciones, política de privacidad y permiso de cada negocio para publicar sus datos. También hay que verificar los requisitos legales antes de vender paquetes turísticos.
