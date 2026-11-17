import type { ChangedConcern } from './ChangedConcern'
import { postInvalidationMessage } from './invalidationChannel'

export function announceChangedConcern(concern: ChangedConcern): void {
  postInvalidationMessage({ type: 'concern', concern })
}
