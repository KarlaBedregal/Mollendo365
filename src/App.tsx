import { lazy, Suspense, useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router'
import { Avisos } from './components/Avisos'
import { Vacio } from './components/comunes'
import { reiniciar, useEstado } from './lib/almacen'
import { Compartido } from './pages/Compartido'
import { Destino } from './pages/Destino'
import { Inicio } from './pages/Inicio'
import { MiPlan } from './pages/MiPlan'
import { Negocio } from './pages/Negocio'

// El mapa pesa más que el resto: se descarga solo al entrar a estas pantallas.
const Explorar = lazy(() => import('./pages/Explorar').then((m) => ({ default: m.Explorar })))
const Detalle = lazy(() => import('./pages/Detalle').then((m) => ({ default: m.Detalle })))

const titulos: Record<string, string> = {
  explorar: 'Explorar',
  opcion: 'Detalle',
  plan: 'Nuestro plan',
  compartido: 'Plan compartido',
  negocio: 'Panel del negocio',
  destino: 'Datos del destino',
}

export function App() {
  const { plan } = useEstado()
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    const titulo = titulos[pathname.split('/')[1]]
    document.title = titulo ? `${titulo} | MOLLENDO 365` : 'MOLLENDO 365'
  }, [pathname])

  const enlace = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-12 shrink-0 items-center border-b-4 font-semibold ${isActive ? 'border-boya' : 'border-transparent hover:border-neblina'}`

  return (
    <Avisos>
      <div className="flex min-h-screen flex-col">
        <header className="z-10 bg-white md:sticky md:top-0">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 px-4">
            <Link to="/" className="flex min-h-12 items-center font-titulo text-xl font-extrabold">
              Mollendo&nbsp;<span className="rounded bg-boya px-1.5">365</span>
            </Link>
            <nav aria-label="Principal" className="-mx-4 flex gap-4 overflow-x-auto px-4 text-sm sm:gap-6 sm:text-base">
              <NavLink to="/explorar" className={enlace}>Explorar</NavLink>
              <NavLink to="/plan" className={enlace}>
                Nuestro plan{plan.items.length > 0 && ` (${plan.items.length})`}
              </NavLink>
              <NavLink to="/negocio" className={enlace}>Negocios</NavLink>
              <NavLink to="/destino" className={enlace}>Datos</NavLink>
            </nav>
          </div>
        </header>

        <main className="flex-1">
          <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-8">Cargando el mapa…</p>}>
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/explorar" element={<Explorar />} />
              <Route path="/opcion/:id" element={<Detalle />} />
              <Route path="/plan" element={<MiPlan />} />
              <Route path="/compartido/:codigo" element={<Compartido />} />
              <Route path="/negocio" element={<Negocio />} />
              <Route path="/destino" element={<Destino />} />
              <Route
                path="*"
                element={
                  <div className="mx-auto max-w-6xl px-4 py-8">
                    <Vacio titulo="Esta página no existe" ruta="/" accion="Ir al inicio">
                      Revisa la dirección o vuelve a empezar.
                    </Vacio>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </main>

        <footer className="mt-10 bg-tinta text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm">
            <p className="max-w-prose">
              Prototipo para la Innovathon Mollendo 2026. Los negocios marcados como ejemplo, sus precios y aforos son ficticios.
            </p>
            <button
              type="button"
              className="min-h-11 underline"
              onClick={() => {
                if (window.confirm('Se borrarán el plan y las solicitudes de este navegador. ¿Continuar?')) reiniciar()
              }}
            >
              Reiniciar demostración
            </button>
          </div>
        </footer>
      </div>
    </Avisos>
  )
}
