import { hydrateTagEntries } from './hydrateTagEntries'
import type { TagEntry, TagTarget } from './types'
import { getRelationsBySide } from '../relation/getRelationsBySide'
import type { TagRelation } from '../relation/types'

export async function getTagEntries(target: TagTarget): Promise<TagEntry[]> {
  return hydrateTagEntries(await getTagRelations(target))
}

export function getTagRelations(target: TagTarget): Promise<TagRelation[]> {
  return getRelationsBySide<TagRelation>(target.id, 'from', 'Tag')
}

export function getTagRelationsByWord(wordId: string): Promise<TagRelation[]> {
  return getRelationsBySide<TagRelation>(wordId, 'to', 'Tag')
}
