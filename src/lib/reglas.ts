import type {
  Categoria,
  EstadoSolicitud,
  Itinerario,
  Opcion,
  Solicitud,
  Temporada,
} from '../types'

const transiciones: Record<EstadoSolicitud, EstadoSolicitud[]> = {
  enviada: ['confirmada', 'rechazada', 'cancelada'],
  confirmada: ['cancelada'],
  rechazada: [],
  cancelada: [],
}

/** Única forma permitida de cambiar el estado de una solicitud. */
export function cambiarEstado(solicitud: Solicitud, nuevo: EstadoSolicitud): Solicitud {
  if (!transiciones[solicitud.estado].includes(nuevo)) {
    throw new Error(`No se puede pasar de "${solicitud.estado}" a "${nuevo}"`)
  }
  return { ...solicitud, estado: nuevo }
}

/** Si el aforo no se conoce, no se bloquea: lo decide el negocio al responder. */
export function cabeElGrupo(opcion: Opcion, personas: number): boolean {
  return opcion.aforo === undefined || personas <= opcion.aforo
}

export function filtrarOpciones(
  opciones: Opcion[],
  filtros: { temporada?: Temporada; categoria?: Categoria },
): Opcion[] {
  return opciones.filter(
    (o) =>
      (!filtros.temporada || o.temporadas.includes(filtros.temporada)) &&
      (!filtros.categoria || o.categoria === filtros.categoria),
  )
}

/** Otras opciones de la misma categoría que pueden recibir al grupo. */
export function buscarAlternativas(
  opciones: Opcion[],
  original: Opcion,
  personas: number,
  temporada: Temporada,
): Opcion[] {
  return filtrarOpciones(opciones, { temporada, categoria: original.categoria }).filter(
    (o) => o.id !== original.id && cabeElGrupo(o, personas),
  )
}

export interface Presupuesto {
  total: number
  porPersona: number
  /** Opciones sin precio conocido: avisar que el total no las incluye. */
  sinPrecio: string[]
}

export function calcularPresupuesto(itinerario: Itinerario, opciones: Opcion[]): Presupuesto {
  const { personas, items } = itinerario
  if (!Number.isInteger(personas) || personas < 1) {
    throw new Error('El grupo debe tener al menos una persona')
  }

  let total = 0
  const sinPrecio: string[] = []
  for (const item of items) {
    const opcion = opciones.find((o) => o.id === item.opcionId)
    if (!opcion?.precio) {
      sinPrecio.push(item.opcionId)
      continue
    }
    const { monto, por } = opcion.precio
    total += monto * item.cantidad * (por === 'persona' ? personas : 1)
  }
  return { total, porPersona: total / personas, sinPrecio }
}
