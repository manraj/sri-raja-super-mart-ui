import { lazy } from 'react'
import { type RouteObject } from 'react-router-dom'
import { AdminHomeRedirect, AdminRoute } from '../components/admin/AdminRoute'
import { AdminSectionRoute } from '../components/admin/AdminSectionRoute'
import { ApplicationRoute } from '../components/admin/ApplicationRoute'
import { AdminAppLayout } from '../components/admin/layout/AdminAppLayout'
import { RouteErrorFallback } from '../components/common'

const AdminProductsPage = lazy(() =>
  import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })),
)
const AdminProductFormPage = lazy(() =>
  import('../pages/admin/AdminProductFormPage').then((m) => ({ default: m.AdminProductFormPage })),
)
const AdminProductPreviewPage = lazy(() =>
  import('../pages/admin/AdminProductPreviewPage').then((m) => ({
    default: m.AdminProductPreviewPage,
  })),
)

const CategoriesListPage = lazy(() =>
  import('../pages/admin/catalog/CategoriesListPage').then((m) => ({ default: m.CategoriesListPage })),
)
const CategoryFormPage = lazy(() =>
  import('../pages/admin/catalog/CategoryFormPage').then((m) => ({ default: m.CategoryFormPage })),
)

const StoreSettingsPage = lazy(() =>
  import('../pages/admin/store/StoreSettingsPage').then((m) => ({ default: m.StoreSettingsPage })),
)
const StorePricingPage = lazy(() =>
  import('../pages/admin/store/StorePricingPage').then((m) => ({ default: m.StorePricingPage })),
)

const UsersPage = lazy(() =>
  import('../pages/admin/users/UsersPage').then((m) => ({ default: m.UsersPage })),
)

const OrganizationOverviewPage = lazy(() =>
  import('../pages/admin/organization/OrganizationOverviewPage').then((m) => ({
    default: m.OrganizationOverviewPage,
  })),
)
const StoreDetailsPage = lazy(() =>
  import('../pages/admin/organization/StoreDetailsPage').then((m) => ({
    default: m.StoreDetailsPage,
  })),
)
const OrganizationsListPage = lazy(() =>
  import('../pages/admin/organization/OrganizationsListPage').then((m) => ({
    default: m.OrganizationsListPage,
  })),
)
const OrganizationFormPage = lazy(() =>
  import('../pages/admin/organization/OrganizationFormPage').then((m) => ({
    default: m.OrganizationFormPage,
  })),
)
const OrganizationDetailPage = lazy(() =>
  import('../pages/admin/organization/OrganizationDetailPage').then((m) => ({
    default: m.OrganizationDetailPage,
  })),
)
const UnitsListPage = lazy(() =>
  import('../pages/admin/organization/UnitsListPage').then((m) => ({
    default: m.UnitsListPage,
  })),
)
const UnitFormPage = lazy(() =>
  import('../pages/admin/organization/UnitFormPage').then((m) => ({
    default: m.UnitFormPage,
  })),
)
const UnitDetailPage = lazy(() =>
  import('../pages/admin/organization/UnitDetailPage').then((m) => ({
    default: m.UnitDetailPage,
  })),
)
const MembersListPage = lazy(() =>
  import('../pages/admin/organization/MembersListPage').then((m) => ({
    default: m.MembersListPage,
  })),
)
const MemberFormPage = lazy(() =>
  import('../pages/admin/organization/MemberFormPage').then((m) => ({
    default: m.MemberFormPage,
  })),
)
const MemberDetailPage = lazy(() =>
  import('../pages/admin/organization/MemberDetailPage').then((m) => ({
    default: m.MemberDetailPage,
  })),
)
const LocationsListPage = lazy(() =>
  import('../pages/admin/organization/LocationsListPage').then((m) => ({
    default: m.LocationsListPage,
  })),
)
const LocationFormPage = lazy(() =>
  import('../pages/admin/organization/LocationFormPage').then((m) => ({
    default: m.LocationFormPage,
  })),
)
const LocationDetailPage = lazy(() =>
  import('../pages/admin/organization/LocationDetailPage').then((m) => ({
    default: m.LocationDetailPage,
  })),
)
const ApplicationsPage = lazy(() =>
  import('../pages/admin/organization/ApplicationsPage').then((m) => ({
    default: m.ApplicationsPage,
  })),
)
const TenantsListPage = lazy(() =>
  import('../pages/admin/organization/TenantsListPage').then((m) => ({
    default: m.TenantsListPage,
  })),
)
const TenantFormPage = lazy(() =>
  import('../pages/admin/organization/TenantFormPage').then((m) => ({
    default: m.TenantFormPage,
  })),
)
const TenantDetailPage = lazy(() =>
  import('../pages/admin/organization/TenantDetailPage').then((m) => ({
    default: m.TenantDetailPage,
  })),
)

