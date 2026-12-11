import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { CatalogState } from '@/shared/ui/CatalogState'
import { categories } from '@/entities/recipe/model/categories'
import { RecipeCard } from '@/entities/recipe/ui/RecipeCard'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { SearchBar } from '@/shared/ui/SearchBar'
import { motion } from 'motion/react'
import {
  ArrowRight,
  CakeSlice,
  Clock3,
  Coffee,
  Croissant,
  Salad,
  Soup,
  Utensils,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import './HomePage.css'

const categoryIcons = {
  breakfast: Coffee,
  soups: Soup,
  dinner: Utensils,
  salads: Salad,
  desserts: CakeSlice,
  baking: Croissant,
}

export function HomePage() {
  const { recipes, status, error, reload } = useRecipeCatalog()
  useDocumentTitle('Мои рецепты')

  return (
    <PageTransition>
      <section className="home-hero container">
        <motion.div
          className="home-hero__content"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
        >
          <h1>Мои рецепты</h1>
          <SearchBar />
          <div className="home-hero__hints">
            <span>Например:</span>
            <Link to="/recipes?q=паста">паста</Link>
            <Link to="/recipes?q=завтрак">завтрак</Link>
            <Link to="/recipes?q=тыква">тыква</Link>
          </div>
        </motion.div>
        <motion.div
          className="home-hero__visual"
          initial={{ opacity: 0, scale: 0.96, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="home-hero__image-wrap">
            <img
              src={`${import.meta.env.BASE_URL}recipes/pasta-s-tomatami-i-bazilikom/cover.svg`}
              alt="Паста с томатами и базиликом"
            />
          </div>
          <motion.div
            className="hero-note hero-note--recipe"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="hero-note__icon">
              <Clock3 size={18} />
            </span>
            <span>
              <small>25 минут</small>Паста с томатами
            </span>
          </motion.div>
          <svg className="home-hero__doodle" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M10 80c20 10 25-16 10-21-17-6-9-34 17-25 29 10 18 46-3 49-18 3-28-24-7-38 19-13 48-4 62-34" />
          </svg>
        </motion.div>
      </section>

      <section className="home-categories container" aria-labelledby="categories-title">
        <div className="section-heading section-heading--inline">
          <h2 id="categories-title">Категории</h2>
          <Link className="text-link" to="/recipes">
            Все рецепты <ArrowRight size={17} />
          </Link>
        </div>
        <div className="category-list">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.id]
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.06 }}
              >
                <Link
                  className={`category-pill category-pill--${category.id}`}
                  to={`/recipes?category=${category.id}`}
                >
                  <Icon size={22} strokeWidth={1.6} />
                  <span>{category.label}</span>
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="home-recipes container" aria-labelledby="recipes-title">
        <div className="section-heading section-heading--inline">
          <h2 id="recipes-title">Рецепты</h2>
          <Link className="text-link" to="/recipes">
            Все рецепты <ArrowRight size={17} />
          </Link>
        </div>
        {status === 'ready' ? (
          <div className="recipe-grid">
            {recipes.slice(0, 6).map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} />
            ))}
          </div>
        ) : (
          <CatalogState error={error} onRetry={reload} />
        )}
        <Link className="button button--outline home-recipes__more" to="/recipes">
          Все рецепты <ArrowRight size={18} />
        </Link>
      </section>
    </PageTransition>
  )
}
