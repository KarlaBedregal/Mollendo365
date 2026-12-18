import { Link, useNavigate } from 'react-router'
import { colorCielo, Escena } from '../components/Escena'
import { Icono } from '../components/comunes'
import { Meses } from '../components/Meses'
import { planes } from '../data/planes'
import { actualizar, useEstado } from '../lib/almacen'
import { mesDe, soles, temporadaDe } from '../lib/fechas'
import { cargarItems } from '../lib/plan'
import { calcularPresupuesto } from '../lib/reglas'

export function Inicio() {
  const { plan, opciones } = useEstado()
  const ir = useNavigate()
  const sugeridos = planes.filter((p) => p.temporadas.includes(temporadaDe(plan.fecha)))

  return (
    <>
      <section className="relative overflow-hidden transition-colors duration-500" style={{ background: colorCielo(mesDe(plan.fecha)) }}>
        <Escena mes={mesDe(plan.fecha)} />
        <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-72 md:pt-14 md:pb-72">
          <h1 className="max-w-[13ch] text-[clamp(2.5rem,7vw,4.5rem)]">Mollendo no cierra en marzo</h1>
          <p className="mt-4 max-w-md text-lg font-medium">
            Arma un fin de semana con tu grupo y mira cuánto gastará cada uno.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section className="relative -mt-16 rounded-lg bg-white p-5 shadow-lg md:p-6">
          <Meses />
          <Link to="/explorar" className="boton boton-principal mt-5 w-full sm:w-auto">
            Explorar qué hacer
          </Link>
        </section>

        <section className="py-14">
          <h2 className="text-3xl">Planes para empezar</h2>
          <p className="mt-2 text-suave">
            Precios referenciales para {plan.personas} {plan.personas === 1 ? 'persona' : 'personas'}. Luego cambias lo que quieras.
          </p>
          <ul className="mt-6 divide-y-2 divide-neblina border-y-2 border-neblina">
            {sugeridos.map((p) => {
              const { porPersona } = calcularPresupuesto({ personas: plan.personas, items: p.items }, opciones)
              return (
                <li key={p.id} className="grid gap-4 py-6 md:grid-cols-[1fr_auto_auto] md:items-center md:gap-8">
                  <div>
                    <h3 className="text-2xl">{p.nombre}</h3>
                    <p className="mt-1 max-w-prose text-suave">{p.descripcion}</p>
                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      {p.items.map(({ opcionId }) => {
                        const o = opciones.find((x) => x.id === opcionId)
                        return (
                          o && (
                            <li key={opcionId} className="flex items-center gap-1">
                              <Icono categoria={o.categoria} className="size-4" /> {o.nombre}
                            </li>
                          )
                        )
                      })}
                    </ul>
                  </div>
                  <p>
                    <span className="font-titulo text-3xl font-bold">{soles(porPersona)}</span>
                    <span className="block text-sm text-suave">por persona</span>
                  </p>
                  <button
                    type="button"
                    className="boton boton-borde"
                    onClick={() => {
                      const pisa = plan.items.length > 0
                      if (pisa && !window.confirm('Se reemplazará tu plan actual y se cancelarán sus solicitudes. ¿Continuar?')) return
                      actualizar((e, ctx) => cargarItems(e, p.items, ctx.nuevoId()))
                      ir('/plan')
                    }}
                  >
                    Usar este plan
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </>
  )
}
