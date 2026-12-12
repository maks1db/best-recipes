import {
  formatShoppingAmount,
  groupShoppingList,
  sectionLabels,
  type ShoppingItem,
} from '@/entities/menu/model/shopping'
import { useCopy } from '@/shared/lib/useCopy'
import { Modal } from '@/shared/ui/Modal'
import { Check, Copy, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { createShoppingMessage } from '../model/createShoppingMessage'
import './ShareShoppingList.css'

export function ShareShoppingList({ items, title }: { items: ShoppingItem[]; title: string }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [sharing, setSharing] = useState(false)
  const [feedback, setFeedback] = useState('')
  const { copy } = useCopy()
  const canShare = 'share' in navigator
  const selectedItems = useMemo(
    () => items.filter((item) => selected.has(item.id)),
    [items, selected],
  )
  const groups = groupShoppingList(items)

  const openSelection = () => {
    setSelected(new Set(items.map((item) => item.id)))
    setFeedback('')
    setOpen(true)
  }

  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const share = async () => {
    if (selectedItems.length === 0) return
    setSharing(true)
    setFeedback('')
    const text = createShoppingMessage(selectedItems, title)

    try {
      if (canShare) {
        await navigator.share({ title: 'Список покупок', text })
        setOpen(false)
      } else {
        await copy(text)
        setFeedback('Список скопирован. Вставьте его в сообщение мессенджера.')
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      setFeedback('Не удалось отправить список. Попробуйте ещё раз.')
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="share-shopping no-print">
      <button
        className="button button--primary share-shopping__trigger"
        type="button"
        onClick={openSelection}
        disabled={items.length === 0}
      >
        <Send size={17} />
        Отправить продукты
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Список в мессенджер"
        eyebrow="Для покупки в магазине"
        className="share-shopping__modal"
      >
        <p className="modal__description">
          Оставьте галочки только на тех продуктах, которые нужно купить.
        </p>
        <div className="share-shopping__selection">
          <span>
            Выбрано <strong>{selectedItems.length}</strong> из {items.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setSelected(
                selectedItems.length === items.length
                  ? new Set()
                  : new Set(items.map((item) => item.id)),
              )
            }
          >
            {selectedItems.length === items.length ? 'Снять все' : 'Выбрать все'}
          </button>
        </div>
        <div className="share-shopping__products">
          {groups.map(([section, products]) => (
            <section key={section}>
              <h3>{sectionLabels[section]}</h3>
              <ul>
                {products.map((item) => (
                  <li key={item.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={selected.has(item.id)}
                        onChange={() => toggle(item.id)}
                      />
                      <span className="custom-checkbox">
                        <Check size={14} />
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
        {feedback && (
          <p className="share-shopping__feedback" role="status">
            {feedback}
          </p>
        )}
        <button
          className="button button--primary share-shopping__send"
          type="button"
          onClick={() => void share()}
          disabled={selectedItems.length === 0 || sharing}
        >
          {canShare ? <Send size={18} /> : <Copy size={18} />}
          {sharing
            ? 'Открываем…'
            : canShare
              ? `Отправить выбранное (${selectedItems.length})`
              : 'Скопировать выбранное'}
        </button>
      </Modal>
    </div>
  )
}
