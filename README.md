# MOLLENDO 365

**Organiza tu fin de semana en Mollendo, también fuera del verano.**

Plataforma web que ayuda a grupos pequeños de Arequipa a descubrir qué hacer en Mollendo, armar un itinerario con presupuesto y solicitar reservas a negocios locales.

Prototipo para la **Innovathon Mollendo 2026**.

> **Estado:** base del proyecto. Están listos los documentos, los datos de ejemplo, las reglas de negocio y la navegación. Las pantallas se construyen siguiendo [docs/plan.md](docs/plan.md).

## El problema

- **Visitantes:** la información está repartida entre redes sociales, recomendaciones y llamadas a cada negocio.
- **Negocios:** la demanda se concentra en verano y es difícil atraer clientes el resto del año.

Ambas afirmaciones son hipótesis del equipo hasta sustentarlas con entrevistas. El registro está en [docs/producto.md](docs/producto.md#evidencia).

## Cómo funciona

```mermaid
flowchart LR
    A[Explora el mapa] --> B[Arma su itinerario]
    B --> C[Revisa el presupuesto]
    C --> D[Envía solicitudes]
    D --> E{El negocio responde}
    E -->|Confirma| F[Visita organizada]
    E -->|Rechaza| G[Elige otra opción]
    G --> B
```

Una reserva solo figura como confirmada cuando el negocio la acepta.

## Funciones

| Función | Para quién | Prioridad |
|---|---|---|
| Mapa y lista con filtros | Visitante | P0 |
| Modo Invierno | Visitante | P0 |
| Itinerario con presupuesto grupal | Visitante | P0 |
| Solicitud de reserva | Visitante | P0 |
| Panel para confirmar o rechazar | Negocio | P0 |
| Compartir el itinerario con un enlace | Visitante | P1 |
| Indicadores del destino (DTI) | Municipio y aliados | P1 |
| Filtro de accesibilidad | Visitante | P1 |

## Empezar

Necesitas Node.js 22.12 o superior.

```bash
npm install
npm run dev
```

Abre la dirección que aparece en la terminal, normalmente `http://localhost:5173`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el proyecto en modo desarrollo |
| `npm test` | Prueba las reglas de negocio |
| `npm run build` | Revisa los tipos y genera la versión publicable en `dist/` |
| `npm run preview` | Muestra la versión generada |

## Tecnologías

React, TypeScript, Vite, Tailwind CSS, React Router y Leaflet con OpenStreetMap. El prototipo guarda los datos en el navegador y no necesita servidor. Las razones están en [docs/arquitectura.md](docs/arquitectura.md).

## Estructura

```text
mollendo-365/
├── AGENTS.md              Reglas para agentes de código
├── CLAUDE.md              Enlaza a AGENTS.md
├── README.md
├── docs/
│   ├── producto.md        Usuario, alcance y criterios de aceptación
│   ├── arquitectura.md    Decisiones técnicas y modelo de datos
│   ├── diseno.md          Colores, textos y componentes
│   ├── plan.md            Tareas en orden
│   └── demo.md            Guion del pitch de 4 minutos
└── src/
    ├── data/              Lugares y negocios de ejemplo
    ├── lib/               Reglas de negocio y sus pruebas
    ├── pages/             Una carpeta o archivo por pantalla
    ├── App.tsx            Rutas y navegación
    ├── index.css          Colores y estilos base
    └── types.ts           Modelo de datos
```

## Límites del prototipo

- Los negocios son **ficticios** y aparecen marcados como ejemplo.
- Los precios y aforos son referenciales; las ubicaciones son aproximadas.
- Las solicitudes viven en un solo navegador: no llegan a un negocio real.
- No hay cuentas, pagos ni datos personales reales.

## Equipo

| Integrante | Rol |
|---|---|
| Sheyla Choquepata Quispe | Administración |
| _Por completar_ | |
| _Por completar_ | |
| _Por completar_ | |
| _Por completar_ | |
