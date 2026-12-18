import type { Dia, Temporada } from '../types'

export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

/** Se usan las partes locales: toISOString() cambiaría el día en algunos husos. */
export function aISO(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

export function desdeISO(iso: string): Date {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

/** Índice del mes, de 0 (enero) a 11 (diciembre). */
export const mesDe = (iso: string) => Number(iso.slice(5, 7)) - 1

/** Verano: diciembre a marzo. El resto del año se trata como modo Invierno. */
export function temporadaDeMes(mes: number): Temporada {
  return mes === 11 || mes <= 2 ? 'verano' : 'invierno'
}

export const temporadaDe = (iso: string) => temporadaDeMes(mesDe(iso))

/** Próximos sábados del mes elegido, después de hoy. */
export function sabadosDe(mes: number, hoy: Date): string[] {
  const buscar = (anio: number) => {
    const lista: string[] = []
    const fecha = new Date(anio, mes, 1)
    while (fecha.getMonth() === mes) {
      if (fecha.getDay() === 6 && fecha > hoy) lista.push(aISO(fecha))
      fecha.setDate(fecha.getDate() + 1)
    }
    return lista
  }
  const esteAnio = buscar(hoy.getFullYear())
  return esteAnio.length > 0 ? esteAnio : buscar(hoy.getFullYear() + 1)
}

export function fechaDelDia(sabado: string, dia: Dia): string {
  if (dia === 'sabado') return sabado
  const fecha = desdeISO(sabado)
  fecha.setDate(fecha.getDate() + 1)
  return aISO(fecha)
}

export function textoFecha(iso: string, conDia = true): string {
  return new Intl.DateTimeFormat('es-PE', {
    weekday: conDia ? 'long' : undefined,
    day: 'numeric',
    month: 'long',
  }).format(desdeISO(iso))
}

export const soles = (monto: number) =>
  `S/ ${monto.toLocaleString('es-PE', { maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(monto) ? 0 : 2 })}`
