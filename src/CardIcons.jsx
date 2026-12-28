// The jersey and paperback lean in opposite directions around the viewBox center.
const tiltDegrees = 9

function Illustration({ children }) {
  return (
    <svg className="illustration" viewBox="0 0 72 64" aria-hidden="true">
      {children}
    </svg>
  )
}

export function FootballJerseyIcon() {
  return (
    <Illustration>
      <g transform={`rotate(${-tiltDegrees} 36 32)`}>
        <path d="M27 6q9 4 18 0l13 5 9 16-11 6-4-7v31H20V26l-4 7-11-6 9-16Z" fill="#db2538" strokeWidth="2" />
        <path d="M21 25v31h5V24Zm30 0v31h-5V24Z" fill="#af1630" stroke="none" />
        <g stroke="#fff7eb" strokeWidth="2">
          <path d="M28 7q8 12 16 0M8 25l8 4m48-4-8 4M22 53h28" />
          <path d="m15 14 10-4m-8 7 9-4m31 1-10-4m8 7-9-4" />
          <path d="M25 32v-9h2q4 0 4 4.5T27 32ZM38 23h-4v9h4m-4-4.5h3" />
          <rect x="41" y="23" width="6" height="9" rx="3" />
        </g>
      </g>
    </Illustration>
  )
}

export function NissanSkylineR32Icon() {
  return (
    <Illustration>
      <g stroke="#23252a" strokeWidth="2">
        <path d="M8 40h11v15H8Zm45 0h11v15H53Z" fill="#23252a" />
        <path d="M4 24h7v4H4zm57 0h7v4h-7z" fill="#aeb6c3" />
        <path d="M6 46V33l5-6 6-12q19-4 38 0l6 12 5 6v13l-3 5H9Z" fill="#bec6ce" stroke="currentColor" />
        <path d="m15 27 5-10q16-3 32 0l5 10Z" fill="#303641" />
        <path d="m23 18-3 6m8-6-3 6" stroke="#818e9a" />
        <path d="M13 31v-8m46 8v-8" strokeWidth="3" />
        <rect x="6" y="20" width="60" height="3.5" rx="1.5" fill="#dfe4e8" />
        <rect x="7" y="31" width="58" height="11" rx="2" fill="#383b42" />
        {[14, 24, 48, 58].map(x => (
          <circle key={x} cx={x} cy="36.5" r="3.3" fill="#9c2631" stroke="#ff594a" />
        ))}
        <rect x="29" y="41" width="14" height="7" rx="1" fill="#fff3cd" />
        <circle cx="15" cy="51" r="3" fill="#23252a" stroke="#d1d5db" />
      </g>
    </Illustration>
  )
}

export function DunePaperbackIcon() {
  return (
    <Illustration>
      <g transform={`rotate(${tiltDegrees} 36 32)`} strokeWidth="2">
        <rect x="15" y="7" width="42" height="52" rx="4" fill="#fff0ce" />
        <path d="M15 55V10q0-5 5-5h37v46H20q-5 0-5 4Z" fill="#f5ad5b" />
        <g stroke="none">
          <circle cx="44" cy="29" r="8" fill="#fff2bd" />
          <path d="M16 41q10-13 24-6l16 7v8H16Z" fill="#d45523" />
          <path d="M32 47q-11-13 3-21l6 7q-8 3-2 11Z" fill="#522c25" />
          <path d="m30 32 5 4m-7 0 6 3m-6 1 6 2" stroke="#a64224" strokeWidth="1.5" />
          <g transform="rotate(-40 38 29)">
            <ellipse cx="38" cy="29" rx="5" ry="6.5" fill="#281e20" stroke="#a64224" />
            <path d="m35 26 2 1-3 2 2 1-1 2 3 2 3-2-1-2 2-1-3-2 2-1" fill="none" stroke="#ffc37f" strokeWidth="1" />
          </g>
          <path d="M16 47q10-4 22-5l18-6v14H20l-4 1Z" fill="#813226" />
          <path d="M16 51V10q0-4 5-4v44Z" fill="#342225" opacity=".3" />
        </g>
        <text x="38" y="18" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="10" fill="#281e20" stroke="none">
          DUNE
        </text>
      </g>
    </Illustration>
  )
}

export function TachometerIcon() {
  return (
    <Illustration>
      <circle cx="36" cy="32" r="27" fill="#24272e" strokeWidth="2" />
      <path d="M20 48a22.6 22.6 0 1 1 32 0" stroke="#fff7eb" strokeWidth="1.5" />
      <path d="M52 16a22.6 22.6 0 0 1 0 32" stroke="#ff5143" strokeWidth="4" />
      {Array.from({ length: 13 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${(i - 6) * 22.5} 36 32)`}
          d={i % 2 ? 'M36 10v2' : 'M36 10v5'}
          stroke={i >= 8 ? '#ff5143' : '#fff7eb'}
          strokeWidth="2"
        />
      ))}
      <path d="M31 38 49 19" stroke="#ff892f" strokeWidth="3" />
      <circle cx="36" cy="32" r="4" fill="#ff892f" stroke="#24272e" strokeWidth="1.5" />
      <path d="M30 47h12" stroke="#fff7eb" />
    </Illustration>
  )
}
