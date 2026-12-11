import { FavoriteButton } from '@/features/add-to-favorites/ui/FavoriteButton'
import { AddToMenuButton } from '@/features/add-to-menu/ui/AddToMenuButton'
import { formatTime } from '@/shared/lib/format'
import { motion } from 'motion/react'
import { ArrowUpRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCategoryLabel } from '../model/categories'
import { getRecipeAssetUrl } from '../model/recipes'
import type { Recipe } from '../model/types'

export function RecipeCard({ recipe, index = 0 }: { recipe: Recipe; index?: number }) {
  return (
    <motion.article
      className="recipe-card"
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.28) }}
    >
      <div className="recipe-card__media">
        <Link to={`/recipes/${recipe.slug}`} aria-label={`Открыть рецепт «${recipe.title}»`}>
          <motion.img
            src={getRecipeAssetUrl(recipe.cover)}
            alt={recipe.title}
            loading="lazy"
            whileHover={{ scale: 1.045 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </Link>
        <span className="recipe-card__category">{getCategoryLabel(recipe.category)}</span>
        <FavoriteButton recipe={recipe} compact />
        <AddToMenuButton recipe={recipe} compact />
      </div>
      <div className="recipe-card__body">
        <div className="recipe-card__meta">
          <span>
            <Clock3 size={15} />
            {formatTime(recipe.time)}
          </span>
          <span>{recipe.difficulty}</span>
        </div>
        <Link to={`/recipes/${recipe.slug}`} className="recipe-card__title-link">
          <h3>{recipe.title}</h3>
          <ArrowUpRight size={22} />
        </Link>
        <p>{recipe.description}</p>
      </div>
    </motion.article>
  )
}
