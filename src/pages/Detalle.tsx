import { Link, useParams } from 'react-router'
import { Agregar } from '../components/Agregar'
import { categorias } from '../components/categorias'
import { Estampa, EtiquetaEjemplo, textoPrecio, Vacio } from '../components/comunes'
import { Mapa } from '../components/Mapa'
import { useEstado } from '../lib/almacen'
import { soles, temporadaDe } from '../lib/fechas'
import { costoPara, problemasDe } from '../lib/reglas'

const nada = () => {}

export function Detalle() {
  const { id } = useParams()
  const { plan, opciones } = useEstado()
  const opcion = opciones.find((o) => o.id === id)

  if (!opcion) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Vacio titulo="Ese lugar no está en la lista" ruta="/explorar" accion="Ver todas las opciones">
          Puede que el enlace esté incompleto.
        </Vacio>
      </div>
    )
  }

  const problemas = problemasDe(opcion, plan.personas, temporadaDe(plan.fecha))
  const costo = costoPara(opcion, plan.personas)
  const datos = [
    ['Precio', textoPrecio(opcion)],
    ...(costo === undefined ? [] : [[`Para ${plan.personas}`, soles(costo)]]),
    ['Capacidad', opcion.aforo ? `Hasta ${opcion.aforo} personas` : 'Sin dato'],
    ['Cuándo', opcion.temporadas.length === 2 ? 'Todo el año' : 'Solo en verano'],
    ['Ingreso sin gradas', opcion.accesible === undefined ? 'Por verificar' : opcion.accesible ? 'Sí' : 'No'],
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/explorar" className="boton boton-texto -ml-2">Volver a explorar</Link>
      <div className="mt-3 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-4">
            <Estampa categoria={opcion.categoria} className="size-16 rounded-md" />
            <div>
              <p className="flex items-center gap-2 text-suave">
                {categorias[opcion.categoria].nombre} {opcion.esEjemplo && <EtiquetaEjemplo />}
              </p>
              <h1>{opcion.nombre}</h1>
            </div>
          </div>
          <p className="mt-5 max-w-prose text-lg">{opcion.descripcion}</p>
          <dl className="mt-6 divide-y divide-neblina border-y border-neblina">
            {datos.map(([nombre, valor]) => (
              <div key={nombre} className="flex justify-between gap-4 py-3">
                <dt className="text-suave">{nombre}</dt>
                <dd className="text-right font-semibold">{valor}</dd>
              </div>
            ))}
          </dl>
          {problemas.length > 0 && (
            <p className="mt-4 border-l-4 border-no bg-white p-3 font-semibold text-no">{problemas.join('. ')}.</p>
          )}
          <div className="mt-6"><Agregar opcion={opcion} /></div>
          {opcion.recibeSolicitudes && (
            <p className="mt-4 text-sm text-suave">
              Disponibilidad referencial. La reserva vale cuando el negocio la confirma.
            </p>
          )}
        </div>
        <div className="h-80 lg:h-[30rem]">
          <Mapa opciones={opciones} elegida={opcion.id} alElegir={nada} />
        </div>
      </div>
    </div>
  )
}
