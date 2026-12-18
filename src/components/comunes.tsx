import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { soles } from '../lib/fechas'
import { estaDesactualizada } from '../lib/plan'
import type { Categoria, Itinerario, Opcion, Solicitud } from '../types'
import { categorias } from './categorias'

export function Icono({ categoria, className = 'size-6' }: { categoria: Categoria; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={categorias[categoria].trazo} />
    </svg>
  )
}

/** Viñeta de color para reconocer la categoría sin depender de fotos ajenas. */
export function Estampa({ categoria, className = '' }: { categoria: Categoria; className?: string }) {
  return (
    <div
      className={`grid shrink-0 place-items-center text-white ${className}`}
      style={{ background: categorias[categoria].color }}
    >
      <Icono categoria={categoria} className="size-7" />
    </div>
  )
}

export function EtiquetaEjemplo() {
  return (
    <span className="rounded bg-neblina px-1.5 py-0.5 text-xs font-semibold" title="Negocio ficticio para la demostración">
      Ejemplo
    </span>
  )
}

export function textoPrecio({ precio, categoria }: Opcion): string {
  if (!precio) return 'Precio por confirmar'
  const unidad = precio.por === 'persona' ? 'por persona' : 'por grupo'
  return `${soles(precio.monto)} ${unidad}${categoria === 'hospedaje' ? ', por noche' : ''}`
}

const estados = {
  enviada: { texto: 'Enviada, esperando respuesta', clase: 'text-espera', marca: '…' },
  confirmada: { texto: 'Confirmada por el negocio', clase: 'text-si', marca: '✓' },
  rechazada: { texto: 'Sin espacio', clase: 'text-no', marca: '×' },
  cancelada: { texto: 'Cancelada', clase: 'text-suave', marca: '–' },
}

export function EstadoDeSolicitud({ solicitud, plan }: { solicitud: Solicitud; plan?: Itinerario }) {
  const vigente = solicitud.estado === 'enviada' || solicitud.estado === 'confirmada'
  if (plan && vigente && estaDesactualizada(solicitud, plan)) {
    return <p className="font-semibold text-no">Cambiaste el grupo o la fecha. Vuelve a enviarla</p>
  }
  const { texto, clase, marca } = estados[solicitud.estado]
  return (
    <p className={`font-semibold ${clase}`}>
      <span aria-hidden="true">{marca} </span>
      {texto}
      {solicitud.motivo && <span className="font-normal">: {solicitud.motivo.toLowerCase()}</span>}
    </p>
  )
}

export function Vacio({ titulo, children, ruta, accion }: { titulo: string; children: ReactNode; ruta: string; accion: string }) {
  return (
    <div className="border-l-4 border-boya bg-white p-6">
      <h2>{titulo}</h2>
      <p className="mt-2 max-w-prose text-suave">{children}</p>
      <Link to={ruta} className="boton boton-principal mt-4">{accion}</Link>
    </div>
  )
}
