export const DB_NAME = 'noema'
export const DB_VERSION = 28
export const UNIVERSAL_FLIP_VERSION = 22
export const LEGACY_PATH_REWRITE_VERSION = 24
export const QUESTION_REMOVAL_VERSION = 11
export const DOCUMENT_TITLE_VERSION = 12
export const RECENT_TITLE_SENTENCES_VERSION = 14
export const CONCEPT_MAP_REMOVAL_VERSION = 17
export const RETIRED_RELATION_REMOVAL_VERSION = 18
export const LEGACY_STORE_REMOVAL_VERSION = 27
export const WORD_VALUE_VERSION = 28

export const RECENT_SENTENCES_SIZE = 4

export const CREATED_AT_INDEX = 'createdAt'
export const WORD_ID_INDEX = 'wordId'
export const LEGACY_WORD_IDS_INDEX = 'wordIds'
export const WORD1_ID_INDEX = 'word1Id'
export const WORD2_ID_INDEX = 'word2Id'
export const WORD3_ID_INDEX = 'word3Id'
export const ANSWER_INDEX = 'answer'
export const COMMENT_INDEX = 'comment'
export const DOCUMENT_ID_INDEX = 'documentId'
export const SENTENCE_ID_INDEX = 'sentenceId'
export const INVERSE_WORD_ID_INDEX = 'inverseWordId'
export const UNIVERSAL_EDGE_FROM_INDEX = 'from'
export const UNIVERSAL_EDGE_TO_INDEX = 'to'
export const UNIVERSAL_RELATION_NAME_INDEX = 'props.relationName.id'
export const UNIVERSAL_COMMENT_INDEX = 'props.comment.id'
export const UNIVERSAL_WORD_CREATED_AT_INDEX = 'props.wordCreatedAt'
export const UNIVERSAL_SENTENCE_CREATED_AT_INDEX = 'props.sentenceCreatedAt'
export const UNIVERSAL_DOCUMENT_CREATED_AT_INDEX = 'props.documentCreatedAt'
export const UNIVERSAL_RELATION_CREATED_AT_INDEX = 'props.relationCreatedAt'

export const WORD_META_STORE = 'wordMeta'
export const WORD_NODES_STORE = 'wordNodes'
export const RECENT_WORDS_STORE = 'recentWords'
export const SENTENCES_STORE = 'sentences'
export const RECENT_SENTENCES_STORE = 'recentSentences'
export const DOCUMENTS_STORE = 'documents'
export const RECENT_DOCUMENTS_STORE = 'recentDocuments'
export const LEGACY_QUESTIONS_STORE = 'questions'
export const LEGACY_CONCEPT_MAP_POSITIONS_STORE = 'conceptMapPositions'
export const RELATIONS_STORE = 'relations'
export const BI_RELATIONS_STORE = 'biRelations'
export const UNIVERSAL_ENTITIES_STORE = 'universalEntities'
export const LEGACY_ID_MAP_STORE = 'legacyIdMap'
export const HOUR_DELTA_STORE = 'hourDelta'
export const HOUR_ACC_STORE = 'hourAcc'
export const DAY_DELTA_STORE = 'dayDelta'
export const DAY_ACC_STORE = 'dayAcc'
export const WEEK_DELTA_STORE = 'weekDelta'
export const WEEK_ACC_STORE = 'weekAcc'

export const LegacyRecordStoreNames = [
  WORD_NODES_STORE,
  SENTENCES_STORE,
  DOCUMENTS_STORE,
  RELATIONS_STORE,
]
export const LegacyWordMetaKeys = ['trieNodeSize', 'wordSize', 'nextNodeId']
