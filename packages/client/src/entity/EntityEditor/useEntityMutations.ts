import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateAllAcrossTabs } from '../../query/invalidateAcrossTabs'
import type { EntityLinks } from '../../uim/entityTx'
import type { UIMProps } from '../../uim/types'
import { deleteEntity, replaceEntity } from '../../uim/universal.service'

interface EntityDraft {
  props: UIMProps
  links: EntityLinks
}

interface EntityMutations {
  save: (draft: EntityDraft) => void
  remove: () => void
  isBusy: boolean
}

export function useEntityMutations(id: string, onDeleted: () => void): EntityMutations {
  const queryClient = useQueryClient()
  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: ({ props, links }: EntityDraft) => replaceEntity(id, props, links),
    meta: { successMessage: '엔티티를 수정했습니다' },
    onSuccess: () => invalidateAllAcrossTabs(queryClient),
  })
  const { mutate: remove, isPending: isRemoving } = useMutation({
    mutationFn: () => deleteEntity(id),
    meta: { successMessage: '엔티티를 삭제했습니다' },
    onSuccess: () => {
      onDeleted()
      invalidateAllAcrossTabs(queryClient)
    },
  })
  return { save, remove, isBusy: isSaving || isRemoving }
}
