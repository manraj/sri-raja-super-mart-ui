import type {
  AdminCategory,
  CategoryTreeNode,
} from '../../integrations/backend/ecommerce/category.types'

export const MAX_CATEGORY_DEPTH = 3

export interface CategoryRow {
  category: AdminCategory
  indent: number
  hasChildren: boolean
  expanded: boolean
  /** Ordered ids at this level; null when rows are a flat (filtered) list and ordering is not meaningful. */
  siblingIds: string[] | null
  /** Renumbering a level touches every sibling, so reordering needs edit rights on all of them. */
  siblingsEditable: boolean
}

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  collapsedIds: ReadonlySet<string>,
  indent = 0,
): CategoryRow[] {
  const siblingIds = nodes.map((node) => node.id)
  const siblingsEditable = nodes.every((node) => node.canEdit)
  return nodes.flatMap((node) => {
    const children = node.children ?? []
    const expanded = !collapsedIds.has(node.id)
    const row: CategoryRow = {
      category: node,
      indent,
      hasChildren: children.length > 0,
      expanded,
      siblingIds,
      siblingsEditable,
    }
    return expanded ? [row, ...flattenCategoryTree(children, collapsedIds, indent + 1)] : [row]
  })
}

export function collectParentCategoryIds(nodes: CategoryTreeNode[]): string[] {
  return nodes.flatMap((node) => {
    const children = node.children ?? []
    return children.length > 0 ? [node.id, ...collectParentCategoryIds(children)] : []
  })
}

export interface CategoryOption {
  id: string
  label: string
  disabled: boolean
}

export type ParentCategoryOption = CategoryOption

/**
 * Every category by full path, in tree order. Inactive categories cannot be picked for a product
 * (it could not be activated) but stay selectable when they are the product's current category.
 */
export function buildProductCategoryOptions(tree: CategoryTreeNode[], currentCategoryId: string): CategoryOption[] {
  return tree.flatMap((node) => {
    const inactive = node.status !== 'ACTIVE'
    const option: CategoryOption = {
      id: node.id,
      label: inactive ? `${node.path} (inactive)` : node.path,
      disabled: inactive && node.id !== currentCategoryId,
    }
    return [option, ...buildProductCategoryOptions(node.children ?? [], currentCategoryId)]
  })
}

function findNode(nodes: CategoryTreeNode[], id: string): CategoryTreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node
    const match = findNode(node.children ?? [], id)
    if (match) return match
  }
  return undefined
}

function subtreeHeight(node: CategoryTreeNode): number {
  const children = node.children ?? []
  return 1 + (children.length > 0 ? Math.max(...children.map(subtreeHeight)) : 0)
}

/**
 * Parent choices mirroring the backend rules: the edited category and its descendants are excluded, a parent is
 * disabled when the (moved) subtree would exceed {@link MAX_CATEGORY_DEPTH}, and inactive parents are disabled unless
 * they are the current parent.
 */
export function buildParentOptions(
  tree: CategoryTreeNode[],
  editing?: { id: string; currentParentId: string },
): ParentCategoryOption[] {
  const editedNode = editing ? findNode(tree, editing.id) : undefined
  const height = editedNode ? subtreeHeight(editedNode) : 1

  const walk = (nodes: CategoryTreeNode[]): ParentCategoryOption[] =>
    nodes.flatMap((node) => {
      if (node.id === editing?.id) return []
      const isCurrentParent = node.id === editing?.currentParentId
      const inactive = node.status !== 'ACTIVE'
      const option: ParentCategoryOption = {
        id: node.id,
        label: inactive ? `${node.path} (inactive)` : node.path,
        disabled: node.depth + height > MAX_CATEGORY_DEPTH || (inactive && !isCurrentParent),
      }
      return [option, ...walk(node.children ?? [])]
    })

  return walk(tree)
}

export function toFlatCategoryRows(categories: AdminCategory[]): CategoryRow[] {
  return categories.map((category) => ({
    category,
    indent: 0,
    hasChildren: false,
    expanded: false,
    siblingIds: null,
    siblingsEditable: false,
  }))
}
