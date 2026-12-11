import { Logo } from '@/shared/ui/Logo'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './SiteFooter.css'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <Logo light />
        <div className="site-footer__links">
          <div>
            <span>Рецепты</span>
            <Link to="/catalog">
              Все рецепты <ArrowUpRight size={15} />
            </Link>
            <Link to="/catalog?category=breakfast">
              Завтраки <ArrowUpRight size={15} />
            </Link>
            <Link to="/catalog?category=dinner">
              Ужины <ArrowUpRight size={15} />
            </Link>
          </div>
          <div>
            <span>Меню</span>
            <Link to="/planner">
              Меню на неделю <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <span>© 2026 Соль</span>
      </div>
    </footer>
  )
}
