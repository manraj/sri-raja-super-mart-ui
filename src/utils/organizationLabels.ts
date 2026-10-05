import type {
  ApplicationCode,
  LocationType,
  OrganizationMemberType,
  OrganizationType,
  OrganizationUnitType,
} from '../integrations/backend/organization/organization.types'

export const ORGANIZATION_TYPES: OrganizationType[] = [
  'COMPANY',
  'INSTITUTION',
  'BUSINESS',
  'PARTNER',
  'CLIENT',
  'OTHER',
]

export const UNIT_TYPES: OrganizationUnitType[] = [
  'BUSINESS_UNIT',
  'DIVISION',
  'DEPARTMENT',
  'TEAM',
  'BRANCH',
  'OTHER',
]

export const MEMBER_TYPES: OrganizationMemberType[] = [
  'OWNER',
  'ADMIN',
  'EMPLOYEE',
  'STAFF',
  'CONTRACTOR',
  'MEMBER',
]

export const LOCATION_TYPES: LocationType[] = [
  'HEAD_OFFICE',
  'OFFICE',
  'BRANCH',
  'STORE',
  'WAREHOUSE',
  'CAMPUS',
  'TRAINING_CENTER',
  'OTHER',
]

export const APPLICATION_META: Record<
  ApplicationCode,
  { name: string; description: string }
> = {
  ECOMMERCE: {
    name: 'Ecommerce',
    description: 'Manage products, inventory, orders and store operations.',
  },
  EDUCATION: {
    name: 'Education',
    description: 'Courses, students, assessments and learning management.',
  },
  RECRUITMENT: {
    name: 'Recruitment',
    description: 'Jobs, candidates and recruitment workflows.',
  },
}

export function labelEnum(value: string): string {
  return value
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ')
}

export function friendlyApiError(message: string, status?: number): string {
  const lower = message.toLowerCase()
  if (status === 409 || lower.includes('already exists') || lower.includes('duplicate')) {
    if (lower.includes('code')) return 'An item with this code already exists.'
    return 'This record already exists.'
  }
  if (status === 403) return 'You do not have permission to perform this action.'
  if (status === 404) return 'The requested record was not found.'
  if (status === 401) return 'Please sign in again to continue.'
  if (lower.includes('constraint') || lower.includes('violation')) {
    return 'Unable to save because of a data conflict. Check unique codes and relationships.'
  }
  return message
}
