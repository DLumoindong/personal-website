import { useId, useState } from 'react'
import { Smile, Folder, Planet, Briefcase } from './CardIcons.jsx'

const sections = [
  {
    title: 'About me',
    icon: Smile,
    text: 'I’m Deo. This is where I share what I’m building, what I’m learning, and the things that catch my eye.',
  },
  {
    title: 'Projects',
    icon: Folder,
    text: 'My first project here is the site itself. It runs on React and Vite. Try the theme switch to see the sun set over the lake.',
  },
  {
    title: 'Interests',
    icon: Planet,
    text: 'I’m exploring interactive design, especially how small details like a changing illustration can make a website feel personal.',
  },
  {
    title: 'Experience',
    icon: Briefcase,
    text: 'I’m currently working on this personal site, experimenting with React components, responsive layouts, and SVG illustrations.',
  },
]

export default function ProfileCards() {
  return (
    <div className="cards">
      {sections.map(section => <ProfileCard key={section.title} {...section} />)}
    </div>
  )
}

function ProfileCard({ title, icon: Icon, text }) {
  const [expanded, setExpanded] = useState(false)
  const detailsId = useId()

  return (
    <button
      className="card"
      type="button"
      aria-expanded={expanded}
      aria-label={title}
      aria-describedby={expanded ? detailsId : undefined}
      onClick={() => setExpanded(open => !open)}
    >
      <span className="card-heading">
        <Icon />
        <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 9 7 7 7-7" />
        </svg>
        {title}
      </span>
      <span className="card-details" id={detailsId} aria-hidden={!expanded}>
        <span>{text}</span>
      </span>
    </button>
  )
}
