import { useMemo, useSyncExternalStore } from 'react'
import { opciones as opcionesBase } from '../data/opciones'
import type { Estado } from '../types'
import { type Contexto, estadoInicial } from './plan'
import { aplicarAjustes } from './reglas'

// Único módulo que toca localStorage.

const CLAVE = 'mollendo365'

export const nuevoId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

const crearInicial = () => estadoInicial(new Date(), nuevoId())

type Registro = Record<string, unknown>

const esRegistro = (d: unknown): d is Registro =>
  typeof d === 'object' && d !== null && !Array.isArray(d)
const esFecha = (d: unknown) => typeof d === 'string' && /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(d)
const esGrupo = (d: unknown) => Number.isInteger(d) && Number(d) >= 1
const esDia = (d: unknown) => d === 'sabado' || d === 'domingo'
const estados = ['enviada', 'confirmada', 'rechazada', 'cancelada']

/** Datos dañados o de otra versión se descartan completos: es mejor empezar de cero que fallar. */
function esEstado(dato: unknown): dato is Estado {
  if (!esRegistro(dato) || dato.version !== 1) return false
  const { itinerario: plan, solicitudes, ajustes } = dato
  return (
    esRegistro(plan) &&
    typeof plan.id === 'string' &&
    typeof plan.organizador === 'string' &&
    esGrupo(plan.personas) &&
    esFecha(plan.fecha) &&
    Array.isArray(plan.items) &&
    plan.items.every((i) => esRegistro(i) && typeof i.opcionId === 'string' && esDia(i.dia)) &&
    Array.isArray(solicitudes) &&
    solicitudes.every(
      (s) =>
        esRegistro(s) &&
        typeof s.id === 'string' &&
        typeof s.opcionId === 'string' &&
        esDia(s.dia) &&
        esGrupo(s.personas) &&
        esFecha(s.fecha) &&
        estados.includes(String(s.estado)),
    ) &&
    esRegistro(ajustes) &&
    Object.values(ajustes).every(esRegistro)
  )
}

function leerGuardado(): Estado | undefined {
  try {
    const dato: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    return esEstado(dato) ? dato : undefined
  } catch {
    return undefined
  }
}

let estado = leerGuardado() ?? crearInicial()
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach((f) => f())

function guardar(nuevo: Estado) {
  estado = nuevo
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevo))
  } catch {
    // Sin almacenamiento, la demo sigue funcionando hasta recargar la página.
  }
  avisar()
}

// Otra pestaña cambió los datos: así el visitante ve la respuesta del negocio.
window.addEventListener('storage', (e) => {
  if (e.key !== CLAVE && e.key !== null) return
  estado = leerGuardado() ?? crearInicial()
  avisar()
})

/** Parte de lo último guardado, para no pisar cambios de otra pestaña. */
export function actualizar(cambio: (actual: Estado, ctx: Contexto) => Estado) {
  const actual = leerGuardado() ?? estado
  guardar(
    cambio(actual, {
      opciones: aplicarAjustes(opcionesBase, actual.ajustes),
      ahora: new Date().toISOString(),
      nuevoId,
    }),
  )
}

export const reiniciar = () => guardar(crearInicial())

export function useEstado() {
  const actual = useSyncExternalStore(
    (f) => {
      oyentes.add(f)
      return () => oyentes.delete(f)
    },
    () => estado,
  )
  const opciones = useMemo(() => aplicarAjustes(opcionesBase, actual.ajustes), [actual.ajustes])
  return { estado: actual, plan: actual.itinerario, opciones }
}
