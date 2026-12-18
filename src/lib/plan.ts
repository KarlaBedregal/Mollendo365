import type { Dia, Estado, Item, Itinerario, Opcion, Solicitud } from '../types'
import { fechaDelDia, sabadosDe, temporadaDe } from './fechas'
import { cambiarEstado, problemasDe } from './reglas'

// Todas las funciones reciben un estado y devuelven uno nuevo, sin efectos.

export const PERSONAS_MAX = 30
const JULIO = 6

export function estadoInicial(hoy: Date, id: string): Estado {
  return {
    version: 1,
    itinerario: { id, organizador: '', personas: 4, fecha: sabadosDe(JULIO, hoy)[0], items: [] },
    solicitudes: [],
    ajustes: {},
  }
}

const mismoItem = (a: Item, b: Item) => a.opcionId === b.opcionId && a.dia === b.dia
const estaActiva = (s: Solicitud) => s.estado === 'enviada' || s.estado === 'confirmada'

/** Última solicitud de una parte del plan, sin contar las canceladas. */
export function solicitudDe(estado: Estado, item: Item): Solicitud | undefined {
  return estado.solicitudes.findLast(
    (s) => s.itinerarioId === estado.itinerario.id && mismoItem(s, item) && s.estado !== 'cancelada',
  )
}

/** El plan cambió después de enviar la solicitud: el negocio respondió otra cosa. */
export function estaDesactualizada(s: Solicitud, plan: Itinerario): boolean {
  return s.personas !== plan.personas || s.fecha !== fechaDelDia(plan.fecha, s.dia)
}

export function editarPlan(
  estado: Estado,
  cambios: Partial<Pick<Itinerario, 'organizador' | 'personas' | 'tope' | 'fecha'>>,
): Estado {
  const itinerario = { ...estado.itinerario, ...cambios }
  itinerario.personas = Math.min(PERSONAS_MAX, Math.max(1, Math.round(itinerario.personas) || 1))
  return { ...estado, itinerario }
}

export function agregarItem(estado: Estado, item: Item): Estado {
  if (estado.itinerario.items.some((i) => mismoItem(i, item))) return estado
  return {
    ...estado,
    itinerario: { ...estado.itinerario, items: [...estado.itinerario.items, item] },
  }
}

function cancelarActivas(estado: Estado, coincide: (s: Solicitud) => boolean): Solicitud[] {
  return estado.solicitudes.map((s) =>
    s.itinerarioId === estado.itinerario.id && estaActiva(s) && coincide(s)
      ? cambiarEstado(s, 'cancelada')
      : s,
  )
}

/** Al quitar algo del plan también se cancela su solicitud. */
export function quitarItem(estado: Estado, item: Item): Estado {
  return {
    ...estado,
    solicitudes: cancelarActivas(estado, (s) => mismoItem(s, item)),
    itinerario: {
      ...estado.itinerario,
      items: estado.itinerario.items.filter((i) => !mismoItem(i, item)),
    },
  }
}

/** Cambia solo una parte y conserva el resto del plan en su lugar. */
export function reemplazarItem(estado: Estado, item: Item, nuevaOpcionId: string): Estado {
  const nuevo: Item = { opcionId: nuevaOpcionId, dia: item.dia }
  const sinActual = quitarItem(estado, item)
  if (sinActual.itinerario.items.some((i) => mismoItem(i, nuevo))) return sinActual
  return {
    ...sinActual,
    itinerario: {
      ...estado.itinerario,
      items: estado.itinerario.items.map((i) => (mismoItem(i, item) ? nuevo : i)),
    },
  }
}

export function cargarItems(estado: Estado, items: Item[], nuevoId: string): Estado {
  return {
    ...estado,
    solicitudes: cancelarActivas(estado, () => true),
    itinerario: { ...estado.itinerario, id: nuevoId, items: [...items] },
  }
}

