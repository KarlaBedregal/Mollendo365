import { useSearchParams } from 'react-router'
import { useAviso } from '../components/Avisos'
import { EstadoDeSolicitud, EtiquetaEjemplo } from '../components/comunes'
import { actualizar, useEstado } from '../lib/almacen'
import { soles, textoFecha } from '../lib/fechas'
import { responder } from '../lib/plan'
import { costoPara } from '../lib/reglas'
import type { Ajuste, Solicitud } from '../types'

const motivos = ['Sin cupo para esa fecha', 'Cerrado ese día', 'El grupo es muy grande']

export function Negocio() {
  const { estado, opciones } = useEstado()
  const avisar = useAviso()
  const [parametros, setParametros] = useSearchParams()
  const negocios = opciones.filter((o) => o.recibeSolicitudes)
  const recibidas = estado.solicitudes.filter((s) => !s.esEjemplo)
  const pendientesDe = (id: string) =>
    recibidas.filter((s) => s.opcionId === id && s.estado === 'enviada').length

  // Sin elección previa, se abre el primer negocio que tenga algo por responder.
  const negocio =
    negocios.find((o) => o.id === parametros.get('id')) ??
    negocios.find((o) => pendientesDe(o.id) > 0) ??
    negocios[0]

  const suyas = recibidas.filter((s) => s.opcionId === negocio.id).toReversed()
  const pendientes = suyas.filter((s) => s.estado === 'enviada')
  const respondidas = suyas.filter((s) => s.estado !== 'enviada')

  const ajustar = (cambio: Ajuste) =>
    actualizar((e) => ({
      ...e,
      ajustes: { ...e.ajustes, [negocio.id]: { ...e.ajustes[negocio.id], ...cambio } },
    }))

  const contestar = (s: Solicitud, respuesta: 'confirmada' | 'rechazada', motivo?: string) => {
    // Fija el negocio para ver el resultado aunque ya no queden pendientes.
    setParametros({ id: negocio.id }, { replace: true })
    actualizar((e) => {
      // El visitante pudo cancelar desde otra pestaña mientras tanto.
      const sigue = e.solicitudes.some((x) => x.id === s.id && x.estado === 'enviada')
      return sigue ? responder(e, s.id, respuesta, motivo) : e
    })
    avisar(respuesta === 'confirmada' ? 'Reserva confirmada' : 'Solicitud rechazada')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1>Panel del negocio</h1>
      <p className="mt-2 max-w-prose text-suave">
        En la demostración puedes entrar como cualquier negocio. En el piloto, cada uno tendría su acceso.
      </p>

      <label className="mt-6 grid max-w-md grid-cols-1 gap-1 font-semibold">
        Entrar como
        <select className="w-full min-w-0" value={negocio.id} onChange={(e) => setParametros({ id: e.target.value })}>
          {negocios.map((o) => {
            const n = pendientesDe(o.id)
            return <option key={o.id} value={o.id}>{o.nombre}{n > 0 ? ` (${n} por responder)` : ''}</option>
          })}
        </select>
      </label>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <h2>Por responder</h2>
          {pendientes.length === 0 ? (
            <p className="mt-3 bg-white p-5 text-suave">
              Nada pendiente. Las solicitudes nuevas aparecen aquí sin recargar.
            </p>
          ) : (
            <ul className="mt-3 space-y-4">
              {pendientes.map((s) => (
                <li key={s.id} className="border-l-4 border-boya bg-white p-5">
                  <h3>{s.solicitante}, {s.personas} {s.personas === 1 ? 'persona' : 'personas'}</h3>
                  <p className="mt-1 text-lg first-letter:uppercase">{textoFecha(s.fecha)}</p>
                  <p className="text-suave">Ingreso referencial: {soles(costoPara(negocio, s.personas) ?? 0)}</p>
                  <div className="mt-4 flex flex-wrap items-start gap-3">
                    <button type="button" onClick={() => contestar(s, 'confirmada')} className="boton bg-si text-white">
                      Confirmar
                    </button>
                    <details>
                      <summary className="boton boton-borde list-none">Rechazar</summary>
                      <div className="mt-2 grid gap-2">
                        {motivos.map((m) => (
                          <button key={m} type="button" onClick={() => contestar(s, 'rechazada', m)} className="boton border-no bg-white text-no">
                            {m}
                          </button>
                        ))}
                      </div>
                    </details>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {respondidas.length > 0 && (
            <>
              <h2 className="mt-10">Anteriores</h2>
              <ul className="mt-3 divide-y divide-neblina bg-white">
                {respondidas.map((s) => (
                  <li key={s.id} className="p-4">
                    <p>{s.solicitante}, {s.personas} {s.personas === 1 ? 'persona' : 'personas'}, {textoFecha(s.fecha)}</p>
                    <EstadoDeSolicitud solicitud={s} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside className="h-fit bg-white p-5">
          <h2 className="flex flex-wrap items-center gap-2">{negocio.nombre} {negocio.esEjemplo && <EtiquetaEjemplo />}</h2>
          <p className="mt-2 text-sm text-suave">Los cambios se ven al instante en Explorar.</p>
          <label className="mt-4 flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              checked={negocio.abierto !== false}
              onChange={(e) => ajustar({ abierto: e.target.checked })}
            />
            Recibir solicitudes
          </label>
          <form
            key={negocio.id}
            className="mt-3 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              const datos = new FormData(e.currentTarget)
              ajustar({ monto: Number(datos.get('monto')), aforo: Number(datos.get('aforo')) })
              avisar('Datos guardados')
            }}
          >
            <label className="grid gap-1 font-semibold">
              Precio en soles por {negocio.precio?.por}
              <input name="monto" type="number" min="1" max="9999" required defaultValue={negocio.precio?.monto} />
            </label>
            <label className="grid gap-1 font-semibold">
              Personas que puede recibir
              <input name="aforo" type="number" min="1" max="500" required defaultValue={negocio.aforo} />
            </label>
            <button type="submit" className="boton boton-borde">Guardar datos</button>
          </form>
        </aside>
      </div>
    </div>
  )
}
