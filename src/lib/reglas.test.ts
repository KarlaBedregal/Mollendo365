import { describe, expect, it } from 'vitest'
import { opciones } from '../data/opciones'
import { planes } from '../data/planes'
import { solicitudesEjemplo } from '../data/solicitudesEjemplo'
import type { Estado, Item } from '../types'
import { desdeISO, fechaDelDia, sabadosDe, temporadaDe } from './fechas'
import { calcularIndicadores } from './indicadores'
import {
  agregarItem,
  cargarItems,
  codificarPlan,
  type Contexto,
  decodificarPlan,
  editarPlan,
  estadoInicial,
  estaDesactualizada,
  quitarItem,
  reemplazarItem,
  responder,
  solicitar,
  solicitarTodo,
  solicitudDe,
} from './plan'
import {
  aplicarAjustes,
  buscarAlternativas,
  cabeElGrupo,
  calcularPresupuesto,
  filtrarOpciones,
} from './reglas'

const hoy = new Date(2026, 11, 18)
const buscar = (id: string) => opciones.find((o) => o.id === id)!
const casa: Item = { opcionId: 'casa-del-puerto', dia: 'sabado' }
const brisa: Item = { opcionId: 'hospedaje-brisa', dia: 'sabado' }

const contexto = (): Contexto => {
  let n = 0
  return { opciones, ahora: '2026-12-18T10:00:00Z', nuevoId: () => `s${++n}` }
}
const conPlan = (...items: Item[]): Estado => items.reduce(agregarItem, estadoInicial(hoy, 'p1'))

describe('fechas', () => {
  it('elige el próximo sábado del mes, pasando de año si hace falta', () => {
    expect(sabadosDe(6, hoy)[0]).toBe('2027-07-03')
    expect(sabadosDe(11, hoy)[0]).toBe('2026-12-19')
    expect(sabadosDe(6, hoy).every((f) => desdeISO(f).getDay() === 6)).toBe(true)
  })

  it('el domingo puede caer en otro mes', () => {
    expect(fechaDelDia('2027-07-31', 'domingo')).toBe('2027-08-01')
  })

  it('el modo Invierno va de abril a noviembre', () => {
    expect(['2027-03-27', '2027-04-03', '2027-11-27', '2027-12-04'].map(temporadaDe)).toEqual([
      'verano', 'invierno', 'invierno', 'verano',
    ])
  })
})

describe('opciones', () => {
  it('el aforo acepta el límite exacto y rechaza uno más', () => {
    expect(cabeElGrupo(buscar('casa-del-puerto'), 6)).toBe(true)
    expect(cabeElGrupo(buscar('casa-del-puerto'), 7)).toBe(false)
  })

  it('fuera del verano oculta lo que es solo de verano', () => {
    const ids = filtrarOpciones(opciones, { temporada: 'invierno' }).map((o) => o.id)
    expect(ids).not.toContain('clase-de-surf')
    expect(ids).toContain('lagunas-de-mejia')
  })

  it('busca sin importar tildes ni mayúsculas', () => {
    expect(filtrarOpciones(opciones, { texto: 'PICANTERIA' }).map((o) => o.id)).toEqual([
      'picanteria-el-muelle',
    ])
  })

  it('no sugiere negocios en pausa ni donde no cabe el grupo', () => {
    const vigentes = aplicarAjustes(opciones, { 'hostal-estacion': { abierto: false } })
    const ids = buscarAlternativas(vigentes, buscar('hospedaje-brisa'), 7, 'invierno')
    expect(ids).toEqual([])
  })
})

describe('presupuesto', () => {
  it('suma precios por persona y por grupo, y avisa lo que no tiene precio', () => {
    const items: Item[] = [
      brisa,
      { opcionId: 'traslado-mejia', dia: 'domingo' },
      { opcionId: 'lagunas-de-mejia', dia: 'domingo' },
    ]
    expect(calcularPresupuesto({ personas: 4, items }, opciones)).toEqual({
      total: 260,
      porPersona: 65,
      sinPrecio: ['lagunas-de-mejia'],
    })
  })
})

