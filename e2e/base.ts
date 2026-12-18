import { test as base, expect, type Page } from '@playwright/test'

// Imagen de 1 × 1: las pruebas no dependen de internet ni cargan a OpenStreetMap.
const cuadro = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

/** Cada prueba falla también si la página lanza un error, aunque no se note. */
export const test = base.extend<{ vigilar: void }>({
  vigilar: [
    async ({ context }, usar) => {
      const errores: string[] = []
      context.on('weberror', (e) => errores.push(e.error().message))
      context.on('console', (m) => {
        if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errores.push(m.text())
      })
      await context.route('https://tile.openstreetmap.org/**', (ruta) =>
        ruta.fulfill({ contentType: 'image/png', body: cuadro }),
      )
      await usar()
      expect(errores).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export const ficha = (pagina: Page, nombre: string) =>
  pagina.getByRole('main').getByRole('listitem').filter({ has: pagina.getByRole('heading', { name: nombre }) })

export async function usarPlan(pagina: Page, nombre: string) {
  await pagina.goto('/')
  await ficha(pagina, nombre).getByRole('button', { name: 'Usar este plan' }).click()
  await expect(pagina.getByRole('heading', { name: 'Nuestro plan' })).toBeVisible()
}

export const rutas = [
  '/', '/#/explorar', '/#/opcion/casa-del-puerto', '/#/opcion/castillo-forga', '/#/opcion/no-existe',
  '/#/plan', '/#/negocio', '/#/destino', '/#/compartido/danado', '/#/no-existe',
]
