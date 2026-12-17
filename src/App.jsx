import { useState } from 'react'
import landscape from './landscape.svg'
import ProfileCards from './ProfileCards.jsx'

export default function App() {
  const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)

  return (
    <main data-theme={dark ? 'dark' : 'light'}>
      <ThemeSwitch dark={dark} onToggle={() => setDark(!dark)} />
      <div className="home">
        <img className="landscape" src={landscape} width="400" height="200" alt="" />
        <h1>Hi, I’m Deo<span>.</span></h1>
        <p>Welcome to my little corner of the internet.</p>
        <ProfileCards />
      </div>
    </main>
  )
}

function ThemeSwitch({ dark, onToggle }) {
  return (
    <button
      className="theme-switch"
      type="button"
      role="switch"
      aria-label="Dark mode"
      aria-checked={dark}
      onClick={onToggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
      </svg>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 14A9.3 9.3 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z" />
      </svg>
    </button>
  )
}
