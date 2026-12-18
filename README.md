# MOLLENDO 365

**Organiza tu fin de semana en Mollendo, también fuera del verano.**

Plataforma web que ayuda a grupos pequeños de Arequipa a descubrir qué hacer en Mollendo, armar un plan con presupuesto y pedir reservas a negocios locales.

Prototipo para la **Innovathon Mollendo 2026**. En qué punto está: [ESTADO.md](ESTADO.md). Toda la documentación: [docs](docs/README.md).

![Inicio con el selector de meses](docs/img/inicio.png)

## El problema

- **Visitantes:** la información está repartida entre redes sociales, recomendaciones y llamadas a cada negocio.
- **Negocios:** la demanda se concentra en verano y es difícil atraer clientes el resto del año.

Ambas afirmaciones son hipótesis del equipo hasta sustentarlas con entrevistas. El registro está en [docs/producto.md](docs/producto.md#evidencia).

## Cómo funciona

```mermaid
flowchart LR
    A[Elige el mes] --> B[Arma el plan]
    B --> C[Ve el gasto por persona]
    C --> D[Envía solicitudes]
    D --> E{El negocio responde}
    E -->|Confirma| F[Visita organizada]
    E -->|Rechaza| G[Cambia solo esa parte]
    G --> D
```

Una reserva solo figura como confirmada cuando el negocio la acepta.

![Plan con respuestas de los negocios](docs/img/plan.png)

## Qué se puede hacer y qué no

| Sí se puede | Todavía no |
|---|---|
| Ver opciones según el mes del viaje | Ver cupos en tiempo real |
| Filtrar por categoría, grupo e ingreso sin gradas | Crear cuentas o iniciar sesión |
| Armar un plan para sábado y domingo | Pagar o dejar un adelanto |
| Calcular el gasto total y por persona | Calcular varias noches |
| Enviar solicitudes y recibir respuesta en otra pestaña | Recibir respuestas en otro dispositivo |
| Responder, pausar y cambiar precio como negocio | Avisar al negocio por correo o WhatsApp |
| Compartir el plan por enlace o WhatsApp | Votar o editar el plan entre varios |
| Ver indicadores con datos de ejemplo | Ver resultados reales del destino |

La columna derecha necesita servidor, acuerdos con negocios o ambos. Es parte del piloto, no del prototipo.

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
| `npm run test:e2e` | Recorre la app en Chrome, en computadora y celular |
| `npm run build` | Revisa los tipos y genera el sitio en `dist/` |
| `npm run preview` | Muestra el sitio generado |

## Publicar

El sitio está preparado para GitHub Pages. Los pasos están en [docs/publicar.md](docs/publicar.md).

## Tecnologías

| Tecnología | Para qué |
|---|---|
| React 19 y TypeScript | Pantallas y código con tipos |
| Vite | Desarrollo y generación del sitio |
| Tailwind CSS | Estilos |
| React Router | Navegación |
| Leaflet y OpenStreetMap | Mapa, sin clave ni costo |
| localStorage | Guardar el plan en el navegador |
| Vitest | Pruebas de las reglas |
| Playwright y axe | Recorridos en el navegador y accesibilidad |
| GitHub Actions y Pages | Probar y publicar |

## Estructura

```text
Mollendo365/
├── README.md              Presentación del proyecto
├── ESTADO.md              Qué está listo y qué falta
├── AGENTS.md              Reglas para agentes de código
├── CLAUDE.md              Enlaza a AGENTS.md
├── CONTRIBUTING.md        Cómo trabaja el equipo
├── CHANGELOG.md           Historial de versiones
├── docs/
│   ├── producto.md        Usuario, alcance, metas y evidencia
│   ├── arquitectura.md    Decisiones técnicas y modelo de datos
│   ├── diseno.md          Colores, letras y textos
│   ├── plan.md            Avance por etapas
│   ├── guia-de-uso.md     Manual para visitantes y negocios
│   ├── pruebas.md         Qué se probó y cómo repetirlo
│   ├── publicar.md        Pasos para publicar el sitio
│   └── demo.md            Guion del pitch de 4 minutos
├── e2e/                   Recorridos con Playwright
└── src/
    ├── components/        Piezas que usan varias pantallas
    ├── data/              Lugares, planes y datos de ejemplo
    ├── lib/               Reglas de negocio, fechas y guardado
    ├── pages/             Una pantalla por archivo
    └── types.ts           Modelo de datos
```

## Sobre los datos

- Los negocios son **ficticios** y aparecen con la etiqueta "Ejemplo".
- Los lugares públicos son reales. Falta confirmar horarios, entrada y acceso.
- No se guardan datos personales, salvo el nombre o apodo que escribas, y solo en tu navegador.

## Equipo

| Integrante | Rol |
|---|---|
| Sheyla Choquepata Quispe | Administración |
| _Por completar_ | |
| _Por completar_ | |
| _Por completar_ | |
| _Por completar_ | |