export interface Contexto {
  opciones: Opcion[]
  ahora: string
  nuevoId: () => string
}

/** ¿Se puede enviar una solicitud nueva por esta parte del plan? */
export function sePuedeSolicitar(estado: Estado, item: Item, opciones: Opcion[]): boolean {
  const opcion = opciones.find((o) => o.id === item.opcionId)
  if (!opcion?.recibeSolicitudes) return false
  const { personas, fecha } = estado.itinerario
  if (problemasDe(opcion, personas, temporadaDe(fecha)).length > 0) return false
  const actual = solicitudDe(estado, item)
  return !actual || estaDesactualizada(actual, estado.itinerario)
}

/** Toda solicitud nace como "enviada": solo el negocio puede confirmarla. */
export function solicitar(estado: Estado, item: Item, ctx: Contexto): Estado {
  if (!sePuedeSolicitar(estado, item, ctx.opciones)) return estado
  const { itinerario } = estado
  const nueva: Solicitud = {
    id: ctx.nuevoId(),
    itinerarioId: itinerario.id,
    opcionId: item.opcionId,
    dia: item.dia,
    solicitante: itinerario.organizador.trim() || 'Grupo sin nombre',
    fecha: fechaDelDia(itinerario.fecha, item.dia),
    personas: itinerario.personas,
    estado: 'enviada',
    creadaEn: ctx.ahora,
  }
  return {
    ...estado,
    solicitudes: [...cancelarActivas(estado, (s) => mismoItem(s, item)), nueva],
  }
}

export function solicitarTodo(estado: Estado, ctx: Contexto): Estado {
  return estado.itinerario.items.reduce((e, item) => solicitar(e, item, ctx), estado)
}

export function responder(
  estado: Estado,
  id: string,
  respuesta: 'confirmada' | 'rechazada' | 'cancelada',
  motivo?: string,
): Estado {
  return {
    ...estado,
    solicitudes: estado.solicitudes.map((s) =>
      s.id === id ? cambiarEstado(s, respuesta, motivo) : s,
    ),
  }
}

// Enlace para compartir: el plan viaja dentro de la dirección, sin servidor.

export interface PlanCompartido {
  organizador: string
  personas: number
  fecha: string
  items: Item[]
}

export function codificarPlan(plan: Itinerario): string {
  const datos = [plan.organizador.slice(0, 40), plan.personas, plan.fecha, plan.items.map((i) => [i.opcionId, i.dia === 'sabado' ? 0 : 1])]
  const bytes = new TextEncoder().encode(JSON.stringify(datos))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

/** El enlace puede venir dañado o editado: se valida todo antes de usarlo. */
export function decodificarPlan(codigo: string, opciones: Opcion[]): PlanCompartido | undefined {
  try {
    const binario = atob(codigo.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0))
    const datos: unknown = JSON.parse(new TextDecoder().decode(bytes))
    if (!Array.isArray(datos)) return undefined
    const [organizador, personas, fecha, filas] = datos as unknown[]
    if (typeof organizador !== 'string' || typeof fecha !== 'string' || !Array.isArray(filas)) return undefined
    if (typeof personas !== 'number' || !Number.isInteger(personas) || personas < 1 || personas > PERSONAS_MAX) return undefined
    if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(fecha)) return undefined
    const items: Item[] = []
    for (const fila of filas as unknown[]) {
      if (!Array.isArray(fila)) return undefined
      const [opcionId, dia] = fila as unknown[]
      const existe = opciones.some((o) => o.id === opcionId)
      const nuevo: Item = { opcionId: String(opcionId), dia: (dia === 1 ? 'domingo' : 'sabado') as Dia }
      if (existe && !items.some((i) => mismoItem(i, nuevo))) items.push(nuevo)
    }
    if (items.length === 0) return undefined
    return { organizador: organizador.slice(0, 40), personas, fecha, items }
  } catch {
    return undefined
  }
}
