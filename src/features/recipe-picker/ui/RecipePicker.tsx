import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { getRecipeAssetUrl } from '@/entities/recipe/model/recipes'
import { formatTime } from '@/shared/lib/format'
import { Modal } from '@/shared/ui/Modal'
import { SearchBar } from '@/shared/ui/SearchBar'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import './RecipePicker.css'

interface RecipePickerProps {
  open: boolean
  onClose: () => void
  onSelect: (recipeId: string) => void
}

export function RecipePicker({ open, onClose, onSelect }: RecipePickerProps) {
  const { recipes } = useRecipeCatalog()
  const [query, setQuery] = useState('')
  const filtered = recipes.filter((recipe) =>
    [recipe.title, ...recipe.tags]
      .join(' ')
      .toLocaleLowerCase('ru')
      .includes(query.toLocaleLowerCase('ru')),
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Добавить рецепт"
      eyebrow="Рецепты"
      className="recipe-picker"
    >
      <SearchBar
        initialValue={query}
        onSearch={setQuery}
        onValueChange={setQuery}
        placeholder="Название или ингредиент…"
        autoFocus
      />
      <div className="recipe-picker__list">
        {filtered.map((recipe) => (
          <button key={recipe.id} type="button" onClick={() => onSelect(recipe.id)}>
            <img src={getRecipeAssetUrl(recipe.cover)} alt="" />
            <span>
              <strong>{recipe.title}</strong>
              <small>
                {formatTime(recipe.time)} · {recipe.servings} порции
              </small>
            </span>
            <Plus size={19} />
          </button>
        ))}
        {filtered.length === 0 && <p>Ничего не нашлось. Попробуйте другой запрос.</p>}
      </div>
    </Modal>
  )
}
