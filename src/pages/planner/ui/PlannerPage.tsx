import { usePlanner } from '@/app/providers/usePlanner'
import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { buildMenuShareUrl } from '@/entities/menu/model/share'
import { buildShoppingList } from '@/entities/menu/model/shopping'
import { getRecipeAssetUrl, getRecipeById } from '@/entities/recipe/model/recipes'
import { RecipePicker } from '@/features/recipe-picker/ui/RecipePicker'
import { pluralizePortions } from '@/shared/lib/format'
import { useCopy } from '@/shared/lib/useCopy'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { ShoppingList } from '@/widgets/shopping-list/ui/ShoppingList'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy, Link2, Minus, Plus, ShoppingBasket, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import './PlannerPage.css'

export function PlannerPage() {
  const { items, addRecipe, removeRecipe, updateServings, clearMenu } = usePlanner()
  const { recipes } = useRecipeCatalog()
  const [pickerOpen, setPickerOpen] = useState(false)
  const { copied, copy } = useCopy()
  const shoppingItems = useMemo(() => buildShoppingList(items, recipes), [items, recipes])
  const shareUrl = useMemo(() => buildMenuShareUrl(items, window.location.origin), [items])
  const selectedRecipeIds = items.map((item) => item.recipeId)
  useDocumentTitle('Меню на неделю')

  return (
    <PageTransition className="planner-page container">
      <header className="planner-header">
        <div>
          <h1>Меню на неделю</h1>
          <p>Выберите блюда — список покупок и ссылка обновятся автоматически.</p>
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
            onClick={() => void copy(shareUrl)}
            disabled={items.length === 0}
          >
            {copied ? <Check size={17} /> : <Link2 size={17} />}
            {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
          </button>
        </div>
      </header>

      <div className="planner-layout">
        <section className="planner-board" aria-labelledby="planner-recipes-title">
          <div className="planner-board__header">
            <div>
              <h2 id="planner-recipes-title">Выбранные блюда</h2>
              <span>{items.length}</span>
            </div>
            <button
              className="button button--outline"
              type="button"
              onClick={() => setPickerOpen(true)}
            >
              <Plus size={16} />
              Добавить блюдо
            </button>
          </div>

          <div className="planner-recipes">
            <AnimatePresence initial={false}>
              {items.map((item) => {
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
                          disabled={item.servings === 1}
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
                          disabled={item.servings === 24}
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
            {items.length === 0 && (
              <button className="planner-empty" type="button" onClick={() => setPickerOpen(true)}>
                <Plus size={22} />
                <span>Добавьте первое блюдо</span>
              </button>
            )}
          </div>

          {items.length > 0 && (
            <div className="planner-share no-print">
              <div className="planner-share__heading">
                <Link2 size={18} />
                <span>
                  <strong>Ссылка для публикации</strong>
                  <small>В ней уже есть все блюда и порции</small>
                </span>
              </div>
              <div className="planner-share__field">
                <input
                  aria-label="Ссылка на меню"
                  readOnly
                  value={shareUrl}
                  onFocus={(event) => event.target.select()}
                />
                <button
                  type="button"
                  onClick={() => void copy(shareUrl)}
                  aria-label="Копировать ссылку"
                >
                  {copied ? <Check size={17} /> : <Copy size={17} />}
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="planner-shopping">
          <div className="planner-shopping__heading">
            <span>
              <ShoppingBasket size={20} />
            </span>
            <div>
              <h2>Список покупок</h2>
              <p>{shoppingItems.length} позиций для выбранных блюд</p>
            </div>
          </div>
          <ShoppingList items={shoppingItems} />
        </aside>
      </div>

      <RecipePicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedRecipeIds={selectedRecipeIds}
        onSelect={(recipeId) => {
          const recipe = getRecipeById(recipes, recipeId)
          if (recipe) addRecipe(recipeId, recipe.servings)
          setPickerOpen(false)
        }}
      />
    </PageTransition>
  )
}
