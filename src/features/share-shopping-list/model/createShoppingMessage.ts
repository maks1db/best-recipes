import {
  formatShoppingAmount,
  groupShoppingList,
  sectionLabels,
  type ShoppingItem,
} from '@/entities/menu/model/shopping'

export function createShoppingMessage(items: ShoppingItem[], title: string) {
  const groups = groupShoppingList(items)
    .map(([section, products]) =>
      [
        sectionLabels[section].toUpperCase(),
        ...products.map((item) => `— ${item.name}: ${formatShoppingAmount(item)}`),
      ].join('\n'),
    )
    .join('\n\n')

  return `${title}\n\n${groups}`
}
