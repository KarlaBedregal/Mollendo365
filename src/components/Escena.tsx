import { temporadaDeMes } from '../lib/fechas'

const casas = [
  [754, 198, 42, 82, '#2f9c90'], [798, 214, 48, 66, '#f5b90a'], [848, 192, 44, 88, '#e58a6e'],
  [894, 210, 52, 70, '#f1f7fa'], [948, 196, 40, 84, '#7fb4d6'], [990, 216, 50, 64, '#d9583b'],
  [1042, 200, 46, 80, '#2f9c90'], [1090, 212, 50, 68, '#f5b90a'], [1142, 194, 58, 86, '#f1f7fa'],
] as const

export const colorCielo = (mes: number) => (temporadaDeMes(mes) === 'verano' ? '#8fd0f0' : '#b9ccd6')

/** Ilustración original del puerto: casas de colores, castillo sobre la roca y mar. */
export function Escena({ mes }: { mes: number }) {
  const verano = temporadaDeMes(mes) === 'verano'
  return (
    <svg
      viewBox="0 0 1200 460"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className="escena absolute inset-x-0 bottom-0 h-[22rem] w-full md:h-full"
    >
      <rect width="1200" height="460" fill={colorCielo(mes)} />
      <circle
        cx="880"
        cy="92"
        r="48"
        fill={verano ? '#f5b90a' : '#e9f0f3'}
        opacity={verano ? 1 : 0.75}
        style={{ transform: verano ? 'none' : 'translateY(34px)' }}
      />
      <path d="M0 318L260 296L470 262L690 206L860 170L1010 142L1200 188V460H0z" fill={verano ? '#c9a878' : '#97a6a4'} />

      <path d="M712 276H1200V380H750z" fill={verano ? '#a9764a' : '#7d7a72'} />
      {casas.map(([x, y, ancho, alto, color]) => (
        <g key={x}>
          <rect x={x} y={y} width={ancho} height={alto} fill={color} />
          <path d={`M${x - 3} ${y}h${ancho + 6}v-7h-${ancho + 6}z`} fill="#10263d" />
          <path
            d={`M${x + 8} ${y + 14}h9v14h-9zM${x + ancho - 17} ${y + 14}h9v14h-9zM${x + ancho / 2 - 6} ${y + alto - 24}h12v24h-12z`}
            fill={verano ? '#10263d' : '#ffe08a'}
            stroke="#10263d"
            strokeWidth="2"
          />
        </g>
      ))}

      <rect y="342" width="1200" height="118" fill={verano ? '#1b83c2' : '#4b7690'} />
      <path d="M720 342C800 352 860 336 1200 366V342z" fill={verano ? '#f3dca2' : '#c8c3b2'} />

      <g transform="translate(150 0)">
      <path d="M400 352L418 306L452 292L540 290L572 318L590 352z" fill="#5c4a3d" />
      <path
        d="M436 294V236h6v-8h8v8h8v-8h8v8h6v18h44v-40h6v-8h8v8h8v-8h8v8h6v80z"
        fill={verano ? '#f0c24b' : '#d8bd75'}
      />
      <path d="M448 250h8v14h-8zM524 230h8v14h-8zM480 268a10 10 0 0 1 20 0v26h-20z" fill="#10263d" />
      </g>

      <g fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" opacity="0.7">
        <path d="M60 392q20-12 40 0t40 0t40 0M300 420q20-12 40 0t40 0t40 0M640 396q20-12 40 0t40 0t40 0M900 426q20-12 40 0t40 0t40 0" />
      </g>

      <g fill="white" opacity={verano ? 0 : 0.5}>
        <rect x="-80" y="176" width="640" height="26" rx="13" />
        <rect x="560" y="158" width="560" height="22" rx="11" />
        <rect x="300" y="214" width="460" height="18" rx="9" />
        <rect x="820" y="246" width="460" height="24" rx="12" />
      </g>
    </svg>
  )
}
