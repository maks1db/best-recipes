import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { buildShoppingList } from '@/entities/menu/model/shopping'
import { weekDays, type PublishedMenu } from '@/entities/menu/model/types'
import { getRecipeAssetUrl, getRecipeById } from '@/entities/recipe/model/recipes'
import { pluralizePortions } from '@/shared/lib/format'
import { useCopy } from '@/shared/lib/useCopy'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { ShoppingList } from '@/widgets/shopping-list/ui/ShoppingList'
import { motion } from 'motion/react'
import { ArrowRight, Check, Copy, ShoppingBasket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './MenuPage.css'

export function MenuPage() {
  const { id = '' } = useParams()
  const { recipes, status: recipesStatus, error: recipesError, reload } = useRecipeCatalog()
  const [menu, setMenu] = useState<PublishedMenu | null>(null)
  const [error, setError] = useState(false)
  const { copied, copy } = useCopy()
  useDocumentTitle(menu?.title ?? 'Меню на неделю')

  useEffect(() => {
    let active = true
    fetch(`/data/menus/${encodeURIComponent(id)}.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Menu not found')
        return response.json() as Promise<PublishedMenu>
      })
      .then((data) => {
        if (active) setMenu(data)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
  }, [id])

  if (error) {
    return (
      <section className="empty-state container menu-not-found">
        <h1>Меню не найдено</h1>
        <p>Проверьте ссылку или соберите своё меню на неделю.</p>
        <Link className="button button--primary" to="/planner">
          Собрать меню
        </Link>
      </section>
    )
  }

  if (!menu || recipesStatus === 'loading')
    return (
      <div className="menu-loading container">
        <span />
        <p>Собираем продукты…</p>
      </div>
    )
  if (recipesStatus === 'error') {
    return (
      <section className="empty-state container menu-not-found">
        <h1>Не удалось загрузить рецепты</h1>
        <p>{recipesError}</p>
        <button className="button button--primary" type="button" onClick={reload}>
          Попробовать снова
        </button>
      </section>
    )
  }

  const shoppingItems = buildShoppingList(menu.items, recipes)

  return (
    <PageTransition className="menu-page">
      <header className="menu-hero">
        <div className="container">
          <span className="eyebrow">Меню на неделю</span>
          <h1>{menu.title}</h1>
          <p>{menu.description}</p>
          <div className="menu-hero__meta">
            <span>{menu.items.length} рецептов</span>
            <span>{shoppingItems.length} продуктов</span>
            <span>7 дней</span>
          </div>
          <button
            className="button button--light no-print"
            type="button"
            onClick={() => void copy(window.location.href)}
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
          </button>
        </div>
      </header>

      <div className="container menu-layout">
        <section className="menu-recipes" aria-labelledby="menu-recipes-title">
          <div className="section-heading">
            <span className="eyebrow">План на неделю</span>
            <h2 id="menu-recipes-title">Что готовим</h2>
          </div>
          {weekDays.map((day) => {
            const dayItems = menu.items.filter((item) => item.day === day.id)
            if (dayItems.length === 0) return null
            return (
              <div className="menu-day" key={day.id}>
                <h3>
                  <span>{day.short}</span>
                  {day.label}
                </h3>
                <div className="menu-day__recipes">
                  {dayItems.map((item, index) => {
                    const recipe = getRecipeById(recipes, item.recipeId)
                    if (!recipe) return null
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08 }}
                      >
                        <Link className="menu-recipe" to={`/recipes/${recipe.slug}`}>
                          <img src={getRecipeAssetUrl(recipe.cover)} alt={recipe.title} />
                          <span>
                            <strong>{recipe.title}</strong>
                            <small>
                              {item.servings} {pluralizePortions(item.servings)} · {recipe.time} мин
                            </small>
                          </span>
                          <ArrowRight size={19} />
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </section>
        <aside className="menu-shopping">
          <div className="menu-shopping__heading">
            <ShoppingBasket size={23} />
            <div>
              <span className="eyebrow">В магазин</span>
              <h2>Что купить</h2>
            </div>
          </div>
          <ShoppingList items={shoppingItems} />
        </aside>
      </div>
    </PageTransition>
  )
}
