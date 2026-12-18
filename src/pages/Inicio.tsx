import { Link } from 'react-router'

export function Inicio() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">Tu fin de semana en Mollendo, todo el año</h1>
      <p className="mt-4 text-lg">
        Descubre qué hacer, arma un plan con tu grupo y calcula cuánto gastarán.
      </p>
      <Link
        to="/explorar"
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-coral px-5 font-bold text-white"
      >
        Armar mi plan
      </Link>
    </section>
  )
}
