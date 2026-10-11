export const ADMIN_ROUTES = {
  ROOT: '/admin',
  PRODUCTS: '/admin/products',
  PRODUCT_NEW: '/admin/products/new',
  productEdit: (id: string) => `/admin/products/${id}/edit`,
  productPreview: (id: string) => `/admin/products/${id}/preview`,

  CATEGORIES: '/admin/catalog/categories',
  CATEGORY_NEW: '/admin/catalog/categories/new',
  categoryNew: (parentId: string) => `/admin/catalog/categories/new?parentId=${encodeURIComponent(parentId)}`,
  categoryEdit: (id: string) => `/admin/catalog/categories/${id}/edit`,

  STORE_SETTINGS: '/admin/store/settings',
  STORE_PRICING: '/admin/store/pricing',

  USERS: '/admin/users',

  ORGANIZATION: '/admin/organization',
  ORGANIZATION_STORE: '/admin/organization/store',
  ORGANIZATIONS: '/admin/organization/organizations',
  ORGANIZATION_NEW: '/admin/organization/organizations/new',
  organizationDetail: (id: string) => `/admin/organization/organizations/${id}`,
  organizationEdit: (id: string) => `/admin/organization/organizations/${id}/edit`,

  UNITS: '/admin/organization/units',
  UNIT_NEW: '/admin/organization/units/new',
  unitDetail: (id: string) => `/admin/organization/units/${id}`,
  unitEdit: (id: string) => `/admin/organization/units/${id}/edit`,

  MEMBERS: '/admin/organization/members',
  MEMBER_NEW: '/admin/organization/members/new',
  memberDetail: (id: string) => `/admin/organization/members/${id}`,
  memberEdit: (id: string) => `/admin/organization/members/${id}/edit`,

  LOCATIONS: '/admin/organization/locations',
  LOCATION_NEW: '/admin/organization/locations/new',
  locationDetail: (id: string) => `/admin/organization/locations/${id}`,
  locationEdit: (id: string) => `/admin/organization/locations/${id}/edit`,

  APPLICATIONS: '/admin/organization/applications',

  TENANTS: '/admin/organization/tenants',
  TENANT_NEW: '/admin/organization/tenants/new',
  tenantDetail: (id: string) => `/admin/organization/tenants/${id}`,
  tenantEdit: (id: string) => `/admin/organization/tenants/${id}/edit`,
} as const

export const ADMIN_API = {
  products: '/admin/ecommerce/v1/products',
  items: '/admin/ecommerce/v1/items',
  categories: '/admin/ecommerce/v1/categories',
  stores: '/admin/ecommerce/v1/stores',
  users: '/admin/users',
  organization: {
    tenants: '/organization/v1/tenants',
    organizations: '/organization/v1/organizations',
    units: '/organization/v1/organization-units',
    members: '/organization/v1/organization-members',
    locations: '/organization/v1/locations',
    applications: '/organization/v1/tenant-applications',
    businessDomains: '/organization/v1/business-domains',
    nodeTypes: '/organization/v1/node-types',
  },
} as const

export const STOREFRONT_API = {
  products: '/ecommerce/v1/products',
} as const

export type NavNodeLabel = 'area' | 'organizations' | 'units'

/** `nodeLabel` replaces `label` with the tenant's word for that level (see `useNodeLabels`). */
export const ADMIN_NAV_LINKS = [
  { to: ADMIN_ROUTES.CATEGORIES, label: 'Categories', section: 'categories' },
  { to: ADMIN_ROUTES.PRODUCTS, label: 'Products', section: 'products' },
  { to: ADMIN_ROUTES.STORE_PRICING, label: 'Pricing', section: 'pricing' },
  { to: ADMIN_ROUTES.STORE_SETTINGS, label: 'Online Store', section: 'onlineStore' },
  { to: ADMIN_ROUTES.USERS, label: 'Users', section: 'users' },
  { to: ADMIN_ROUTES.ORGANIZATION, label: 'Organization', section: 'organization', nodeLabel: 'area' },
] as const

export const ORGANIZATION_NAV_LINKS = [
  { to: ADMIN_ROUTES.ORGANIZATION, label: 'Overview', section: 'organization', end: true },
  { to: ADMIN_ROUTES.ORGANIZATION_STORE, label: 'Details', section: 'organization' },
  { to: ADMIN_ROUTES.ORGANIZATIONS, label: 'Organizations', section: 'organizations', nodeLabel: 'organizations' },
  { to: ADMIN_ROUTES.UNITS, label: 'Units', section: 'units', nodeLabel: 'units' },
  { to: ADMIN_ROUTES.MEMBERS, label: 'Members', section: 'members' },
  { to: ADMIN_ROUTES.LOCATIONS, label: 'Locations', section: 'locations' },
  { to: ADMIN_ROUTES.APPLICATIONS, label: 'Applications', section: 'applications' },
  { to: ADMIN_ROUTES.TENANTS, label: 'Tenants', section: 'tenants' },
] as const
