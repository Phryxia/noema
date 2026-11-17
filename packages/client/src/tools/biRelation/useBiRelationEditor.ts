import type { RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteBiRelation,
  findBiRelationIdByValues,
  updateBiRelation,
} from '../../biRelation/biRelation.service'
import { BI_RELATION_QUERY_KEY } from '../../biRelation/consts'
import { submitBiRelation } from '../../biRelation/submitBiRelation'
import type { BiRelationEntry } from '../../biRelation/types'
import { invalidateBiRelationQueries } from '../../biRelation/utils'
import { toast } from '../../toast/toast'
import { focusFirstElement } from '../../utils/focusFirstElement'
import { useThrottledValue } from '../../utils/useThrottledValue'

export interface BiRelationEditor {
  formRef: RefObject<HTMLFormElement | null>
  word: string
  inverseWord: string
  setWord: (value: string) => void
  setInverseWord: (value: string) => void
  isBusy: boolean
  isSubmittable: boolean
  isDeleting: boolean
  save: () => void
  remove: (() => void) | null
}

export function useBiRelationEditor(initial: BiRelationEntry | undefined): BiRelationEditor {
  const formRef = useRef<HTMLFormElement>(null)
  const [word, setWord] = useState(initial?.word ?? '')
  const [inverseWord, setInverseWord] = useState(initial?.inverseWord ?? '')
  const queryClient = useQueryClient()

  useEffect(() => {
    setWord(initial?.word ?? '')
    setInverseWord(initial?.inverseWord ?? '')
  }, [initial?.word, initial?.inverseWord])

  const draftKey = JSON.stringify([word, inverseWord])
  const throttledKey = useThrottledValue(draftKey, 250)
  const isFilled = !!word && !!inverseWord
  const { data: duplicateId, isFetching } = useQuery({
    queryKey: [BI_RELATION_QUERY_KEY, 'duplicate', throttledKey, initial?.biRelationId ?? null],
    queryFn: () => {
      const [throttledWord, throttledInverseWord] = JSON.parse(throttledKey) as string[]
      return findBiRelationIdByValues(
        throttledWord,
        throttledInverseWord,
        initial?.biRelationId,
      )
    },
    enabled: isFilled,
    retry: false,
  })

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: () => submitBiRelation(word, inverseWord),
    meta: { successMessage: '쌍방관계를 저장했습니다', changedConcern: 'biRelation' },
    onSuccess: ({ backfilledCount }) => {
      invalidateBiRelationQueries(queryClient)
      if (backfilledCount) {
        toast(`관계 ${backfilledCount}개를 보충했습니다`, 'success')
      }
      focusFirstElement(formRef.current)
      setWord('')
      setInverseWord('')
    },
  })
  const { mutate: update, isPending: isUpdating } = useMutation({
    mutationFn: (biRelationId: number) => updateBiRelation(biRelationId, word, inverseWord),
    meta: { successMessage: '쌍방관계를 수정했습니다', changedConcern: 'biRelation' },
    onSuccess: () => invalidateBiRelationQueries(queryClient),
  })
  const { mutate: submitRemoval, isPending: isDeleting } = useMutation({
    mutationFn: deleteBiRelation,
    meta: { successMessage: '쌍방관계를 삭제했습니다', changedConcern: 'biRelation' },
    onSuccess: () => invalidateBiRelationQueries(queryClient),
  })

  const isChecking = isFilled && (throttledKey !== draftKey || isFetching)
  const isDuplicate = !isChecking && typeof duplicateId === 'number'
  const isChanged = !initial || word !== initial.word || inverseWord !== initial.inverseWord
  const isSubmitting = isCreating || isUpdating
  const isSubmittable =
    isFilled && isChanged && !isChecking && !isDuplicate && !isSubmitting && !isDeleting

  function save(): void {
    if (!isSubmittable) {
      return
    }
    if (initial) {
      update(initial.biRelationId)
      return
    }
    create()
  }

  return {
    formRef,
    word,
    inverseWord,
    setWord,
    setInverseWord,
    isBusy: isChecking || isSubmitting,
    isSubmittable,
    isDeleting,
    save,
    remove: initial ? (): void => submitRemoval(initial.biRelationId) : null,
  }
}
