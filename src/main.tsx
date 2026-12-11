import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './app/App'
import { FavoritesProvider } from './app/providers/FavoritesProvider'
import { PlannerProvider } from './app/providers/PlannerProvider'
import { RecipeCatalogProvider } from './app/providers/RecipeCatalogProvider'
import './app/styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <RecipeCatalogProvider>
        <FavoritesProvider>
          <PlannerProvider>
            <App />
          </PlannerProvider>
        </FavoritesProvider>
      </RecipeCatalogProvider>
    </BrowserRouter>
  </StrictMode>,
)
