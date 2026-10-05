export type OnlineStoreStatus = 'OPEN' | 'CLOSED'

/** Ecommerce profile of a store; `storeId` is the organization unit id. */
export interface OnlineStore {
  storeId: string
  tenantId: string
  organizationId: string
  slug: string
  displayName: string
  phone: string | null
  email: string | null
  status: OnlineStoreStatus
  minOrderAmount: number
  deliveryFee: number
  codEnabled: boolean
  createdBy: string
  createdDate: string
  updatedBy: string | null
  updatedDate: string | null
  version: number
}

export interface OnlineStoreListQuery {
  status?: OnlineStoreStatus
  search?: string
  page?: number
  size?: number
}

export interface EnableOnlineStorePayload {
  organizationUnitId: string
  slug?: string
  displayName?: string
  phone?: string
  email?: string
  minOrderAmount?: number
  deliveryFee?: number
  codEnabled?: boolean
}

export interface UpdateOnlineStorePayload {
  slug: string
  displayName: string
  phone?: string
  email?: string
  minOrderAmount: number
  deliveryFee: number
  codEnabled: boolean
  version: number
}