export const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    element: <AdminRoute />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        element: <AdminAppLayout />,
        errorElement: <RouteErrorFallback />,
        children: [
          { index: true, element: <AdminHomeRedirect /> },
          {
            element: <ApplicationRoute code="ECOMMERCE" />,
            children: [
              {
                element: <AdminSectionRoute section="products" />,
                children: [
                  { path: 'products', element: <AdminProductsPage /> },
                  { path: 'products/new', element: <AdminProductFormPage /> },
                  { path: 'products/:productId/edit', element: <AdminProductFormPage /> },
                  { path: 'products/:productId/preview', element: <AdminProductPreviewPage /> },
                ],
              },
              {
                element: <AdminSectionRoute section="categories" />,
                children: [
                  { path: 'catalog/categories', element: <CategoriesListPage /> },
                  { path: 'catalog/categories/new', element: <CategoryFormPage /> },
                  { path: 'catalog/categories/:categoryId/edit', element: <CategoryFormPage /> },
                ],
              },
              {
                element: <AdminSectionRoute section="onlineStore" />,
                children: [{ path: 'store/settings', element: <StoreSettingsPage /> }],
              },
              {
                element: <AdminSectionRoute section="pricing" />,
                children: [{ path: 'store/pricing', element: <StorePricingPage /> }],
              },
            ],
          },

          {
            element: <AdminSectionRoute section="users" />,
            children: [{ path: 'users', element: <UsersPage /> }],
          },

          {
            element: <AdminSectionRoute section="organization" />,
            children: [
              { path: 'organization', element: <OrganizationOverviewPage /> },
              { path: 'organization/store', element: <StoreDetailsPage /> },
              { path: 'organization/organizations/:organizationId', element: <OrganizationDetailPage /> },
              {
                path: 'organization/organizations/:organizationId/edit',
                element: <OrganizationFormPage />,
              },
              { path: 'organization/units/:unitId', element: <UnitDetailPage /> },
              { path: 'organization/units/:unitId/edit', element: <UnitFormPage /> },
              { path: 'organization/locations/:locationId', element: <LocationDetailPage /> },
              { path: 'organization/locations/:locationId/edit', element: <LocationFormPage /> },
            ],
          },
          {
            element: <AdminSectionRoute section="organizations" />,
            children: [
              { path: 'organization/organizations', element: <OrganizationsListPage /> },
              { path: 'organization/organizations/new', element: <OrganizationFormPage /> },
            ],
          },
          {
            element: <AdminSectionRoute section="units" />,
            children: [
              { path: 'organization/units', element: <UnitsListPage /> },
              { path: 'organization/units/new', element: <UnitFormPage /> },
            ],
          },
          {
            element: <AdminSectionRoute section="members" />,
            children: [
              { path: 'organization/members', element: <MembersListPage /> },
              { path: 'organization/members/new', element: <MemberFormPage /> },
              { path: 'organization/members/:memberId', element: <MemberDetailPage /> },
              { path: 'organization/members/:memberId/edit', element: <MemberFormPage /> },
            ],
          },
          {
            element: <AdminSectionRoute section="locations" />,
            children: [
              { path: 'organization/locations', element: <LocationsListPage /> },
              { path: 'organization/locations/new', element: <LocationFormPage /> },
            ],
          },
          {
            element: <AdminSectionRoute section="applications" />,
            children: [{ path: 'organization/applications', element: <ApplicationsPage /> }],
          },
          {
            element: <AdminSectionRoute section="tenants" />,
            children: [
              { path: 'organization/tenants', element: <TenantsListPage /> },
              { path: 'organization/tenants/new', element: <TenantFormPage /> },
              { path: 'organization/tenants/:tenantId', element: <TenantDetailPage /> },
              { path: 'organization/tenants/:tenantId/edit', element: <TenantFormPage /> },
            ],
          },
        ],
      },
    ],
  },
]
