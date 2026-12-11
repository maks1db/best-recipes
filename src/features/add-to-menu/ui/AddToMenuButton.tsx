import { usePlanner } from '@/app/providers/usePlanner'
import { weekDays, type DayId } from '@/entities/menu/model/types'
import type { Recipe } from '@/entities/recipe/model/types'
import { Modal } from '@/shared/ui/Modal'
import { CalendarPlus, Check } from 'lucide-react'
import { useState } from 'react'

export function AddToMenuButton({
  recipe,
  compact = false,
}: {
  recipe: Recipe
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [addedDay, setAddedDay] = useState<DayId | null>(null)
  const { addRecipe } = usePlanner()

  const selectDay = (day: DayId) => {
    addRecipe(recipe.id, day, recipe.servings)
    setAddedDay(day)
    window.setTimeout(() => setOpen(false), 500)
  }

  return (
    <>
      <button
        className={compact ? 'recipe-card__add' : 'button button--primary'}
        type="button"
        onClick={() => {
          setAddedDay(null)
          setOpen(true)
        }}
        aria-label={compact ? `Добавить «${recipe.title}» в меню` : undefined}
      >
        <CalendarPlus size={compact ? 19 : 18} />
        {!compact && 'В меню на неделю'}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Когда приготовим?"
        eyebrow="Меню на неделю"
      >
        <p className="modal__description">{recipe.title}</p>
        <div className="day-picker">
          {weekDays.map((day) => (
            <button
              type="button"
              key={day.id}
              className={addedDay === day.id ? 'is-added' : ''}
              onClick={() => selectDay(day.id)}
            >
              <span>{day.short}</span>
              {day.label}
              {addedDay === day.id && <Check size={18} />}
            </button>
          ))}
        </div>
      </Modal>
    </>
  )
}
