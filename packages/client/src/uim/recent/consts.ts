import {
  RECENT_DOCUMENTS_STORE,
  RECENT_SENTENCES_SIZE,
  RECENT_SENTENCES_STORE,
  RECENT_WORDS_STORE,
} from '../../db/consts'
import type { RecentQueue } from './recentQueueTx'

export const RecentWordQueue: RecentQueue = { storeName: RECENT_WORDS_STORE, size: 10 }

export const RecentSentenceQueue: RecentQueue = {
  storeName: RECENT_SENTENCES_STORE,
  size: RECENT_SENTENCES_SIZE,
}

export const RecentDocumentQueue: RecentQueue = { storeName: RECENT_DOCUMENTS_STORE, size: 4 }
