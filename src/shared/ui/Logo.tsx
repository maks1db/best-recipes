import { Link } from 'react-router-dom'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link className={`logo${light ? ' logo--light' : ''}`} to="/" aria-label="Соль — на главную">
      <svg className="logo__mark" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6M31.3 8.7 8.7 31.3" />
        <circle cx="20" cy="20" r="4.5" />
      </svg>
      <span>соль</span>
    </Link>
  )
}
