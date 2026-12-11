import { usePlanner } from '@/app/providers/usePlanner'
import { Logo } from '@/shared/ui/Logo'
import { CalendarDays, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import './SiteHeader.css'

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { items } = usePlanner()

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Logo />
        <button
          className="site-header__toggle icon-button"
          type="button"
          aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav
          className={`site-header__nav${menuOpen ? ' is-open' : ''}`}
          aria-label="Основная навигация"
        >
          <NavLink to="/catalog" onClick={() => setMenuOpen(false)}>
            Рецепты
          </NavLink>
          <NavLink to="/favorites" onClick={() => setMenuOpen(false)}>
            Избранное
          </NavLink>
          <NavLink to="/planner" onClick={() => setMenuOpen(false)}>
            Меню на неделю
          </NavLink>
        </nav>
        <Link className="site-header__planner" to="/planner">
          <CalendarDays size={18} />
          <span>Моё меню</span>
          <span className="site-header__count">{items.length}</span>
        </Link>
      </div>
    </header>
  )
}
