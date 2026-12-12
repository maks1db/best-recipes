import {
  formatShoppingAmount,
  groupShoppingList,
  sectionLabels,
  type ShoppingItem,
} from '@/entities/menu/model/shopping'
import { ShareShoppingList } from '@/features/share-shopping-list/ui/ShareShoppingList'
import { useCopy } from '@/shared/lib/useCopy'
import { Check, Clipboard, Printer } from 'lucide-react'
import { useState } from 'react'
import './ShoppingList.css'

export function ShoppingList({
  items,
  showActions = true,
}: {
  items: ShoppingItem[]
  showActions?: boolean
}) {
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const { copied, copy } = useCopy()
  const groups = groupShoppingList(items)

  const toggle = (id: string) => {
    const next = new Set(checked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setChecked(next)
  }

  const copyList = () => {
    const text = groups
      .map(([section, products]) =>
        [
          sectionLabels[section].toUpperCase(),
          ...products.map((item) => `— ${item.name}: ${formatShoppingAmount(item)}`),
        ].join('\n'),
      )
      .join('\n\n')
    void copy(`Список покупок\n\n${text}`)
  }

  if (items.length === 0) {
    return (
      <div className="shopping-empty">Добавьте рецепты в меню — список покупок появится здесь.</div>
    )
  }

  return (
    <div className="shopping-list">
      {showActions && <ShareShoppingList items={items} title="Что купить на неделю" />}
      {showActions && (
        <div className="shopping-list__actions no-print">
          <button type="button" onClick={copyList}>
            {copied ? <Check size={16} /> : <Clipboard size={16} />}
            {copied ? 'Скопировано' : 'Скопировать'}
          </button>
          <button type="button" onClick={() => window.print()}>
            <Printer size={16} />
            Распечатать
          </button>
        </div>
      )}
      <div className="shopping-list__progress">
        <span>
          {checked.size} из {items.length} собрано
        </span>
        <div>
          <span style={{ width: `${(checked.size / items.length) * 100}%` }} />
        </div>
      </div>
      {groups.map(([section, products]) => (
        <section className="shopping-group" key={section}>
          <h3>
            {sectionLabels[section]}
            <span>{products.length}</span>
          </h3>
          <ul>
            {products.map((item) => (
              <li key={item.id} className={checked.has(item.id) ? 'is-checked' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked.has(item.id)}
                    onChange={() => toggle(item.id)}
                  />
                  <span className="custom-checkbox">
                    <Check size={13} />
                  </span>
                  <span>{item.name}</span>
                  <strong>{formatShoppingAmount(item)}</strong>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
