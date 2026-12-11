import { Search, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

interface SearchBarProps {
  initialValue?: string
  onSearch?: (value: string) => void
  onValueChange?: (value: string) => void
  placeholder?: string
  autoFocus?: boolean
}

export function SearchBar({
  initialValue = '',
  onSearch,
  onValueChange,
  placeholder = 'Найти рецепт или продукт…',
  autoFocus = false,
}: SearchBarProps) {
  const [value, setValue] = useState(initialValue)
  const navigate = useNavigate()

  const updateValue = (nextValue: string) => {
    setValue(nextValue)
    onValueChange?.(nextValue)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const query = value.trim()
    if (onSearch) onSearch(query)
    else navigate(query ? `/catalog?q=${encodeURIComponent(query)}` : '/catalog')
  }

  return (
    <form className="search-bar" role="search" onSubmit={submit}>
      <Search size={21} aria-hidden="true" />
      <input
        value={value}
        onChange={(event) => updateValue(event.target.value)}
        placeholder={placeholder}
        aria-label="Поиск рецептов"
        autoFocus={autoFocus}
      />
      {value && (
        <button
          className="search-bar__clear"
          type="button"
          onClick={() => updateValue('')}
          aria-label="Очистить поиск"
        >
          <X size={18} />
        </button>
      )}
      <button className="button button--primary search-bar__submit" type="submit">
        Найти
      </button>
    </form>
  )
}
