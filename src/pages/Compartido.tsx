import { useNavigate, useParams } from 'react-router'
import { Estampa, textoPrecio, Vacio } from '../components/comunes'
import { actualizar, useEstado } from '../lib/almacen'
import { soles, textoFecha } from '../lib/fechas'
import { cargarItems, decodificarPlan, editarPlan } from '../lib/plan'
import { calcularPresupuesto } from '../lib/reglas'

export function Compartido() {
  const { codigo = '' } = useParams()
  const { plan: actual, opciones } = useEstado()
  const ir = useNavigate()
  const plan = decodificarPlan(codigo, opciones)

  if (!plan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Vacio titulo="Este enlace está incompleto" ruta="/explorar" accion="Armar un plan nuevo">
          Pide que te lo envíen otra vez, o empieza tu propio plan.
        </Vacio>
      </div>
    )
  }

  const { total, porPersona } = calcularPresupuesto(plan, opciones)

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1>{plan.organizador ? `${plan.organizador} propone este plan` : 'Te compartieron este plan'}</h1>
      <p className="mt-3 text-lg">
        {textoFecha(plan.fecha)}, {plan.personas} {plan.personas === 1 ? 'persona' : 'personas'}
      </p>
      <p className="mt-6">
        <span className="font-titulo text-5xl font-bold">{soles(Math.round(porPersona * 100) / 100)}</span> por persona
        <span className="block text-suave">{soles(total)} en total, precios referenciales</span>
      </p>
      <ul className="mt-6 space-y-2">
        {plan.items.map((i) => {
          const o = opciones.find((x) => x.id === i.opcionId)!
          return (
            <li key={`${i.opcionId}-${i.dia}`} className="flex overflow-hidden rounded-md bg-white">
              <Estampa categoria={o.categoria} className="w-14" />
              <div className="p-3">
                <p className="font-semibold">{o.nombre}</p>
                <p className="text-suave">{i.dia === 'sabado' ? 'Sábado' : 'Domingo'}. {textoPrecio(o)}</p>
              </div>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        className="boton boton-principal mt-6"
        onClick={() => {
          if (actual.items.length > 0 && !window.confirm('Se reemplazará tu plan actual y se cancelarán sus solicitudes. ¿Continuar?')) return
          const { items, ...datos } = plan
          actualizar((e, ctx) => editarPlan(cargarItems(e, items, ctx.nuevoId()), datos))
          ir('/plan')
        }}
      >
        Usar este plan
      </button>
    </div>
  )
}
