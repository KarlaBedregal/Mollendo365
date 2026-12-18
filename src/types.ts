export type Categoria = 'hospedaje' | 'comida' | 'actividad' | 'lugar' | 'transporte'

export type Temporada = 'verano' | 'invierno'

export type Dia = 'sabado' | 'domingo'

export interface Precio {
  /** Monto referencial en soles. */
  monto: number
  por: 'persona' | 'grupo'
}

/** Lugar público o negocio que se puede agregar a un itinerario. */
export interface Opcion {
  id: string
  nombre: string
  categoria: Categoria
  descripcion: string
  temporadas: Temporada[]
  /** Ubicación aproximada: [latitud, longitud]. */
  ubicacion: [number, number]
  /** Sin precio: entrada libre o dato por averiguar. */
  precio?: Precio
  aforo?: number
  /** Solo los negocios reciben solicitudes. */
  recibeSolicitudes: boolean
  /** Sin valor: todavía no se ha verificado. */
  accesible?: boolean
  /** true: registro ficticio. La interfaz debe mostrar "Ejemplo". */
  esEjemplo: boolean
}

export interface Item {
  opcionId: string
  dia: Dia
  /** Noches en un hospedaje; unidades en los demás casos. */
  cantidad: number
}

export interface Itinerario {
  id: string
  nombre: string
  personas: number
  /** Fecha del sábado, en formato AAAA-MM-DD. */
  fecha: string
  items: Item[]
}

export type EstadoSolicitud = 'enviada' | 'confirmada' | 'rechazada' | 'cancelada'

export interface Solicitud {
  id: string
  itinerarioId: string
  opcionId: string
  /** Nombre o alias. No pedir más datos personales en la demo. */
  solicitante: string
  fecha: string
  personas: number
  estado: EstadoSolicitud
  creadaEn: string
}
