import { useMutation, useQueryClient } from '@tanstack/react-query'
import { invalidateAllAcrossTabs } from '../../query/invalidateAcrossTabs'
import type { UIMProps } from '../../uim/types'
import { deleteEntity, replaceProps } from '../../uim/universal.service'

interface EntityMutations {
  save: (props: UIMProps) => void
  remove: () => void
  isBusy: boolean
}

export function useEntityMutations(id: string, onDeleted: () => void): EntityMutations {
  const queryClient = useQueryClient()
  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: (props: UIMProps) => replaceProps(id, props),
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
