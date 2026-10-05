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
  organization: {
    tenants: '/organization/v1/tenants',
    organizations: '/organization/v1/organizations',
    units: '/organization/v1/organization-units',
    members: '/organization/v1/organization-members',
    locations: '/organization/v1/locations',
    applications: '/organization/v1/tenant-applications',
  },
} as const

export const STOREFRONT_API = {
  products: '/ecommerce/v1/products',
} as const

export const ORGANIZATION_NAV_LINKS = [
  { to: ADMIN_ROUTES.ORGANIZATION, label: 'Overview', end: true },
  { to: ADMIN_ROUTES.ORGANIZATION_STORE, label: 'Store' },
  { to: ADMIN_ROUTES.ORGANIZATIONS, label: 'Organizations' },
  { to: ADMIN_ROUTES.UNITS, label: 'Organization Units' },
  { to: ADMIN_ROUTES.MEMBERS, label: 'Members' },
  { to: ADMIN_ROUTES.LOCATIONS, label: 'Locations' },
  { to: ADMIN_ROUTES.APPLICATIONS, label: 'Applications' },
  { to: ADMIN_ROUTES.TENANTS, label: 'Tenants' },
] as const
