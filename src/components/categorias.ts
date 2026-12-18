import type { Categoria } from '../types'

interface DatosCategoria {
  nombre: string
  plural: string
  color: string
  /** Trazo del ícono en una cuadrícula de 24 × 24. */
  trazo: string
}

export const categorias: Record<Categoria, DatosCategoria> = {
  hospedaje: {
    nombre: 'Hospedaje',
    plural: 'Hospedajes',
    color: 'var(--color-hospedaje)',
    trazo: 'M3 18v-12M3 15h18v3M21 15v-2a4 4 0 0 0-4-4h-6v6M7 9.5a1.5 1.5 0 1 0 .01 3a1.5 1.5 0 1 0 0-3',
  },
  comida: {
    nombre: 'Comida',
    plural: 'Comida',
    color: 'var(--color-comida)',
    trazo: 'M6 3v6a3 3 0 0 0 6 0V3M9 3v18M18 21v-8M18 13c-2 0-3-2-3-5s1.500-5 3-5z',
  },
  actividad: {
    nombre: 'Actividad',
    plural: 'Actividades',
    color: 'var(--color-actividad)',
    trazo: 'M12 3a9 9 0 1 0 .01 0M15.500 8.500l-2 5l-5 2l2-5z',
  },
  lugar: {
    nombre: 'Lugar',
    plural: 'Lugares',
    color: 'var(--color-lugar)',
    trazo: 'M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11zM12 7.500a2.500 2.500 0 1 0 .01 0',
  },
  transporte: {
    nombre: 'Transporte',
    plural: 'Transporte',
    color: 'var(--color-transporte)',
    trazo: 'M4 17V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10zM4 11h16M7 17v2M17 17v2M7.500 14h1M15.500 14h1',
  },
}

export const ordenCategorias = Object.keys(categorias) as Categoria[]

export const svgIcono = (categoria: Categoria) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${categorias[categoria].trazo}"/></svg>`
