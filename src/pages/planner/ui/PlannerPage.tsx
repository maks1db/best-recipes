import { usePlanner } from '@/app/providers/usePlanner'
import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { buildShoppingList } from '@/entities/menu/model/shopping'
import { weekDays, type DayId, type PublishedMenu } from '@/entities/menu/model/types'
import { getRecipeAssetUrl, getRecipeById } from '@/entities/recipe/model/recipes'
import { RecipePicker } from '@/features/recipe-picker/ui/RecipePicker'
import { pluralizePortions } from '@/shared/lib/format'
import { useCopy } from '@/shared/lib/useCopy'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Modal } from '@/shared/ui/Modal'
import { PageTransition } from '@/shared/ui/PageTransition'
import { ShoppingList } from '@/widgets/shopping-list/ui/ShoppingList'
import { AnimatePresence, motion } from 'motion/react'
import {
  Check,
  Copy,
  Download,
  Link2,
  Minus,
  Plus,
  Share2,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './PlannerPage.css'

export function PlannerPage() {
  const { items, addRecipe, removeRecipe, updateServings, clearMenu } = usePlanner()
  const { recipes } = useRecipeCatalog()
  const [pickerDay, setPickerDay] = useState<DayId | null>(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [publication, setPublication] = useState<PublishedMenu | null>(null)
  const { copied, copy } = useCopy()
  const shoppingItems = useMemo(() => buildShoppingList(items, recipes), [items, recipes])
  useDocumentTitle('Меню на неделю')

  const openPublication = () => {
    const id = `week-${Date.now().toString(36)}`
    setPublication({
      id,
      title: 'Моё меню на неделю',
      description: 'Подборка рецептов и список покупок на неделю.',
      createdAt: new Date().toISOString().slice(0, 10),
      items,
    })
    setPublishOpen(true)
  }

  const downloadPublication = () => {
    if (!publication) return
    const blob = new Blob([JSON.stringify(publication, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${publication.id}.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const publicationUrl = publication ? `${window.location.origin}/menu/${publication.id}` : ''

  return (
    <PageTransition className="planner-page container">
      <header className="planner-header">
        <div>
          <h1>Меню на неделю</h1>
          <p>Список покупок обновляется автоматически.</p>
        </div>
        <div className="planner-header__actions no-print">
          {items.length > 0 && (
            <button className="button button--ghost" type="button" onClick={clearMenu}>
              <Trash2 size={16} />
              Очистить
            </button>
          )}
          <button
            className="button button--primary"
            type="button"
            onClick={openPublication}
            disabled={items.length === 0}
          >
            <Share2 size={17} />
            Опубликовать меню
          </button>
        </div>
      </header>

      <div className="planner-layout">
        <section className="planner-board" aria-label="Рецепты по дням недели">
          {weekDays.map((day, dayIndex) => {
            const dayItems = items.filter((item) => item.day === day.id)
            return (
              <motion.div
                className="planner-day"
                key={day.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: dayIndex * 0.05 }}
              >
                <header>
                  <span>{day.short}</span>
                  <h2>{day.label}</h2>
                  <small>{dayItems.length || ''}</small>
                </header>
                <div className="planner-day__items">
                  <AnimatePresence initial={false}>
                    {dayItems.map((item) => {
                      const recipe = getRecipeById(recipes, item.recipeId)
                      if (!recipe) return null
                      return (
                        <motion.article
                          className="planner-recipe"
                          key={item.id}
                          layout
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, x: -20, height: 0 }}
                        >
                          <Link to={`/recipes/${recipe.slug}`}>
                            <img src={getRecipeAssetUrl(recipe.cover)} alt="" />
                          </Link>
                          <div className="planner-recipe__content">
                            <Link to={`/recipes/${recipe.slug}`}>{recipe.title}</Link>
                            <div className="planner-recipe__servings">
                              <button
                                type="button"
                                onClick={() => updateServings(item.id, item.servings - 1)}
                                aria-label="Уменьшить порции"
                              >
                                <Minus size={12} />
                              </button>
                              <span>
                                {item.servings} {pluralizePortions(item.servings)}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateServings(item.id, item.servings + 1)}
                                aria-label="Увеличить порции"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </div>
                          <button
                            className="planner-recipe__remove"
                            type="button"
                            onClick={() => removeRecipe(item.id)}
                            aria-label={`Удалить ${recipe.title}`}
                          >
                            <X size={15} />
                          </button>
                        </motion.article>
                      )
                    })}
                  </AnimatePresence>
                  <button
                    className="planner-day__add"
                    type="button"
                    onClick={() => setPickerDay(day.id)}
                  >
                    <Plus size={15} />
                    Добавить рецепт
                  </button>
                </div>
              </motion.div>
            )
          })}
        </section>

        <aside className="planner-shopping">
          <div className="planner-shopping__heading">
            <span>
              <ShoppingBasket size={20} />
            </span>
            <div>
              <h2>Список покупок</h2>
              <p>{shoppingItems.length} позиций на всю неделю</p>
            </div>
          </div>
          <ShoppingList items={shoppingItems} />
        </aside>
      </div>

      <RecipePicker
        open={pickerDay !== null}
        onClose={() => setPickerDay(null)}
        onSelect={(recipeId) => {
          if (!pickerDay) return
          const recipe = getRecipeById(recipes, recipeId)
          if (recipe) addRecipe(recipeId, pickerDay, recipe.servings)
          setPickerDay(null)
        }}
      />

      <Modal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        title="Меню готово к публикации"
        eyebrow="JSON + постоянная ссылка"
      >
        <div className="publish-steps">
          <div>
            <span>1</span>
            <p>
              Скачайте файл и сохраните его как
              <br />
              <code>public/data/menus/{publication?.id}.json</code>
            </p>
          </div>
          <button className="button button--primary" type="button" onClick={downloadPublication}>
            <Download size={17} />
            Скачать JSON
          </button>
          <div>
            <span>2</span>
            <p>После сохранения файла меню будет доступно по этой ссылке:</p>
          </div>
          <button className="publish-link" type="button" onClick={() => void copy(publicationUrl)}>
            <Link2 size={17} />
            <span>{publicationUrl}</span>
            {copied ? <Check size={17} /> : <Copy size={17} />}
          </button>
          <small>Для публикации на сайте пересоберите проект после добавления файла.</small>
        </div>
      </Modal>
    </PageTransition>
  )
}
