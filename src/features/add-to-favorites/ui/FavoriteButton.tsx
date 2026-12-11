import { useFavorites } from '@/app/providers/useFavorites'
import type { Recipe } from '@/entities/recipe/model/types'
import { Heart } from 'lucide-react'
import { motion } from 'motion/react'

export function FavoriteButton({ recipe, compact = false }: { recipe: Recipe; compact?: boolean }) {
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorite = isFavorite(recipe.id)
  const label = favorite ? 'Удалить из избранного' : 'Добавить в избранное'

  return (
    <button
      className={`${compact ? 'recipe-card__favorite' : 'button button--outline favorite-button'}${favorite ? ' is-active' : ''}`}
      type="button"
      onClick={() => toggleFavorite(recipe.id)}
      title={label}
      aria-label={compact ? `${label}: «${recipe.title}»` : undefined}
      aria-pressed={favorite}
    >
      <motion.span
        key={String(favorite)}
        initial={{ scale: 0.65, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 450, damping: 18 }}
      >
        <Heart size={compact ? 20 : 18} fill={favorite ? 'currentColor' : 'none'} />
      </motion.span>
      {!compact && (favorite ? 'В избранном' : 'В избранное')}
    </button>
  )
}
