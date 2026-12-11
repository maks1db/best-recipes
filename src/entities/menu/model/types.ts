export const weekDays = [
  { id: 'mon', label: 'Понедельник', short: 'Пн' },
  { id: 'tue', label: 'Вторник', short: 'Вт' },
  { id: 'wed', label: 'Среда', short: 'Ср' },
  { id: 'thu', label: 'Четверг', short: 'Чт' },
  { id: 'fri', label: 'Пятница', short: 'Пт' },
  { id: 'sat', label: 'Суббота', short: 'Сб' },
  { id: 'sun', label: 'Воскресенье', short: 'Вс' },
] as const

export type DayId = (typeof weekDays)[number]['id']

export interface MenuItem {
  id: string
  day: DayId
  recipeId: string
  servings: number
}

export interface PublishedMenu {
  id: string
  title: string
  description: string
  createdAt: string
  items: MenuItem[]
}
