# Cómo contribuir

## Antes de empezar

1. Lee `ESTADO.md` para saber qué falta.
2. Instala y prueba el proyecto con los pasos de `README.md`.
3. Avisa al equipo qué vas a cambiar, para no trabajar en lo mismo.

## Hacer un cambio

1. Cambia solo lo necesario para una tarea.
2. Ejecuta `npm test`, `npm run build` y `npm run test:e2e`.
3. Mira la pantalla en tamaño celular (360 px) y en computadora.
4. Actualiza `ESTADO.md` y `CHANGELOG.md` si cambió algo visible.

Karla hace los commits y el push a `main`. Si no eres Karla, envíale tus cambios por una rama o un pull request.

## Mensajes de commit

| Prefijo | Cuándo |
|---|---|
| `feat:` | Función nueva |
| `fix:` | Corrección |
| `docs:` | Solo documentos |
| `style:` | Solo apariencia |
| `test:` | Solo pruebas |
| `chore:` | Configuración |

## Agregar un lugar o negocio

Edita `src/data/opciones.ts` y copia una ficha existente.

- `id` único, en minúsculas y con guiones.
- `esEjemplo: true` si es ficticio.
- Para un negocio real, primero pide su permiso y confirma precio, aforo y ubicación.
- Deja `accesible` sin valor si nadie lo verificó.
