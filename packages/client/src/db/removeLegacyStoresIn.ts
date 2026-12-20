import { LegacyRecordStoreNames, LegacyWordMetaKeys, WORD_META_STORE } from './consts'

export function removeLegacyStoresIn(transaction: IDBTransaction): void {
  const { db } = transaction
  LegacyRecordStoreNames.forEach((storeName) => {
    if (db.objectStoreNames.contains(storeName)) {
      db.deleteObjectStore(storeName)
    }
  })
  const wordMeta = transaction.objectStore(WORD_META_STORE)
  LegacyWordMetaKeys.forEach((key) => wordMeta.delete(key))
}
