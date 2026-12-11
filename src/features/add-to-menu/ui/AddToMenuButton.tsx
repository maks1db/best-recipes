import { usePlanner } from '@/app/providers/usePlanner'
import type { Recipe } from '@/entities/recipe/model/types'
import { CalendarPlus, Check } from 'lucide-react'

export function AddToMenuButton({
  recipe,
  compact = false,
}: {
  recipe: Recipe
  compact?: boolean
}) {
  const { items, addRecipe } = usePlanner()
  const added = items.some((item) => item.recipeId === recipe.id)

  return (
    <button
      className={compact ? 'recipe-card__add' : 'button button--primary'}
      type="button"
      onClick={() => addRecipe(recipe.id, recipe.servings)}
      disabled={added}
      title={added ? 'Рецепт уже в меню' : 'Добавить в меню'}
      aria-label={compact ? `Добавить «${recipe.title}» в меню` : undefined}
    >
      {added ? <Check size={compact ? 19 : 18} /> : <CalendarPlus size={compact ? 19 : 18} />}
      {!compact && (added ? 'Добавлено в меню' : 'В меню на неделю')}
    </button>
  )
}
