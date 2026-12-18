# Pruebas

## Resultado

Ejecutadas el 18 de diciembre de 2026 en Linux con Chromium:

| Tipo | Herramienta | Resultado |
|---|---|---|
| Reglas de negocio | Vitest | 20 de 20 |
| Recorridos en computadora | Playwright | 30 de 30 |
| Recorridos en celular (360 px) | Playwright | 29 de 29 |

La prueba de teclado solo se ejecuta en computadora. El fondo del mapa se revisó aparte, con internet, en una laptop con Windows.

## Ejecutarlas

```bash
npm test              # reglas, en un segundo
npm run test:e2e      # recorridos, cerca de minuto y medio
npm run test:e2e:ver  # recorridos paso a paso, en una ventana
npx playwright show-report
```

Los recorridos usan el **Google Chrome instalado**. Si no lo tienes:

```bash
npx playwright install chromium
PW_CANAL=chromium npm run test:e2e
```

En PowerShell, la segunda línea es:

```powershell
$env:PW_CANAL="chromium"; npm run test:e2e
```

## Qué se comprueba

| Archivo | Contenido |
|---|---|
| `src/lib/reglas.test.ts` | Fechas, temporadas, aforo, presupuesto, estados, enlaces e indicadores |
| `e2e/demo.spec.ts` | Los pasos del pitch, con visitante y negocio en dos pestañas |
| `e2e/visitante.spec.ts` | Filtros, mapa, gasto, grupo que no cabe, reenvío, recarga y enlace compartido |
| `e2e/negocio.spec.ts` | Cambio de precio y aforo, pausa, cancelación y datos de ejemplo |
| `e2e/calidad.spec.ts` | Todas las pantallas sin desbordes ni errores, accesibilidad, teclado y datos dañados |

Cualquier error en la consola también hace fallar la prueba.

## Errores encontrados

| Error | Corrección |
|---|---|
| Con datos guardados dañados, la app quedaba en blanco | Se valida cada campo al abrir; si algo está mal, empieza de cero |
| Explorar y Negocios se desbordaban en celular | Las columnas ahora se ajustan al ancho |
| El sol y las casas tapaban el texto del inicio | Se reacomodó la ilustración |

## Qué no se ha probado

- Safari, Firefox y celulares físicos.
- El sitio publicado en GitHub Pages.
- Uso con personas reales, lectores de pantalla o muchos usuarios a la vez.
- La revisión automática de accesibilidad no detecta todos los problemas.
