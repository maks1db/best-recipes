import { edaAdapter } from './edaAdapter'
import { foodAdapter } from './foodAdapter'
import { iamcookAdapter } from './iamcookAdapter'
import { menu1000Adapter } from './menu1000Adapter'
import { povarenokAdapter } from './povarenokAdapter'
import { povarAdapter } from './povarAdapter'
import { proMultivarkaAdapter } from './proMultivarkaAdapter'

export const adapters = [
  menu1000Adapter,
  povarenokAdapter,
  edaAdapter,
  foodAdapter,
  iamcookAdapter,
  proMultivarkaAdapter,
  povarAdapter,
]

export function getAdapter(hostname: string) {
  const normalized = hostname.toLocaleLowerCase('en')
  return adapters.find((adapter) => adapter.domains.includes(normalized))
}
