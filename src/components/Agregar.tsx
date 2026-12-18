import { actualizar, useEstado } from '../lib/almacen'
import { agregarItem, quitarItem } from '../lib/plan'
import type { Dia, Opcion } from '../types'
import { useAviso } from './Avisos'

const dias: { dia: Dia; texto: string }[] = [
  { dia: 'sabado', texto: 'Sábado' },
  { dia: 'domingo', texto: 'Domingo' },
]

/** Botones para poner una opción en el sábado o el domingo del plan. */
export function Agregar({ opcion }: { opcion: Opcion }) {
  const { plan } = useEstado()
  const avisar = useAviso()
  return (
    <div role="group" aria-label={`Agregar ${opcion.nombre} al plan`} className="flex gap-2">
      {dias.map(({ dia, texto }) => {
        const item = { opcionId: opcion.id, dia }
        const puesto = plan.items.some((i) => i.opcionId === opcion.id && i.dia === dia)
        return (
          <button
            key={dia}
            type="button"
            aria-pressed={puesto}
            onClick={() => {
              actualizar((e) => (puesto ? quitarItem(e, item) : agregarItem(e, item)))
              avisar(puesto ? `Quitado del ${texto.toLowerCase()}` : `Agregado al ${texto.toLowerCase()}`)
            }}
            className={`boton ${puesto ? 'bg-tinta text-white' : 'boton-borde'}`}
          >
            <span aria-hidden="true">{puesto ? '✓' : '+'}</span>
            {texto}
          </button>
        )
      })}
    </div>
  )
}
