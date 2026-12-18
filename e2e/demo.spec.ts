import { expect, ficha, test, usarPlan } from './base'

// Sigue los pasos de docs/demo.md. Si falla, el pitch también fallaría.
test('recorrido completo del pitch', async ({ page, context }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Enero' }).click()
  await expect(page.getByText('Temporada de verano')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Arena y olas' })).toBeVisible()
  await page.getByRole('button', { name: 'Julio' }).click()
  await expect(page.getByText('Modo Invierno')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Arena y olas' })).toBeHidden()

  await usarPlan(page, 'Puerto y valle')
  await expect(page.getByText('S/ 138', { exact: true })).toBeVisible()
  await page.getByLabel('Organiza').fill('Grupo de Ana')
  await page.getByRole('button', { name: 'Enviar 3 solicitudes' }).click()
  await expect(page.getByText('Enviada, esperando respuesta')).toHaveCount(3)
  await expect(page.getByText('Confirmada por el negocio')).toHaveCount(0)

  const negocio = await context.newPage()
  await negocio.goto('/#/negocio')
  await negocio.getByLabel('Entrar como').selectOption('casa-del-puerto')
  await expect(negocio.getByRole('heading', { name: 'Grupo de Ana, 4 personas' })).toBeVisible()
  await negocio.getByText('Rechazar', { exact: true }).click()
  await negocio.getByRole('button', { name: 'Sin cupo para esa fecha' }).click()
  await expect(negocio.getByText('Nada pendiente')).toBeVisible()
  await negocio.getByLabel('Entrar como').selectOption('picanteria-el-muelle')
  await negocio.getByRole('button', { name: 'Confirmar' }).click()

  // La pestaña del visitante se actualiza sola.
  await expect(ficha(page, 'Casa del Puerto').getByText('Sin espacio')).toBeVisible()
  await expect(ficha(page, 'Picantería El Muelle').getByText('Confirmada por el negocio')).toBeVisible()

  await page.getByRole('button', { name: /^Hospedaje Brisa/ }).click()
  await expect(ficha(page, 'Hospedaje Brisa').getByText('Enviada, esperando respuesta')).toBeVisible()
  await expect(ficha(page, 'Casa del Puerto')).toHaveCount(0)
  await expect(ficha(page, 'Picantería El Muelle').getByText('Confirmada por el negocio')).toBeVisible()

  await page.getByRole('link', { name: 'Datos' }).click()
  await page.getByRole('button', { name: 'Ver con datos de ejemplo' }).click()
  await expect(page.getByText('No son resultados reales')).toBeVisible()
})
