import { RetiredRelationTypes } from './consts'

export function checkIsRetiredRelation(stored: { type: string }): boolean {
  return RetiredRelationTypes.has(stored.type)
}
