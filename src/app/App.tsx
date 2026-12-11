import { HomePage } from '@/pages/home/ui/HomePage'
import { MenuPage } from '@/pages/menu/ui/MenuPage'
import { NotFoundPage } from '@/pages/not-found/ui/NotFoundPage'
import { PlannerPage } from '@/pages/planner/ui/PlannerPage'
import { RecipePage } from '@/pages/recipe/ui/RecipePage'
import { RecipesPage } from '@/pages/recipes/ui/RecipesPage'
import { SiteFooter } from '@/widgets/site-footer/ui/SiteFooter'
import { SiteHeader } from '@/widgets/site-header/ui/SiteHeader'
import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <SiteHeader />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/favorites" element={<RecipesPage favoritesOnly />} />
          <Route path="/recipes/:slug" element={<RecipePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
    </>
  )
}
