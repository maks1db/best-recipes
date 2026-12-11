import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadRecipes } from '@/entities/recipe/api/loadRecipes'
import type { Recipe } from '@/entities/recipe/model/types'
import { RecipeCatalogContext } from './recipe-catalog-context'

export function RecipeCatalogProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadRecipes(controller.signal)
      .then((data) => {
        setRecipes(data)
        setStatus('ready')
        setError(null)
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return
        setStatus('error')
        setError(reason instanceof Error ? reason.message : 'Не удалось прочитать каталог')
      })
    return () => controller.abort()
  }, [attempt])

  const value = useMemo(
    () => ({ recipes, status, error, reload: () => setAttempt((value) => value + 1) }),
    [recipes, status, error],
  )

  return <RecipeCatalogContext.Provider value={value}>{children}</RecipeCatalogContext.Provider>
}
