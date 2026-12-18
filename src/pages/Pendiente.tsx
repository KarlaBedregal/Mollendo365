import { Link } from 'react-router'

// Marcador temporal: se reemplaza al construir cada pantalla de docs/plan.md.
export function Pendiente({ titulo }: { titulo: string }) {
  return (
    <section>
      <h1 className="text-3xl font-bold">{titulo}</h1>
      <p className="mt-3">Esta pantalla todavía no está lista.</p>
      <Link to="/" className="mt-3 inline-flex min-h-11 items-center text-mar underline">
        Volver al inicio
      </Link>
    </section>
  )
}
