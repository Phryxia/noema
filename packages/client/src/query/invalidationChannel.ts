import type { ChangedConcern } from './ChangedConcern'
import { INVALIDATION_CHANNEL_NAME } from './consts'

export type InvalidationMessage =
  | { type: 'keys'; queryKeys: string[] }
  | { type: 'all' }
  | { type: 'concern'; concern: ChangedConcern }

let channel: BroadcastChannel | undefined

export function postInvalidationMessage(message: InvalidationMessage): void {
  getInvalidationChannel().postMessage(message)
}

export function getInvalidationChannel(): BroadcastChannel {
  channel ??= new BroadcastChannel(INVALIDATION_CHANNEL_NAME)
  return channel
}
