import { checkIsRetiredRelation } from './checkIsRetiredRelation'

export function omitRetiredRelations<T extends { type: string }>(stored: T[]): T[] {
  return stored.filter((relation) => !checkIsRetiredRelation(relation))
}
