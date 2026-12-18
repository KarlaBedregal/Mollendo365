import type { Categoria, Opcion, Solicitud } from '../types'
import { mesDe, temporadaDe } from './fechas'

export interface Indicadores {
  total: number
  confirmadas: number
  sinResponder: number
  rechazadas: number
  /** Confirmadas entre respondidas. Sin respuestas no hay tasa. */
  tasaConfirmacion?: number
  /** Parte de las solicitudes que cae entre abril y noviembre. */
  fueraDeVerano?: number
  porMes: number[]
  porCategoria: { categoria: Categoria; cantidad: number }[]
  motivos: { motivo: string; cantidad: number }[]
}

const contar = <T,>(lista: T[]) => {
  const mapa = new Map<T, number>()
  for (const x of lista) mapa.set(x, (mapa.get(x) ?? 0) + 1)
  return [...mapa].sort((a, b) => b[1] - a[1])
}

export function calcularIndicadores(solicitudes: Solicitud[], opciones: Opcion[]): Indicadores {
  const con = (estado: Solicitud['estado']) => solicitudes.filter((s) => s.estado === estado)
  const total = solicitudes.length
  const confirmadas = con('confirmada').length
  const rechazadas = con('rechazada')
  const respondidas = confirmadas + rechazadas.length

  const porMes = Array<number>(12).fill(0)
  for (const s of solicitudes) porMes[mesDe(s.fecha)] += 1

  const categorias = solicitudes.flatMap(
    (s) => opciones.find((o) => o.id === s.opcionId)?.categoria ?? [],
  )

  return {
    total,
    confirmadas,
    sinResponder: con('enviada').length,
    rechazadas: rechazadas.length,
    tasaConfirmacion: respondidas ? confirmadas / respondidas : undefined,
    fueraDeVerano: total
      ? solicitudes.filter((s) => temporadaDe(s.fecha) === 'invierno').length / total
      : undefined,
    porMes,
    porCategoria: contar(categorias).map(([categoria, cantidad]) => ({ categoria, cantidad })),
    motivos: contar(rechazadas.map((s) => s.motivo ?? 'Sin motivo')).map(([motivo, cantidad]) => ({
      motivo,
      cantidad,
    })),
  }
}
