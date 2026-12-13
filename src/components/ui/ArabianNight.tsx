/**
 * Arabian-night decor for the dark site: twinkling stars, a crescent moon, hanging lanterns (fanous)
 * and a skyline of domes, arches and minarets. Pure SVG/CSS, decorative only (aria-hidden).
 * Animations stop under prefers-reduced-motion (see .arabian-night in globals.css).
 */
function Lantern({ id }: { id: string }) {
  return (
    <svg viewBox='0 0 60 130' className='lantern-svg'>
      <defs>
        <radialGradient id={id} cx='50%' cy='55%' r='60%'>
          <stop offset='0' stopColor='#fff4d1' />
          <stop offset='0.45' stopColor='#f3c66a' />
          <stop offset='1' stopColor='#b8862b' stopOpacity='0.85' />
        </radialGradient>
      </defs>
      <circle cx='30' cy='26' r='3.5' fill='none' stroke='var(--gold)' strokeWidth='2' />
      <path d='M17 38 L30 28 L43 38 Z' fill='var(--gold)' />
      <rect x='15' y='38' width='30' height='5' rx='1' fill='var(--gold)' />
      <path d='M17 43 H43 L47 82 H13 Z' fill={`url(#${id})`} stroke='var(--gold)' strokeWidth='2' />
      <path d='M30 43 V82 M23.5 43 L21 82 M36.5 43 L39 82 M15 62 H45' stroke='var(--gold-deep)' strokeWidth='1.4' opacity='0.8' />
      <rect x='12' y='82' width='36' height='5' rx='1' fill='var(--gold)' />
      <path d='M17 87 H43 L30 104 Z' fill='var(--gold)' />
      <circle cx='30' cy='108' r='2.6' fill='var(--gold)' />
    </svg>
  )
}

export default function ArabianNight({ lanterns = true }: { lanterns?: boolean }) {
  return (
    <div aria-hidden className='arabian-night'>
      <div className='stars stars-a' />
      <div className='stars stars-b' />
      <div className='moon' />
      {lanterns && (
        <div className='lanterns'>
          {[0, 1, 2].map(i => (
            <div key={i} className='lantern' style={{ ['--rope' as string]: `${[70, 120, 50][i]}px`, ['--delay' as string]: `${i * -1.3}s` }}>
              <span className='lantern-rope' />
              <Lantern id={`lantern-glass-${i}`} />
            </div>
          ))}
        </div>
      )}
      <svg className='skyline' viewBox='0 0 1440 240' preserveAspectRatio='xMidYMax slice'>
        <g fill='var(--skyline)'>
          <rect x='0' y='180' width='1440' height='60' />
          {/* left minaret */}
          <rect x='120' y='70' width='22' height='120' />
          <path d='M114 74 H148 L131 40 Z' />
          <path d='M131 40 V22' stroke='var(--skyline)' strokeWidth='3' />
          {/* big dome with drum */}
          <rect x='250' y='140' width='200' height='50' />
          <path d='M270 142 A80 80 0 0 1 430 142 Z' />
          <path d='M346 64 L350 38 L354 64 Z' />
          {/* arcade */}
          <rect x='470' y='150' width='260' height='40' />
          {/* small domes */}
          <path d='M760 175 A45 45 0 0 1 850 175 Z' />
          <rect x='760' y='172' width='90' height='20' />
          {/* tall minaret right */}
          <rect x='930' y='50' width='26' height='140' />
          <rect x='922' y='96' width='42' height='8' />
          <path d='M924 54 H962 L943 14 Z' />
          {/* second dome */}
          <rect x='1040' y='150' width='170' height='40' />
          <path d='M1056 152 A69 69 0 0 1 1194 152 Z' />
          <path d='M1121 86 L1125 66 L1129 86 Z' />
          <rect x='1260' y='120' width='20' height='70' />
          <path d='M1254 124 H1286 L1270 96 Z' />
        </g>
        {/* lit arched windows */}
        <g fill='var(--gold)' opacity='0.75'>
          {[495, 545, 595, 645, 695].map(x => (
            <path key={x} d={`M${x} 190 V170 A12 12 0 0 1 ${x + 24} 170 V190 Z`} />
          ))}
          <path d='M340 190 V168 A10 10 0 0 1 360 168 V190 Z' />
          <path d='M1115 190 V170 A10 10 0 0 1 1135 170 V190 Z' />
        </g>
      </svg>
    </div>
  )
}
