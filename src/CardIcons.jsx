function Illustration({ children }) {
  return (
    <svg className="illustration" viewBox="0 0 72 64" aria-hidden="true">
      {children}
    </svg>
  )
}

export function Smile() {
  return (
    <Illustration>
      <g transform="rotate(-13 32 34)">
        <circle cx="32" cy="34" r="23" fill="var(--accent)" stroke="none" />
        <g fill="#252421" stroke="none">
          <ellipse cx="25" cy="29" rx="2" ry="4.5" />
          <ellipse cx="39" cy="29" rx="2" ry="4.5" />
        </g>
        <path d="M20 38c4 12 20 12 24 0" stroke="#252421" strokeWidth="3" />
      </g>
      <path d="M57 4q0 9 8 9-8 1-8 9-1-8-8-9 7 0 8-9Z" fill="currentColor" />
      <path d="M8 9l4 5M2 19l5 1" />
    </Illustration>
  )
}

export function Folder() {
  return (
    <Illustration>
      <g transform="rotate(-6 36 32)">
        <path d="M6 50V15q0-4 4-4h15l7 7h22q4 0 4 4v29Z" fill="var(--surface)" />
        <path d="M17 40V23h41v17" fill="var(--surface)" />
        <path d="M6 50l7-19q1-3 5-3h45q4 0 2 5l-6 18q-1 3-5 3H10q-4 0-4-4Z" fill="var(--accent)" stroke="none" />
        <path d="M30 36l-6 5 5 5m14-10 6 5-7 5m-3-12-6 14" stroke="#252421" />
      </g>
    </Illustration>
  )
}

export function Planet() {
  return (
    <Illustration>
      <g transform="rotate(-28 35 34)">
        <circle cx="35" cy="34" r="21" fill="var(--accent)" stroke="none" />
        <path d="M15 27C-9 29-2 42 35 42s44-13 20-15" />
        <path d="M25 22q5-5 13-4" stroke="var(--surface)" />
      </g>
      <path d="M11 7v12m-6-6h12m43 32v10m-5-5h10" />
      <circle cx="53" cy="6" r="2" fill="currentColor" stroke="none" />
    </Illustration>
  )
}

export function Briefcase() {
  return (
    <Illustration>
      <g transform="rotate(6 35 34)">
        <rect x="8" y="18" width="54" height="36" rx="5" fill="var(--accent)" stroke="none" />
        <path d="M24 18v-4a6 6 0 0 1 6-6h10a6 6 0 0 1 6 6v4" strokeWidth="4" />
        <path d="M8 29q27 13 54 0M18 18v36m34-36v36" stroke="#252421" />
        <rect x="30" y="31" width="10" height="10" rx="2" stroke="#252421" fill="var(--surface)" />
      </g>
    </Illustration>
  )
}
