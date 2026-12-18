import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import type { Opcion } from '../types'
import { categorias, svgIcono } from './categorias'

const CENTRO: L.LatLngTuple = [-17.0282, -72.0135]

interface Props {
  opciones: Opcion[]
  elegida?: string
  alElegir: (id: string) => void
}

export function Mapa({ opciones, elegida, alElegir }: Props) {
  const caja = useRef<HTMLDivElement>(null)
  const mapa = useRef<L.Map>(null)
  const marcas = useRef(new Map<string, L.Marker>())
  const alElegirActual = useRef(alElegir)
  const [falla, setFalla] = useState(false)

  useEffect(() => {
    alElegirActual.current = alElegir
  })

  useEffect(() => {
    const m = L.map(caja.current!, { scrollWheelZoom: false }).setView(CENTRO, 15)
    const fondo = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    })
    fondo.on('tileerror', () => setFalla(true))
    fondo.on('tileload', () => setFalla(false))
    fondo.addTo(m)
    mapa.current = m
    return () => {
      m.remove()
      mapa.current = null
    }
  }, [])

  useEffect(() => {
    const m = mapa.current
    if (!m) return
    const actuales = marcas.current
    for (const o of opciones) {
      const icono = L.divIcon({
        className: '',
        iconSize: [36, 36],
        html: `<span class="marcador" style="background:${categorias[o.categoria].color}">${svgIcono(o.categoria)}</span>`,
      })
      const marca = L.marker(o.ubicacion, { icon: icono, title: o.nombre, alt: o.nombre })
        .on('click', () => alElegirActual.current(o.id))
        .addTo(m)
      actuales.set(o.id, marca)
    }
    return () => {
      actuales.forEach((marca) => marca.remove())
      actuales.clear()
    }
  }, [opciones])

  useEffect(() => {
    const marca = elegida ? marcas.current.get(elegida) : undefined
    if (!marca || !mapa.current) return
    const punto = marca.getElement()?.querySelector('.marcador')
    punto?.classList.add('marcador-activo')
    marca.setZIndexOffset(1000)
    mapa.current.setView(marca.getLatLng(), 15)
    return () => {
      punto?.classList.remove('marcador-activo')
      marca.setZIndexOffset(0)
    }
  }, [elegida, opciones])

  return (
    <div className="relative h-full">
      <div ref={caja} role="region" aria-label="Mapa de Mollendo" className="h-full bg-neblina" />
      {falla && (
        <p className="absolute inset-x-2 bottom-8 rounded bg-white p-2 text-center text-sm font-semibold">
          El mapa no cargó. Usa la lista.
        </p>
      )}
    </div>
  )
}
