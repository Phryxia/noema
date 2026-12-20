export const EXPLORE_SOURCE_PREFIX = 'Harvest via NOEMA system exploration'

export function createSource(relationId: string, prefix: string): string {
  return `${prefix}, rid=${relationId}`
}
