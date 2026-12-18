import { categorias } from '../components/categorias'
import { solicitudesEjemplo } from '../data/solicitudesEjemplo'
import { actualizar, useEstado } from '../lib/almacen'
import { MESES } from '../lib/fechas'
import { calcularIndicadores } from '../lib/indicadores'

const porcentaje = (n?: number) => (n === undefined ? 'Sin datos' : `${Math.round(n * 100)}%`)

const ejes = [
  ['Gobernanza', 'Negocios y municipio miran los mismos datos para decidir.'],
  ['Innovación', 'El grupo arma plan, presupuesto y solicitudes en un solo lugar.'],
  ['Tecnología', 'Cada solicitud deja información sobre qué se busca y cuándo.'],
  ['Sostenibilidad', 'El modo Invierno impulsa visitas entre abril y noviembre.'],
  ['Accesibilidad', 'Se puede filtrar por lugares con ingreso sin gradas.'],
]

export function Destino() {
  const { estado, opciones } = useEstado()
  const r = calcularIndicadores(estado.solicitudes, opciones)
  const deEjemplo = estado.solicitudes.filter((s) => s.esEjemplo).length
  const maxMes = Math.max(...r.porMes, 1)
  const maxCategoria = Math.max(...r.porCategoria.map((c) => c.cantidad), 1)

  const alternarEjemplos = () =>
    actualizar((e) => ({
      ...e,
      solicitudes: deEjemplo
        ? e.solicitudes.filter((s) => !s.esEjemplo)
        : [...solicitudesEjemplo, ...e.solicitudes],
    }))

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1>Qué busca la gente en Mollendo</h1>
      <p className="mt-3 max-w-prose text-lg text-suave">
        Información para que negocios y municipio decidan con datos, no solo por intuición.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-4 border-l-4 border-boya bg-white p-4">
        <p className="flex-1 basis-64">
          {deEjemplo > 0
            ? `Incluye ${deEjemplo} solicitudes de ejemplo. No son resultados reales.`
            : 'Solo se muestran las solicitudes hechas en este navegador.'}
        </p>
        <button type="button" onClick={alternarEjemplos} className="boton boton-borde">
          {deEjemplo > 0 ? 'Quitar datos de ejemplo' : 'Ver con datos de ejemplo'}
        </button>
      </div>

      {r.total === 0 ? (
        <p className="mt-8 text-lg">Todavía no hay solicitudes. Envía una desde el plan o carga los datos de ejemplo.</p>
      ) : (
        <>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
            {[
              ['Solicitudes', r.total],
              ['Confirmadas de las respondidas', porcentaje(r.tasaConfirmacion)],
              ['Para abril a noviembre', porcentaje(r.fueraDeVerano)],
              ['Esperando respuesta', r.sinResponder],
            ].map(([nombre, valor]) => (
              <div key={nombre} className="flex flex-col-reverse justify-end">
                <dt className="text-suave">{nombre}</dt>
                <dd className="font-titulo text-4xl font-bold">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            <section>
              <h2>Solicitudes por mes de visita</h2>
              <ol className="mt-5 flex items-end gap-1">
                {r.porMes.map((n, i) => (
                  <li key={MESES[i]} className="flex-1 text-center text-sm">
                    <span className="sr-only">{MESES[i]}: </span>
                    <span>{n || ''}</span>
                    <span className="flex h-40 items-end border-b-2 border-tinta" aria-hidden="true">
                      <span className="w-full rounded-t bg-mar" style={{ height: `${(n / maxMes) * 100}%` }} />
                    </span>
                    <span aria-hidden="true" className="text-xs sm:text-sm">{MESES[i].slice(0, 3)}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section>
              <h2>Qué piden</h2>
              <ul className="mt-5 space-y-3">
                {r.porCategoria.map(({ categoria, cantidad }) => (
                  <li key={categoria} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
                    <span>{categorias[categoria].plural}</span>
                    <span className="h-6" aria-hidden="true">
                      <span className="block h-full rounded-r bg-mar" style={{ width: `${(cantidad / maxCategoria) * 100}%` }} />
                    </span>
                    <span className="font-semibold">{cantidad}</span>
                  </li>
                ))}
              </ul>
              {r.motivos.length > 0 && (
                <>
                  <h3 className="mt-8">Por qué se rechazan</h3>
                  <ul className="mt-2">
                    {r.motivos.map(({ motivo, cantidad }) => <li key={motivo}>{motivo}: {cantidad}</li>)}
                  </ul>
                </>
              )}
            </section>
          </div>
        </>
      )}

      <section className="mt-14">
        <h2>Aporte al Destino Turístico Inteligente</h2>
        <dl className="mt-4 divide-y divide-neblina border-y border-neblina">
          {ejes.map(([eje, aporte]) => (
            <div key={eje} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
              <dt className="font-semibold">{eje}</dt>
              <dd>{aporte}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
