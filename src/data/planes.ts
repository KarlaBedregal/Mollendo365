import type { Item, Temporada } from '../types'

export interface PlanSugerido {
  id: string
  nombre: string
  descripcion: string
  temporadas: Temporada[]
  items: Item[]
}

export const planes: PlanSugerido[] = [
  {
    id: 'aves-y-neblina',
    nombre: 'Aves y neblina',
    descripcion: 'Historia del puerto el sábado y Lagunas de Mejía el domingo temprano.',
    temporadas: ['invierno', 'verano'],
    items: [
      { opcionId: 'hospedaje-brisa', dia: 'sabado' },
      { opcionId: 'paseo-historico', dia: 'sabado' },
      { opcionId: 'cafe-neblina', dia: 'sabado' },
      { opcionId: 'traslado-mejia', dia: 'domingo' },
      { opcionId: 'lagunas-de-mejia', dia: 'domingo' },
    ],
  },
  {
    id: 'puerto-y-valle',
    nombre: 'Puerto y valle',
    descripcion: 'Casa para el grupo, comida caliente y medio día por el valle de Tambo.',
    temporadas: ['invierno', 'verano'],
    items: [
      { opcionId: 'casa-del-puerto', dia: 'sabado' },
      { opcionId: 'picanteria-el-muelle', dia: 'sabado' },
      { opcionId: 'castillo-forga', dia: 'sabado' },
      { opcionId: 'ruta-valle-tambo', dia: 'domingo' },
    ],
  },
  {
    id: 'arena-y-olas',
    nombre: 'Arena y olas',
    descripcion: 'Surf para principiantes, ceviche y una mañana en Catarindo.',
    temporadas: ['verano'],
    items: [
      { opcionId: 'hospedaje-brisa', dia: 'sabado' },
      { opcionId: 'clase-de-surf', dia: 'sabado' },
      { opcionId: 'cevicheria-la-caleta', dia: 'sabado' },
      { opcionId: 'catarindo', dia: 'domingo' },
    ],
  },
]
