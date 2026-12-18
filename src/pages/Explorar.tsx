import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Agregar } from '../components/Agregar'
import { categorias, ordenCategorias } from '../components/categorias'
import { Estampa, EtiquetaEjemplo, textoPrecio } from '../components/comunes'
import { Mapa } from '../components/Mapa'
import { Meses } from '../components/Meses'
import { useEstado } from '../lib/almacen'
import { temporadaDe } from '../lib/fechas'
import { filtrarOpciones } from '../lib/reglas'
import type { Categoria } from '../types'

export function Explorar() {
  const { plan, opciones } = useEstado()
  const [categoria, setCategoria] = useState<Categoria>()
  const [texto, setTexto] = useState('')
  const [soloCabe, setSoloCabe] = useState(true)
  const [accesible, setAccesible] = useState(false)
  const [elegida, setElegida] = useState<string>()

  const visibles = useMemo(
    () =>
      filtrarOpciones(opciones, {
        temporada: temporadaDe(plan.fecha),
        categoria,
        texto,
        personas: soloCabe ? plan.personas : undefined,
        accesible,
      }),
    [opciones, plan.fecha, plan.personas, categoria, texto, soloCabe, accesible],
  )

  const limpiar = () => {
    setCategoria(undefined)
    setTexto('')
    setSoloCabe(false)
    setAccesible(false)
  }

  const elegirEnMapa = (id: string) => {
    setElegida(id)
    document.getElementById(`opcion-${id}`)?.scrollIntoView({ block: 'center' })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1>Qué hacer en Mollendo</h1>
      <div className="mt-5"><Meses /></div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Categoría">
        {[undefined, ...ordenCategorias].map((c) => (
          <button
            key={c ?? 'todo'}
            type="button"
            aria-pressed={categoria === c}
            onClick={() => setCategoria(c)}
            className={`boton ${categoria === c ? 'bg-tinta text-white' : 'border-neblina bg-white'}`}
          >
            {c ? categorias[c].plural : 'Todo'}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar: aves, café, surf"
          aria-label="Buscar"
          className="w-full sm:w-64"
        />
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={soloCabe} onChange={(e) => setSoloCabe(e.target.checked)} />
          Donde entren {plan.personas}
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={accesible} onChange={(e) => setAccesible(e.target.checked)} />
          Ingreso sin gradas
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="h-72 lg:sticky lg:top-20 lg:order-2 lg:h-[calc(100vh-7rem)]">
          <Mapa opciones={visibles} elegida={elegida} alElegir={elegirEnMapa} />
        </div>

        <div>
          <p role="status" className="mb-3 text-suave">
            {visibles.length} {visibles.length === 1 ? 'opción' : 'opciones'} con disponibilidad referencial
          </p>
          {visibles.length === 0 ? (
            <div className="border-l-4 border-boya bg-white p-6">
              <h2>Nada coincide con esos filtros</h2>
              <button type="button" onClick={limpiar} className="boton boton-borde mt-4">Quitar filtros</button>
            </div>
          ) : (
            <ul className="space-y-3">
              {visibles.map((o) => (
                <li
                  key={o.id}
                  id={`opcion-${o.id}`}
                  className={`flex overflow-hidden rounded-md border-2 bg-white ${elegida === o.id ? 'border-boya' : 'border-transparent'}`}
                >
                  <Estampa categoria={o.categoria} className="w-14 sm:w-20" />
                  <div className="min-w-0 flex-1 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg">
                        <Link to={`/opcion/${o.id}`} className="hover:underline">{o.nombre}</Link>
                      </h2>
                      {o.esEjemplo && <EtiquetaEjemplo />}
                    </div>
                    <p className="mt-1 text-suave">{o.descripcion}</p>
                    <p className="mt-2 font-semibold">
                      {textoPrecio(o)}
                      {o.aforo && <span className="ml-3 font-normal text-suave">Hasta {o.aforo} personas</span>}
                    </p>
                    {o.abierto === false && <p className="mt-1 font-semibold text-no">No recibe solicitudes por ahora</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Agregar opcion={o} />
                      <button type="button" onClick={() => setElegida(o.id)} className="boton boton-texto">
                        Ver en el mapa
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
