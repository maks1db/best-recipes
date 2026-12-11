import { useContext } from 'react'
import { RecipeCatalogContext } from './recipe-catalog-context'

export const useRecipeCatalog = () => {
  const context = useContext(RecipeCatalogContext)
  if (!context) throw new Error('useRecipeCatalog must be used inside RecipeCatalogProvider')
  return context
}