describe('solicitudes', () => {
  it('nace como enviada y solo el negocio la confirma', () => {
    const e = solicitar(conPlan(casa), casa, contexto())
    expect(solicitudDe(e, casa)?.estado).toBe('enviada')
    expect(solicitudDe(responder(e, 's1', 'confirmada'), casa)?.estado).toBe('confirmada')
  })

  it('una rechazada no se puede confirmar', () => {
    const e = responder(solicitar(conPlan(casa), casa, contexto()), 's1', 'rechazada')
    expect(() => responder(e, 's1', 'confirmada')).toThrow()
  })

  it('no se envía dos veces ni a lugares públicos', () => {
    const ctx = contexto()
    const inicio = conPlan(casa, { opcionId: 'castillo-forga', dia: 'sabado' })
    const e = solicitarTodo(solicitarTodo(inicio, ctx), ctx)
    expect(e.solicitudes).toHaveLength(1)
  })

  it('no se envía si el grupo no cabe', () => {
    expect(solicitar(editarPlan(conPlan(casa), { personas: 7 }), casa, contexto()).solicitudes).toEqual([])
  })

  it('si cambia el grupo, la confirmación anterior ya no vale y se reenvía', () => {
    const ctx = contexto()
    const confirmada = responder(solicitar(conPlan(casa), casa, ctx), 's1', 'confirmada')
    const cambiado = editarPlan(confirmada, { personas: 5 })
    expect(estaDesactualizada(solicitudDe(cambiado, casa)!, cambiado.itinerario)).toBe(true)
    const reenviado = solicitar(cambiado, casa, ctx)
    expect(reenviado.solicitudes.map((s) => s.estado)).toEqual(['cancelada', 'enviada'])
  })

  it('tras un rechazo se cambia una parte y el resto del plan sigue igual', () => {
    const cafe: Item = { opcionId: 'cafe-neblina', dia: 'sabado' }
    const ctx = contexto()
    const rechazado = responder(solicitarTodo(conPlan(casa, cafe), ctx), 's1', 'rechazada')
    const e = reemplazarItem(rechazado, casa, 'hospedaje-brisa')
    expect(e.itinerario.items).toEqual([brisa, cafe])
    expect(solicitudDe(e, cafe)?.estado).toBe('enviada')
  })

  it('quitar algo del plan cancela su solicitud', () => {
    const e = quitarItem(solicitar(conPlan(casa), casa, contexto()), casa)
    expect(e.solicitudes[0].estado).toBe('cancelada')
  })
})

describe('planes', () => {
  it('los planes sugeridos usan opciones que existen en su temporada', () => {
    for (const plan of planes) {
      for (const { opcionId } of plan.items) {
        const opcion = buscar(opcionId)
        expect(opcion, opcionId).toBeDefined()
        for (const t of plan.temporadas) expect(opcion.temporadas).toContain(t)
      }
    }
  })

  it('el enlace compartido conserva el plan, incluso con tildes', () => {
    const plan = { ...cargarItems(conPlan(), planes[0].items, 'p2').itinerario, organizador: 'Ñusta José' }
    const { organizador, personas, fecha, items } = plan
    expect(decodificarPlan(codificarPlan(plan), opciones)).toEqual({ organizador, personas, fecha, items })
  })

  it('un enlace dañado no rompe la app', () => {
    expect(decodificarPlan('esto-no-es-un-plan', opciones)).toBeUndefined()
    expect(decodificarPlan(btoa('["x",999,"2027-07-03",[["cafe-neblina",0]]]'), opciones)).toBeUndefined()
  })
})

describe('indicadores', () => {
  it('cuenta todas las solicitudes y calcula la tasa sobre las respondidas', () => {
    const r = calcularIndicadores(solicitudesEjemplo, opciones)
    expect(r.porMes.reduce((a, b) => a + b)).toBe(r.total)
    expect(r.tasaConfirmacion).toBeCloseTo(r.confirmadas / (r.confirmadas + r.rechazadas))
  })

  it('sin datos no inventa porcentajes', () => {
    const r = calcularIndicadores([], opciones)
    expect(r.tasaConfirmacion).toBeUndefined()
    expect(r.fueraDeVerano).toBeUndefined()
  })
})
