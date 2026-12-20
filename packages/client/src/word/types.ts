export interface WordNode {
  nodeId: string
  value: string
  trieNodeId: string | null
  createdAt: Date
  modifiedAt?: Date
}

export interface Lexis {
  nodeId: string
  value: string
}

export interface RecentWord extends Lexis {
  createdAt: Date
}
