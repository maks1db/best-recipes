import { AlertCircle, LoaderCircle } from 'lucide-react'

export function CatalogState({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  return (
    <div className="empty-state catalog-state">
      {error ? (
        <AlertCircle size={38} />
      ) : (
        <LoaderCircle className="catalog-state__spinner" size={38} />
      )}
      <h2>{error ? 'Не удалось прочитать каталог' : 'Открываем кулинарную книгу…'}</h2>
      {error && <p>{error}</p>}
      {error && onRetry && (
        <button className="button button--primary" type="button" onClick={onRetry}>
          Попробовать снова
        </button>
      )}
    </div>
  )
}
