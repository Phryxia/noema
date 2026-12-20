import {
  DAY_ACC_STORE,
  DAY_DELTA_STORE,
  HOUR_ACC_STORE,
  HOUR_DELTA_STORE,
  UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
  UNIVERSAL_RELATION_CREATED_AT_INDEX,
  UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
  UNIVERSAL_WORD_CREATED_AT_INDEX,
  WEEK_ACC_STORE,
  WEEK_DELTA_STORE,
} from '../consts'
import type { ChartMode, CountKind, TimeUnit } from './types'

export const CountKinds: CountKind[] = [
  'wordCount',
  'sentenceCount',
  'documentCount',
  'relationCount',
]

export const CountIndexNames: Record<CountKind, string> = {
  wordCount: UNIVERSAL_WORD_CREATED_AT_INDEX,
  sentenceCount: UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
  documentCount: UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
  relationCount: UNIVERSAL_RELATION_CREATED_AT_INDEX,
}

export const TimeUnits: TimeUnit[] = ['hour', 'day', 'week']

export const ChartModes: ChartMode[] = ['delta', 'acc']

export const CountStores: Record<TimeUnit, Record<ChartMode, string>> = {
  hour: { delta: HOUR_DELTA_STORE, acc: HOUR_ACC_STORE },
  day: { delta: DAY_DELTA_STORE, acc: DAY_ACC_STORE },
  week: { delta: WEEK_DELTA_STORE, acc: WEEK_ACC_STORE },
}

export const CountStoreNames: string[] = TimeUnits.flatMap((unit) => [
  CountStores[unit].delta,
  CountStores[unit].acc,
])
