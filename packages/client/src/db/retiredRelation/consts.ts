export const RetiredRelationTypes = new Set([
  'WordsUsage',
  'UnaryProperty',
  'BinaryCommon',
  'BinaryDifference',
  'BinarySimilarity',
  'BinaryAssociation',
  'TernaryIsolation',
  'TernaryComposition',
])

export const SentenceTagSourceTypes = new Set([
  'WordsUsage',
  'BinaryCommon',
  'BinaryDifference',
])

export const PROPERTY_LABEL = '특성'

export const SimilarityLabels = new Map<number, string>([
  [-1, '반대'],
  [0.5, '유의어'],
  [1, '동의어'],
])
