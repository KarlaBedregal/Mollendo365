import { expect, ficha, test, usarPlan } from './base'

test('el precio y el aforo nuevos se ven en explorar', async ({ page }) => {
  await page.goto('/#/negocio?id=cafe-neblina')
  await page.getByLabel('Precio en soles por persona').fill('25')
  await page.getByLabel('Personas que puede recibir').fill('3')
  await page.getByRole('button', { name: 'Guardar datos' }).click()
  await page.goto('/#/explorar')
  await expect(ficha(page, 'Café Neblina')).toHaveCount(0)
  await page.getByLabel('Donde entren 4').uncheck()
  await expect(ficha(page, 'Café Neblina').getByText('S/ 25 por persona')).toBeVisible()
})

test('en pausa no recibe solicitudes', async ({ page }) => {
  await usarPlan(page, 'Aves y neblina')
  await page.goto('/#/negocio?id=cafe-neblina')
  await page.getByLabel('Recibir solicitudes').uncheck()
  await page.goto('/#/plan')
  await expect(ficha(page, 'Café Neblina').getByText('No recibe solicitudes por ahora')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enviar 3 solicitudes' })).toBeVisible()
})

test('si el visitante cancela, la solicitud deja de estar pendiente', async ({ page, context }) => {
  await usarPlan(page, 'Puerto y valle')
  await page.getByRole('button', { name: 'Enviar 3 solicitudes' }).click()
  const negocio = await context.newPage()
  await negocio.goto('/#/negocio?id=casa-del-puerto')
  await expect(negocio.getByRole('button', { name: 'Confirmar' })).toBeVisible()
  await page.getByRole('button', { name: 'Quitar Casa del Puerto' }).click()
  await expect(negocio.getByText('Cancelada')).toBeVisible()
  await expect(negocio.getByRole('button', { name: 'Confirmar' })).toHaveCount(0)
})

test('los datos de ejemplo se cargan, se avisan y se quitan', async ({ page }) => {
  await page.goto('/#/destino')
  await expect(page.getByText('Todavía no hay solicitudes')).toBeVisible()
  await page.getByRole('button', { name: 'Ver con datos de ejemplo' }).click()
  await expect(page.getByText('Incluye 25 solicitudes de ejemplo')).toBeVisible()
  await page.goto('/#/negocio')
  await expect(page.getByText('Grupo de ejemplo')).toHaveCount(0)
  await page.goto('/#/destino')
  await page.getByRole('button', { name: 'Quitar datos de ejemplo' }).click()
  await expect(page.getByText('Todavía no hay solicitudes')).toBeVisible()
})
