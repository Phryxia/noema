import type { RelationQuestion } from '../relation/types'

export function getQuestionPrompt(question: RelationQuestion): string {
  switch (question.type) {
    case 'WordExplain':
      return '다음 단어의 뜻을 적으세요.'
    case 'NamedAssociation':
      return '두 단어와 둘을 잇는 관계를 나타내는 단어를 적으세요.'
  }
}
