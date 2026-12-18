import { useState } from 'react'
import { Link } from 'react-router'
import { useAviso } from '../components/Avisos'
import { Estampa, EstadoDeSolicitud, Vacio } from '../components/comunes'
import { actualizar, useEstado } from '../lib/almacen'
import { fechaDelDia, mesDe, MESES, sabadosDe, soles, temporadaDe, textoFecha } from '../lib/fechas'
import {
  codificarPlan,
  editarPlan,
  PERSONAS_MAX,
  quitarItem,
  reemplazarItem,
  sePuedeSolicitar,
  solicitar,
  solicitarTodo,
  solicitudDe,
} from '../lib/plan'
import { buscarAlternativas, calcularPresupuesto, costoPara, problemasDe } from '../lib/reglas'
import type { Dia, Item } from '../types'

const dias: Dia[] = ['sabado', 'domingo']

export function MiPlan() {
  const { estado, plan, opciones } = useEstado()
  const avisar = useAviso()
  const [enlace, setEnlace] = useState('')
  const temporada = temporadaDe(plan.fecha)
  const { total, porPersona, sinPrecio } = calcularPresupuesto(plan, opciones)
  const porEnviar = plan.items.filter((i) => sePuedeSolicitar(estado, i, opciones)).length
  const sobra = plan.tope === undefined ? undefined : plan.tope - porPersona

  if (plan.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="mb-6">Nuestro plan</h1>
        <Vacio titulo="Aún no agregas nada" ruta="/explorar" accion="Explorar qué hacer">
          Elige dónde dormir, qué comer y qué hacer. Aquí verás el gasto del grupo.
        </Vacio>
      </div>
    )
  }

  const compartir = async () => {
    const url = `${location.href.split('#')[0]}#/compartido/${codificarPlan(plan)}`
    setEnlace(url)
    try {
      await navigator.clipboard.writeText(url)
      avisar('Enlace copiado')
    } catch {
      avisar('Copia el enlace que aparece abajo')
    }
  }

  const fila = (item: Item) => {
    const o = opciones.find((x) => x.id === item.opcionId)
    if (!o) return null
    const problemas = problemasDe(o, plan.personas, temporada)
    const solicitud = solicitudDe(estado, item)
    const costo = costoPara(o, plan.personas)
    const alternativas =
      o.recibeSolicitudes && (problemas.length > 0 || solicitud?.estado === 'rechazada')
        ? buscarAlternativas(opciones, o, plan.personas, temporada)
        : []
    return (
      <li key={item.opcionId} className="flex overflow-hidden rounded-md bg-white">
        <Estampa categoria={o.categoria} className="w-14" />
        <div className="min-w-0 flex-1 p-4">
          <div className="flex justify-between gap-4">
            <h3><Link to={`/opcion/${o.id}`} className="hover:underline">{o.nombre}</Link></h3>
            <p className="shrink-0 font-semibold">{costo === undefined ? 'Por confirmar' : soles(costo)}</p>
          </div>
          {problemas.length > 0 && <p className="mt-1 font-semibold text-no">{problemas.join('. ')}</p>}
          <div className="mt-1">
            {solicitud ? (
              <EstadoDeSolicitud solicitud={solicitud} plan={plan} />
            ) : (
              <p className="text-suave">{o.recibeSolicitudes ? 'Solicitud sin enviar' : 'Lugar público, no necesita solicitud'}</p>
            )}
          </div>

          {alternativas.length > 0 && (
            <div className="mt-3 border-t border-neblina pt-3">
              <p className="text-sm font-semibold">Cambiar solo esta parte y pedir a:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {alternativas.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="boton boton-borde"
                    onClick={() => {
                      const nuevo = { opcionId: a.id, dia: item.dia }
                      actualizar((e, ctx) => solicitar(reemplazarItem(e, item, a.id), nuevo, ctx))
                      avisar(`Solicitud enviada a ${a.nombre}`)
                    }}
                  >
                    {a.nombre}, {soles(costoPara(a, plan.personas) ?? 0)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              actualizar((e) => quitarItem(e, item))
              avisar(`${o.nombre} salió del plan`)
            }}
            aria-label={`Quitar ${o.nombre}`}
            className="boton boton-texto -ml-2"
          >
            Quitar
          </button>
        </div>
      </li>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1>Nuestro plan</h1>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1 font-semibold">
              Organiza
              <input
                value={plan.organizador}
                maxLength={40}
                placeholder="Nombre o apodo"
                onChange={(e) => actualizar((s) => editarPlan(s, { organizador: e.target.value }))}
              />
            </label>
            <label className="grid gap-1 font-semibold">
              Fin de semana de {MESES[mesDe(plan.fecha)].toLowerCase()}
              <select value={plan.fecha} onChange={(e) => actualizar((s) => editarPlan(s, { fecha: e.target.value }))}>
                {[...new Set([plan.fecha, ...sabadosDe(mesDe(plan.fecha), new Date())])].sort().map((f) => (
                  <option key={f} value={f}>{textoFecha(f)}</option>
                ))}
              </select>
            </label>
          </div>

          {dias.map((dia) => {
            const items = plan.items.filter((i) => i.dia === dia)
            return (
              <section key={dia} className="mt-8">
                <h2 className="first-letter:uppercase">{textoFecha(fechaDelDia(plan.fecha, dia))}</h2>
                {items.length > 0 ? (
                  <ul className="mt-3 space-y-3">{items.map(fila)}</ul>
                ) : (
                  <p className="mt-2 text-suave">Día libre. <Link to="/explorar" className="text-mar underline">Agregar algo</Link></p>
                )}
              </section>
            )
          })}
        </div>

        <aside className="h-fit rounded-lg bg-tinta p-6 text-white lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <p id="grupo" className="font-semibold">Personas</p>
            <div role="group" aria-labelledby="grupo" className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Una persona menos"
                disabled={plan.personas <= 1}
                onClick={() => actualizar((e) => editarPlan(e, { personas: e.itinerario.personas - 1 }))}
                className="size-11 rounded-md border-2 border-white text-xl"
              >−</button>
              <output className="w-8 text-center font-titulo text-2xl font-bold">{plan.personas}</output>
              <button
                type="button"
                aria-label="Una persona más"
                disabled={plan.personas >= PERSONAS_MAX}
                onClick={() => actualizar((e) => editarPlan(e, { personas: e.itinerario.personas + 1 }))}
                className="size-11 rounded-md border-2 border-white text-xl"
              >+</button>
            </div>
          </div>

          <div className="mt-6" aria-live="polite">
            <p className="font-titulo text-5xl font-bold text-boya">{soles(Math.round(porPersona * 100) / 100)}</p>
            <p>por persona</p>
            <p className="mt-2 text-lg">{soles(total)} en total</p>
            {sinPrecio.length > 0 && (
              <p className="mt-1 text-sm text-neblina">No incluye {sinPrecio.length} {sinPrecio.length === 1 ? 'lugar' : 'lugares'} sin precio confirmado.</p>
            )}
          </div>

          <label className="mt-5 grid gap-1 text-sm font-semibold">
            Máximo por persona (opcional)
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={plan.tope ?? ''}
              placeholder="S/"
              className="text-base font-normal text-tinta"
              onChange={(e) => {
                const n = e.target.valueAsNumber
                actualizar((s) => editarPlan(s, { tope: n >= 0 ? n : undefined }))
              }}
            />
          </label>
          {sobra !== undefined && (
            <p className="mt-2 font-semibold">
              {sobra >= 0 ? `Les quedan ${soles(sobra)} por persona` : `Se pasan por ${soles(-sobra)} por persona`}
            </p>
          )}

          <button
            type="button"
            disabled={porEnviar === 0}
            className="boton boton-principal mt-6 w-full"
            onClick={() => {
              actualizar(solicitarTodo)
              avisar(porEnviar === 1 ? 'Solicitud enviada' : `${porEnviar} solicitudes enviadas`)
            }}
          >
            {porEnviar === 0 ? 'Nada pendiente por enviar' : `Enviar ${porEnviar} ${porEnviar === 1 ? 'solicitud' : 'solicitudes'}`}
          </button>
          <p className="mt-2 text-sm text-neblina">No pagas nada. Cada negocio confirma si tiene espacio.</p>

          <button type="button" onClick={compartir} className="boton mt-4 w-full border-white">Compartir con el grupo</button>
          {enlace && (
            <div className="mt-3 text-tinta">
              <input readOnly value={enlace} aria-label="Enlace del plan" onFocus={(e) => e.target.select()} className="w-full" />
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Miren el plan para Mollendo: ${enlace}`)}`}
                target="_blank"
                rel="noreferrer"
                className="boton mt-1 text-white underline"
              >
                Enviar por WhatsApp
              </a>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
