import type {
  Ajuste,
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
export function cambiarEstado(
  solicitud: Solicitud,
  nuevo: EstadoSolicitud,
  motivo?: string,
): Solicitud {
  if (!transiciones[solicitud.estado].includes(nuevo)) {
    throw new Error(`No se puede pasar de "${solicitud.estado}" a "${nuevo}"`)
  }
  return { ...solicitud, estado: nuevo, motivo }
}

/** Une los datos base con lo que cada negocio cambió desde su panel. */
export function aplicarAjustes(opciones: Opcion[], ajustes: Record<string, Ajuste>): Opcion[] {
  return opciones.map((o) => {
    const ajuste = ajustes[o.id]
    if (!ajuste) return o
    return {
      ...o,
      precio: o.precio && { ...o.precio, monto: ajuste.monto ?? o.precio.monto },
      aforo: ajuste.aforo ?? o.aforo,
      abierto: ajuste.abierto ?? o.abierto,
    }
  })
}

/** Si el aforo no se conoce, no se bloquea: lo decide el negocio al responder. */
export function cabeElGrupo(opcion: Opcion, personas: number): boolean {
  return opcion.aforo === undefined || personas <= opcion.aforo
}

/** Razones por las que una opción no funciona para este grupo y fecha. */
export function problemasDe(opcion: Opcion, personas: number, temporada: Temporada): string[] {
  const problemas: string[] = []
  if (!opcion.temporadas.includes(temporada)) {
    problemas.push(temporada === 'invierno' ? 'Solo funciona en verano' : 'No funciona en verano')
  }
  if (!cabeElGrupo(opcion, personas)) problemas.push(`Recibe hasta ${opcion.aforo} personas`)
  if (opcion.abierto === false) problemas.push('No recibe solicitudes por ahora')
  return problemas
}

export interface Filtros {
  temporada?: Temporada
  categoria?: Categoria
  personas?: number
  accesible?: boolean
  texto?: string
}

const normalizar = (t: string) =>
  t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

export function filtrarOpciones(opciones: Opcion[], filtros: Filtros): Opcion[] {
  const texto = normalizar(filtros.texto ?? '')
  return opciones.filter(
    (o) =>
      (!filtros.temporada || o.temporadas.includes(filtros.temporada)) &&
      (!filtros.categoria || o.categoria === filtros.categoria) &&
      (!filtros.personas || cabeElGrupo(o, filtros.personas)) &&
      (!filtros.accesible || o.accesible === true) &&
      (!texto || normalizar(`${o.nombre} ${o.descripcion}`).includes(texto)),
  )
}

/** Otras opciones de la misma categoría que pueden recibir al grupo. */
export function buscarAlternativas(
  opciones: Opcion[],
  original: Opcion,
  personas: number,
  temporada: Temporada,
): Opcion[] {
  return opciones.filter(
    (o) =>
      o.id !== original.id &&
      o.categoria === original.categoria &&
      o.recibeSolicitudes &&
      problemasDe(o, personas, temporada).length === 0,
  )
}

export function costoPara(opcion: Opcion, personas: number): number | undefined {
  if (!opcion.precio) return undefined
  return opcion.precio.monto * (opcion.precio.por === 'persona' ? personas : 1)
}

export interface Presupuesto {
  total: number
  porPersona: number
  /** Opciones sin precio conocido: avisar que el total no las incluye. */
  sinPrecio: string[]
}

export function calcularPresupuesto(
  itinerario: Pick<Itinerario, 'personas' | 'items'>,
  opciones: Opcion[],
): Presupuesto {
  const { personas, items } = itinerario
  if (!Number.isInteger(personas) || personas < 1) {
    throw new Error('El grupo debe tener al menos una persona')
  }
  let total = 0
  const sinPrecio: string[] = []
  for (const item of items) {
    const opcion = opciones.find((o) => o.id === item.opcionId)
    const costo = opcion && costoPara(opcion, personas)
    if (costo === undefined) sinPrecio.push(item.opcionId)
    else total += costo
  }
  return { total, porPersona: total / personas, sinPrecio }
}
