import { NavLink, Route, Routes } from 'react-router'
import { Inicio } from './pages/Inicio'
import { Pendiente } from './pages/Pendiente'

const enlaces = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/explorar', texto: 'Explorar' },
  { ruta: '/itinerario', texto: 'Mi plan' },
  { ruta: '/solicitudes', texto: 'Solicitudes' },
  { ruta: '/negocio', texto: 'Negocios' },
  { ruta: '/destino', texto: 'Destino' },
]

export function App() {
  return (
    <>
      <header className="bg-puerto text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 px-4 py-2">
          <p className="text-lg font-bold">MOLLENDO 365</p>
          <nav aria-label="Principal" className="flex flex-wrap gap-x-4">
            {enlaces.map(({ ruta, texto }) => (
              <NavLink
                key={ruta}
                to={ruta}
                end={ruta === '/'}
                className={({ isActive }) =>
                  `flex min-h-11 items-center ${isActive ? 'font-bold underline underline-offset-4' : ''}`
                }
              >
                {texto}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/explorar" element={<Pendiente titulo="Explorar" />} />
          <Route path="/itinerario" element={<Pendiente titulo="Mi plan" />} />
          <Route path="/solicitudes" element={<Pendiente titulo="Solicitudes" />} />
          <Route path="/negocio" element={<Pendiente titulo="Panel del negocio" />} />
          <Route path="/destino" element={<Pendiente titulo="Indicadores del destino" />} />
          <Route path="*" element={<Pendiente titulo="Página no encontrada" />} />
        </Routes>
      </main>
    </>
  )
}
