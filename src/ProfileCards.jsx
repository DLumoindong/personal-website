import { useId, useState } from 'react'
import { BayernMunichShirtIcon, NissanSkylineR32Icon, DunePaperbackIcon, TachometerIcon } from './CardIcons.jsx'

const sections = [
  {
    title: 'About me',
    icon: BayernMunichShirtIcon,
    text: 'Hey, I’m Deo. I’m into building things for the web, Japanese cars, football, and getting lost in science fiction. This is my little space to share it all.',
  },
  {
    title: 'Projects',
    icon: NissanSkylineR32Icon,
    text: 'My first project here is the site itself. It runs on React and Vite. Try the theme switch to see the sun set over the lake.',
  },
  {
    title: 'Interests',
    icon: DunePaperbackIcon,
    text: 'My favorite JDM car is the Nissan Skyline GT-R R32. I support Bayern Munich, and my favorite sci-fi novel is Frank Herbert’s Dune.',
  },
  {
    title: 'Experience',
    icon: TachometerIcon,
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
