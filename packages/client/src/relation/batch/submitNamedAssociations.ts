import { BATCH_CHUNK_SIZE } from './consts'
import { createBatchEntry, submitNamedAssociationIn } from './submitNamedAssociation'
import type { BatchResultEntry } from './types'
import {
  createWriteCounts,
  recordWriteCounts,
  RelationWriteStoreNames,
} from '../relationWriteTx'
import type { ResolvedWord } from '../../qna/types'
import { runWriteTransaction } from '../../uim/runWriteTransaction'
import { getErrorMessage } from '../../utils/getErrorMessage'

export async function submitNamedAssociations(
  tuples: ResolvedWord[][],
): Promise<BatchResultEntry[]> {
  const entries = await submitNamedAssociationChunks(tuples)
  if (entries.length && entries.every((entry) => entry.outcome.kind === 'duplicate')) {
    throw new Error('모든 관계가 이미 있습니다')
  }
  return entries
}

export async function submitNamedAssociationChunks(
  tuples: ResolvedWord[][],
): Promise<BatchResultEntry[]> {
  const counts = createWriteCounts()
  const entries: BatchResultEntry[] = []
  for (let start = 0; start < tuples.length; start += BATCH_CHUNK_SIZE) {
    const chunk = tuples.slice(start, start + BATCH_CHUNK_SIZE)
    const { chunkEntries, relationCount } = await submitChunk(chunk)
    counts.relations += relationCount
    chunkEntries.forEach((entry) => entries.push(entry))
  }
  await recordWriteCounts(counts)
  return entries
}

interface SubmittedChunk {
  chunkEntries: BatchResultEntry[]
  relationCount: number
}

async function submitChunk(chunk: ResolvedWord[][]): Promise<SubmittedChunk> {
  try {
    return await submitTuples(chunk)
  } catch {
    return submitOneByOne(chunk)
  }
}

async function submitOneByOne(chunk: ResolvedWord[][]): Promise<SubmittedChunk> {
  const chunkEntries: BatchResultEntry[] = []
  let relationCount = 0
  for (const tuple of chunk) {
    try {
      const submitted = await submitTuples([tuple])
      relationCount += submitted.relationCount
      chunkEntries.push(submitted.chunkEntries[0])
    } catch (error) {
      const outcome = { kind: 'failure' as const, reason: getErrorMessage(error) }
      chunkEntries.push(createBatchEntry(tuple, null, outcome))
    }
  }
  return { chunkEntries, relationCount }
}

async function submitTuples(tuples: ResolvedWord[][]): Promise<SubmittedChunk> {
  const counts = createWriteCounts()
  const chunkEntries = await runWriteTransaction(
    RelationWriteStoreNames,
    async (transaction) => {
      const written: BatchResultEntry[] = []
      for (const tuple of tuples) {
        written.push(await submitNamedAssociationIn(transaction, tuple, counts))
      }
      return written
    },
  )
  return { chunkEntries, relationCount: counts.relations }
}
