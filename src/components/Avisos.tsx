import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react'

const Contexto = createContext<(texto: string) => void>(() => {})

export const useAviso = () => useContext(Contexto)

export function Avisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<{ texto: string; n: number }>()
  const mostrar = useCallback(
    (texto: string) => setAviso((a) => ({ texto, n: (a?.n ?? 0) + 1 })),
    [],
  )

  useEffect(() => {
    if (!aviso) return
    const reloj = setTimeout(() => setAviso(undefined), 4000)
    return () => clearTimeout(reloj)
  }, [aviso])

  return (
    <Contexto value={mostrar}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
        {aviso && (
          <p key={aviso.n} className="rounded-md bg-tinta px-5 py-3 font-semibold text-white shadow-lg">
            {aviso.texto}
          </p>
        )}
      </div>
    </Contexto>
  )
}
