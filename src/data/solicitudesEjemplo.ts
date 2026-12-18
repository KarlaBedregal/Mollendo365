import type { Dia, EstadoSolicitud, Solicitud } from '../types'

type Fila = [opcionId: string, fecha: string, personas: number, estado: EstadoSolicitud, motivo?: string]

// Datos inventados para mostrar los indicadores con contenido. No son resultados.
const filas: Fila[] = [
  ['cevicheria-la-caleta', '2027-01-16', 6, 'confirmada'],
  ['clase-de-surf', '2027-01-16', 6, 'rechazada', 'Sin cupo para esa fecha'],
  ['hospedaje-brisa', '2027-01-16', 6, 'confirmada'],
  ['clase-de-surf', '2027-02-13', 4, 'confirmada'],
  ['hostal-estacion', '2027-02-13', 4, 'rechazada', 'Sin cupo para esa fecha'],
  ['hospedaje-brisa', '2027-04-10', 4, 'confirmada'],
  ['paseo-historico', '2027-04-10', 4, 'confirmada'],
  ['ruta-valle-tambo', '2027-04-24', 6, 'rechazada', 'Sin cupo para esa fecha'],
  ['casa-del-puerto', '2027-05-01', 5, 'confirmada'],
  ['cafe-neblina', '2027-05-01', 5, 'confirmada'],
  ['aves-con-guia', '2027-05-15', 8, 'enviada'],
  ['hostal-estacion', '2027-05-15', 8, 'confirmada'],
  ['picanteria-el-muelle', '2027-06-05', 7, 'confirmada'],
  ['hospedaje-brisa', '2027-06-05', 7, 'confirmada'],
  ['traslado-mejia', '2027-06-19', 6, 'rechazada', 'Cerrado ese día'],
  ['aves-con-guia', '2027-07-24', 4, 'confirmada'],
  ['casa-del-puerto', '2027-07-24', 4, 'rechazada', 'Sin cupo para esa fecha'],
  ['hospedaje-brisa', '2027-07-24', 4, 'confirmada'],
  ['van-arequipa', '2027-07-24', 9, 'confirmada'],
  ['paseo-historico', '2027-08-14', 10, 'enviada'],
  ['hostal-estacion', '2027-08-14', 10, 'confirmada'],
  ['cafe-neblina', '2027-08-14', 10, 'cancelada'],
  ['ruta-valle-tambo', '2027-09-11', 5, 'confirmada'],
  ['picanteria-el-muelle', '2027-09-11', 5, 'enviada'],
  ['cevicheria-la-caleta', '2027-10-09', 6, 'confirmada'],
]

export const solicitudesEjemplo: Solicitud[] = filas.map(
  ([opcionId, fecha, personas, estado, motivo], i) => ({
    id: `ejemplo-${i + 1}`,
    itinerarioId: `ejemplo-plan-${fecha}`,
    opcionId,
    dia: 'sabado' as Dia,
    solicitante: `Grupo de ejemplo ${i + 1}`,
    fecha,
    personas,
    estado,
    motivo,
    creadaEn: '2026-12-18T08:00:00.000Z',
    esEjemplo: true,
  }),
)
