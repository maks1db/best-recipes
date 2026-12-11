export const formatAmount = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(rounded)
}

export const formatTime = (minutes: number) => {
  if (minutes < 60) return `${minutes} мин`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`
}

export const pluralizePortions = (count: number) => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'порция'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'порции'
  return 'порций'
}
