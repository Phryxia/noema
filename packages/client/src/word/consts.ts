import {
  BI_RELATIONS_STORE,
  RECENT_WORDS_STORE,
  UNIVERSAL_ENTITIES_STORE,
  WORD_META_STORE,
} from '../db/consts'

export const WordStoreNames = [WORD_META_STORE, UNIVERSAL_ENTITIES_STORE, RECENT_WORDS_STORE]

export const WordRewriteStoreNames = [...WordStoreNames, BI_RELATIONS_STORE]

export const WORD_SUGGESTION_QUERY_KEY = 'wordSuggestion'
export const RECENT_WORDS_QUERY_KEY = 'recentWords'
export const WORD_NODE_ID_QUERY_KEY = 'wordNodeId'
export const WORD_NODE_QUERY_KEY = 'wordNode'
export const WORD_RELATIONS_QUERY_KEY = 'wordRelations'
export const WORD_COUNT_QUERY_KEY = 'wordCount'
export const WORD_RELATIONS_CACHE_MS = 10 * 60 * 1000
