import { edaAdapter } from './edaAdapter'
import { menu1000Adapter } from './menu1000Adapter'
import { povarenokAdapter } from './povarenokAdapter'

export const adapters = [menu1000Adapter, povarenokAdapter, edaAdapter]

export function getAdapter(hostname: string) {
  const normalized = hostname.toLocaleLowerCase('en')
  return adapters.find((adapter) => adapter.domains.includes(normalized))
}
