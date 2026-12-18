import { expect, ficha, test, usarPlan } from './base'

test.describe('explorar', () => {
  test.beforeEach(({ page }) => page.goto('/#/explorar').then(() => {}))

  test('el mes cambia lo que se ofrece', async ({ page }) => {
    await expect(ficha(page, 'Clase de surf')).toHaveCount(0)
    await page.getByRole('button', { name: 'Febrero' }).click()
    await expect(ficha(page, 'Clase de surf')).toBeVisible()
  })

  test('filtra por categoría, texto y accesibilidad', async ({ page }) => {
    await page.getByRole('button', { name: 'Hospedajes' }).click()
    await expect(page.getByText('3 opciones')).toBeVisible()
    await page.getByLabel('Ingreso sin gradas').check()
    await expect(page.getByText('1 opción con')).toBeVisible()
    await expect(ficha(page, 'Hostal Estación')).toBeVisible()
  })

  test('sin resultados ofrece quitar los filtros', async ({ page }) => {
    await page.getByLabel('Buscar').fill('esquí')
    await expect(page.getByText('Nada coincide')).toBeVisible()
    await page.getByRole('button', { name: 'Quitar filtros' }).click()
    await expect(page.getByText('15 opciones')).toBeVisible()
  })

  test('agrega y quita desde la lista', async ({ page }) => {
    const sabado = ficha(page, 'Café Neblina').getByRole('button', { name: 'Sábado' })
    await sabado.click()
    await expect(sabado).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('link', { name: 'Nuestro plan (1)' })).toBeVisible()
    await sabado.click()
    await expect(sabado).toHaveAttribute('aria-pressed', 'false')
  })

  test('el mapa muestra un marcador por opción y resalta la ficha', async ({ page }) => {
    await expect(page.locator('.marcador')).toHaveCount(15)
    await ficha(page, 'Castillo Forga').getByRole('button', { name: 'Ver en el mapa' }).click()
    await expect(page.locator('.marcador-activo')).toHaveCount(1)
    await page.locator('.leaflet-marker-icon[title="Segunda Playa"]').click()
    await expect(ficha(page, 'Segunda Playa')).toBeInViewport()
    await expect(page.locator('.marcador-activo')).toHaveCount(1)
  })
})

test('sin internet para el mapa, avisa y la lista sigue', async ({ page, context }) => {
  await context.unroute('https://tile.openstreetmap.org/**')
  await context.route('https://tile.openstreetmap.org/**', (ruta) => ruta.abort())
  await page.goto('/#/explorar')
  await expect(page.getByText('El mapa no cargó')).toBeVisible()
  await expect(ficha(page, 'Hospedaje Brisa')).toBeVisible()
})

test.describe('plan', () => {
  test('recalcula el gasto y compara con el máximo', async ({ page }) => {
    await usarPlan(page, 'Puerto y valle')
    await page.getByRole('button', { name: 'Una persona menos' }).click()
    await expect(page.getByText('S/ 469 en total')).toBeVisible()
    await page.getByLabel('Máximo por persona').fill('100')
    await expect(page.getByText('Se pasan por')).toBeVisible()
    await page.getByLabel('Máximo por persona').fill('200')
    await expect(page.getByText('Les quedan')).toBeVisible()
  })

  test('si el grupo no cabe, avisa y ofrece otra opción', async ({ page }) => {
    await usarPlan(page, 'Puerto y valle')
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Una persona más' }).click()
    const casa = ficha(page, 'Casa del Puerto')
    await expect(casa.getByText('Recibe hasta 6 personas')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Enviar 2 solicitudes' })).toBeVisible()
    await casa.getByRole('button', { name: /^Hostal Estación/ }).click()
    await expect(ficha(page, 'Hostal Estación')).toBeVisible()
  })

  test('cambiar el grupo obliga a reenviar', async ({ page }) => {
    await usarPlan(page, 'Puerto y valle')
    await page.getByRole('button', { name: 'Enviar 3 solicitudes' }).click()
    await page.getByRole('button', { name: 'Una persona más' }).click()
    await expect(page.getByText('Vuelve a enviarla')).toHaveCount(3)
    await page.getByRole('button', { name: 'Enviar 3 solicitudes' }).click()
    await expect(page.getByText('Enviada, esperando respuesta')).toHaveCount(3)
  })

  test('sigue igual al recargar y se borra al reiniciar', async ({ page }) => {
    page.on('dialog', (d) => d.accept())
    await usarPlan(page, 'Aves y neblina')
    await page.getByLabel('Organiza').fill('Ana')
    await page.reload()
    await expect(page.getByLabel('Organiza')).toHaveValue('Ana')
    await expect(ficha(page, 'Lagunas de Mejía')).toBeVisible()
    await page.getByRole('button', { name: 'Reiniciar demostración' }).click()
    await expect(page.getByText('Aún no agregas nada')).toBeVisible()
  })

  test('no reemplaza un plan si la persona cancela', async ({ page }) => {
    await usarPlan(page, 'Aves y neblina')
    page.on('dialog', (d) => d.dismiss())
    await page.goto('/')
    await ficha(page, 'Puerto y valle').getByRole('button', { name: 'Usar este plan' }).click()
    await page.goto('/#/plan')
    await expect(ficha(page, 'Café Neblina')).toBeVisible()
  })

  test('el enlace compartido abre el mismo plan en otro dispositivo', async ({ page, browser, baseURL }) => {
    await usarPlan(page, 'Aves y neblina')
    await page.getByLabel('Organiza').fill('José Ñahui')
    await page.getByRole('button', { name: 'Compartir con el grupo' }).click()
    const enlace = await page.getByLabel('Enlace del plan').inputValue()
    expect(enlace).toContain(baseURL!)
    expect(await page.getByRole('link', { name: 'Enviar por WhatsApp' }).getAttribute('href')).toContain('https://wa.me/')

    const otro = await browser.newContext()
    const amigo = await otro.newPage()
    await amigo.goto(enlace)
    await expect(amigo.getByRole('heading', { name: 'José Ñahui propone este plan' })).toBeVisible()
    await amigo.getByRole('button', { name: 'Usar este plan' }).click()
    await expect(ficha(amigo, 'Lagunas de Mejía')).toBeVisible()
    await otro.close()
  })
})
