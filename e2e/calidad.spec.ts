import AxeBuilder from '@axe-core/playwright'
import { expect, rutas, test, usarPlan } from './base'

for (const ruta of rutas) {
  test(`${ruta} carga, no se desborda y es accesible`, async ({ page }) => {
    await page.goto(ruta)
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible()
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(sobra).toBe(0)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
  })
}

test('el plan lleno y los indicadores son accesibles', async ({ page }) => {
  await usarPlan(page, 'Puerto y valle')
  await page.getByRole('button', { name: 'Enviar 3 solicitudes' }).click()
  await page.getByRole('button', { name: 'Compartir con el grupo' }).click()
  await expect(page.getByText('Enlace copiado')).toBeHidden({ timeout: 6000 })
  for (const ruta of ['/#/plan', '/#/negocio', '/#/destino']) {
    await page.goto(ruta)
    if (ruta.endsWith('destino')) await page.getByRole('button', { name: 'Ver con datos de ejemplo' }).click()
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), ruta).toEqual([])
  }
})

test('se puede armar un plan solo con el teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Aplica a computadora')
  await page.goto('/#/explorar')
  const boton = page.getByRole('button', { name: 'Sábado' }).first()
  await boton.focus()
  await page.keyboard.press('Enter')
  await expect(boton).toHaveAttribute('aria-pressed', 'true')
})

test('datos guardados dañados no rompen la app', async ({ page }) => {
  await page.goto('/')
  for (const malo of ['{roto', '{"version":1}', 'null', '{"version":1,"solicitudes":[null],"ajustes":{},"itinerario":{"items":[{}],"fecha":"x","personas":4}}']) {
    await page.evaluate((v) => localStorage.setItem('mollendo365', v), malo)
    for (const ruta of ['/', '/#/plan', '/#/negocio', '/#/destino']) {
      await page.goto(ruta)
      await page.reload()
      await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible()
    }
  }
})
