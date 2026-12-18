export type Categoria = 'hospedaje' | 'comida' | 'actividad' | 'lugar' | 'transporte'

export type Temporada = 'verano' | 'invierno'

export type Dia = 'sabado' | 'domingo'

export interface Precio {
  /** Monto referencial en soles. En hospedajes, por una noche. */
  monto: number
  por: 'persona' | 'grupo'
}

/** Lugar público o negocio que se puede agregar a un plan. */
export interface Opcion {
  id: string
  nombre: string
  categoria: Categoria
  descripcion: string
  temporadas: Temporada[]
  /** [latitud, longitud] */
  ubicacion: [number, number]
  /** Sin precio: entrada libre o dato por averiguar. */
  precio?: Precio
  aforo?: number
  /** Solo los negocios reciben solicitudes. */
  recibeSolicitudes: boolean
  /** false: el negocio pausó las solicitudes desde su panel. */
  abierto?: boolean
  /** Sin valor: todavía no se ha verificado. */
  accesible?: boolean
  /** true: registro ficticio. La interfaz debe mostrar "Ejemplo". */
  esEjemplo: boolean
}

export interface Item {
  opcionId: string
  dia: Dia
}

export interface Itinerario {
  id: string
  /** Nombre o alias de quien organiza. No pedir más datos en la demo. */
  organizador: string
  personas: number
  /** Presupuesto máximo por persona, en soles. */
  tope?: number
  /** Fecha del sábado, en formato AAAA-MM-DD. */
  fecha: string
  items: Item[]
}

export type EstadoSolicitud = 'enviada' | 'confirmada' | 'rechazada' | 'cancelada'

export interface Solicitud {
  id: string
  itinerarioId: string
  opcionId: string
  dia: Dia
  solicitante: string
  fecha: string
  personas: number
  estado: EstadoSolicitud
  motivo?: string
  creadaEn: string
  /** true: dato de muestra para ver los indicadores con contenido. */
  esEjemplo?: boolean
}

/** Cambios que un negocio hace desde su panel. */
export interface Ajuste {
  monto?: number
  aforo?: number
  abierto?: boolean
}

export interface Estado {
  version: 1
  itinerario: Itinerario
  solicitudes: Solicitud[]
  ajustes: Record<string, Ajuste>
}
