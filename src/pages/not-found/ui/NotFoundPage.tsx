import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  useDocumentTitle('Страница не найдена')
  return (
    <section className="not-found container">
      <span className="not-found__number">404</span>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к рецептам.</p>
      <Link className="button button--primary" to="/recipes">
        <ArrowLeft size={18} /> К рецептам
      </Link>
    </section>
  )
}
