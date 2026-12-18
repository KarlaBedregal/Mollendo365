import { describe, expect, it } from 'vitest'
import { opciones } from '../data/opciones'
import type { Itinerario, Solicitud } from '../types'
import {
  buscarAlternativas,
  cabeElGrupo,
  calcularPresupuesto,
  cambiarEstado,
  filtrarOpciones,
} from './reglas'

const buscar = (id: string) => opciones.find((o) => o.id === id)!

const solicitud: Solicitud = {
  id: 's1',
  itinerarioId: 'i1',
  opcionId: 'hospedaje-brisa',
  solicitante: 'Grupo de prueba',
  fecha: '2027-07-10',
  personas: 4,
  estado: 'enviada',
  creadaEn: '2027-07-01T10:00:00Z',
}

const itinerario: Itinerario = {
  id: 'i1',
  nombre: 'Fin de semana',
  personas: 4,
  fecha: '2027-07-10',
  items: [
    { opcionId: 'hospedaje-brisa', dia: 'sabado', cantidad: 1 },
    { opcionId: 'traslado-mejia', dia: 'domingo', cantidad: 1 },
    { opcionId: 'lagunas-de-mejia', dia: 'domingo', cantidad: 1 },
  ],
}

describe('solicitudes', () => {
  it('el negocio puede confirmar una solicitud enviada', () => {
    expect(cambiarEstado(solicitud, 'confirmada').estado).toBe('confirmada')
  })

  it('una solicitud rechazada no se puede confirmar', () => {
    const rechazada = cambiarEstado(solicitud, 'rechazada')
    expect(() => cambiarEstado(rechazada, 'confirmada')).toThrow()
  })
})

describe('aforo', () => {
  it('acepta el límite exacto y rechaza uno más', () => {
    expect(cabeElGrupo(buscar('casa-del-puerto'), 6)).toBe(true)
    expect(cabeElGrupo(buscar('casa-del-puerto'), 7)).toBe(false)
  })

  it('sugiere alternativas donde entra el grupo', () => {
    const ids = buscarAlternativas(opciones, buscar('casa-del-puerto'), 7, 'invierno').map((o) => o.id)
    expect(ids).toEqual(['hospedaje-brisa'])
  })
})

describe('modo Invierno', () => {
  it('oculta lo que es solo de verano', () => {
    const ids = filtrarOpciones(opciones, { temporada: 'invierno' }).map((o) => o.id)
    expect(ids).not.toContain('clase-de-surf')
    expect(ids).toContain('lagunas-de-mejia')
  })
})

describe('presupuesto', () => {
  it('suma precios por persona y por grupo, y avisa lo que no tiene precio', () => {
    expect(calcularPresupuesto(itinerario, opciones)).toEqual({
      total: 260,
      porPersona: 65,
      sinPrecio: ['lagunas-de-mejia'],
    })
  })

  it('no acepta grupos vacíos', () => {
    expect(() => calcularPresupuesto({ ...itinerario, personas: 0 }, opciones)).toThrow()
  })
})
