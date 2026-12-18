import { actualizar, useEstado } from '../lib/almacen'
import { MESES, mesDe, sabadosDe, temporadaDeMes } from '../lib/fechas'
import { editarPlan } from '../lib/plan'

/** Los doce meses: elegir uno cambia la fecha del plan y lo que se ofrece. */
export function Meses() {
  const { plan } = useEstado()
  const elegido = mesDe(plan.fecha)
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">¿En qué mes viajan?</legend>
      <div className="grid grid-cols-6 overflow-hidden rounded-md border-2 border-tinta md:grid-cols-12">
        {MESES.map((nombre, mes) => {
          const activo = mes === elegido
          const fondo = activo
            ? 'bg-boya font-bold'
            : temporadaDeMes(mes) === 'verano'
              ? 'bg-white hover:bg-espuma'
              : 'bg-neblina hover:bg-white'
          return (
            <button
              key={nombre}
              type="button"
              aria-pressed={activo}
              aria-label={nombre}
              onClick={() => {
                if (!activo) actualizar((e) => editarPlan(e, { fecha: sabadosDe(mes, new Date())[0] }))
              }}
              className={`min-h-12 ${fondo}`}
            >
              {nombre.slice(0, 3)}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-sm">
        {temporadaDeMes(elegido) === 'invierno'
          ? 'Modo Invierno: solo ves lo que funciona fuera del verano.'
          : 'Temporada de verano: hay más visitantes, pide con anticipación.'}
      </p>
    </fieldset>
  )
}
