# Ecommerce v2 – Tenant Catalog, Store Operations & End-to-End Roadmap

> **Status:** Draft for implementation
> **Builds on:** [`admin-product-management.md`](./admin-product-management.md) (v1 – product list / add / edit / preview)
> **Supersedes in v1:** §7 Pricing and §9 Inventory move from the product to the **store** level (see §3).
> **Delivery mode:** one slice at a time — tick the checklist, verify, then continue.

---

## 1. Purpose

v1 delivered product CRUD on a single product record that holds price and stock. To run a real multi-store grocery
website that every type of store user can operate, we need:

1. **Category management** (missing in v1) with full API, UI pages and flow.
2. A **tenant-level shared catalog**: Category → Product → Item (SKU).
3. **Store-level operations**: assortment, pricing and inventory per store.
4. A **customer storefront** driven by the APIs (replacing static data), cart, checkout and orders.
5. **Store user management** so a store admin can onboard staff without touching their profiles or passwords.

This document fixes the architecture decisions first, then lists every phase as an ordered checklist.

---

## 2. Glossary

| Term | Meaning | Source of truth |
|---|---|---|
| Tenant | Business customer of the platform (e.g. Sri Raja group) | organization-service |
| Organization | Business entity inside a tenant; for an ecommerce tenant, **the store** (D-10) | organization-service |
| Store | An **organization** whose type has the `ONLINE_STORE` capability. "Store id" = organization id (D-10) | organization-service |
| Organization unit | A part of a store (section, counter, warehouse, department); may nest | organization-service |
| Online store | Ecommerce profile of a store (slug, settings, open/closed) | ecommerce-service (`ecommerce_stores`) |
| Category | Node in the tenant catalog tree (max 3 levels) | ecommerce-service |
| Product | Customer-facing grouping, e.g. "Ponni Raw Rice" | ecommerce-service |
| Item (SKU) | Sellable unit of a product, e.g. "Ponni Raw Rice – 5 kg" with SKU and barcode | ecommerce-service |
| Store item | An item listed in a store with that store's price | ecommerce-service |
| Store inventory | Stock of an item in a store, plus movement history | ecommerce-service |

Ecommerce stores external ids (tenant, organization, unit, user) as plain strings — **no cross-service foreign keys and no
duplicated user/organization entities**.

---

## 3. Architecture decisions

### D-1: Where should categories live? → **Tenant level (recommended)**

| Option | Pros | Cons | Verdict |
|---|---|---|---|
| A. Store level (`store_id` owner) | Each store fully independent | Products are tenant-level, so a tenant product cannot reference a store-only category cleanly; duplicate "Rice" per store; cross-store reports and navigation diverge | ❌ |
| B. **Tenant level** (`tenant_id` owner) + origin store reference | One taxonomy for all stores; matches tenant-level products; consistent storefront navigation; no duplicates | Edits affect every store → needs edit governance (D-4) | ✅ **Chosen** |
| C. Tenant master + per-store overrides table | Store can hide/reorder categories | Extra table and UI | ⏭ Later (only if a store needs custom navigation) |

**Decision**

- `categories.tenant_id` (NOT NULL) owns the category.
- `categories.origin_organization_id` and `categories.origin_store_id` record **which store created it** (satisfies the
  "reference of store id and tenant id" need without making the category store-owned).
- Store-level visibility is **derived**: a category is shown on a store's website only if it (and all its ancestors) is
  ACTIVE **and** the store lists at least one active item in it. No per-store category table in v2.

### D-2: Product and Item (SKU) → **Tenant level**

- `products.tenant_id`, `items.tenant_id` — shared by every store of the tenant.
- Both keep `origin_organization_id` / `origin_store_id` for governance and audit.
- The `organization_id` column on catalog tables is removed. The catalog is grouped by tenant only.

### D-3: Pricing, assortment and inventory → **Store level**

- `store_items` (store × item): listed flag, MRP, selling price.
- `store_inventory` (store × item): on-hand, reserved, low-stock threshold, tracking flag.
- `inventory_movements`: append-only stock history.
- Every store-level row carries `tenant_id`, `organization_id`, `store_id` (denormalised) so scope filters run without
  calling organization-service.

### D-4: Catalog edit governance (because the catalog is shared)

| Actor | Create | Edit / activate / deactivate / delete |
|---|---|---|
| SUPER_ADMIN | Any tenant (must pass `tenantId`) | Any |
| TENANT_ADMIN | Own tenant | Any record in own tenant |
| ORG_ADMIN (Store admin), ECOM_ADMIN | Own tenant (origin = own store) | Records whose `origin_organization_id` = own store |
| ECOM_MANAGER | Products and items only | Products and items whose `origin_organization_id` = own store |
| ORG_UNIT_ADMIN, STAFF, ORG_MANAGER | — | — (view only) |

Since D-10 a store is an organization, so `origin_organization_id` is the creating store.

Everyone in the tenant with a catalog *view* permission can **read and use** every tenant category, product and item.

> With one store per organization today, a store admin effectively manages the whole catalog it creates. The rule keeps a
> future second store from silently renaming another store's categories.

### D-5: Online store profile

The ecommerce service keeps a small `ecommerce_stores` table keyed by `store_id` (= organization unit id). The table:

- stores the `tenant_id` / `organization_id` mapping;
- gives the store a public `slug` for storefront URLs;
- holds storefront settings.

Orchestration validates the organization unit through organization-service when the store is enabled.

### D-6: Storefront store resolution

This website serves one store: its slug comes from `VITE_STORE_SLUG` (read through `src/constants/env.ts`). Public APIs
are store-scoped: `/app-api/ecommerce/v1/stores/{storeSlug}/...`.

### D-7: Money and tax

- INR only; 2 decimals; formatted with `formatInr`.
- Store prices are **tax-inclusive** (MRP convention).
- Rules: `sellingPrice ≤ mrp`; both > 0 to list.
- GST invoices and HSN-based tax calculation are out of scope; `hsnCode` is captured on the item for later.

### D-8: Schema migration

There is no production data. **Reset the ecommerce database** and replace the v1 catalog migration with the v2 schema.
From v2 onward, only add new Flyway versions — never edit an applied migration.

### D-9: Access levels and active scope

- Hierarchy: **Platform → Tenant → Organization → Organization unit**. A store is an organization unit with an online
  store enabled; there is no separate store level in auth.
- **Scoped role assignments in auth-service (`user_roles`) are the single source of truth** for who belongs where.
  `organization_members` becomes optional directory information; the Members tab is replaced by the Users page.
- **Roles flow down, never up or sideways.** A tenant admin who enters a store acts as admin there; a store admin never
  sees the parent organization.
- **One active scope per session.** The user picks a level in the header; the token is reissued for that scope with
  only the roles held at that level or above. This replaces today's flat merge of roles across all assignments.
- Who can enter which levels: SUPER_ADMIN → any; TENANT_ADMIN → any organization or store in the tenant; ORG_ADMIN →
  any unit in the organization; everyone else → only their assigned scopes.
- **User lists follow the active scope:** platform → every user, including customers; tenant → users with any assignment
  in the tenant; organization → users assigned in the organization or its units; store → users assigned to the store.
- New users: an admin creates the account with a temporary password; the user must change it at first login.
- Applications (`tenant_applications`) are tenant entitlements: only SUPER_ADMIN enables or disables them; orchestration
  enforces them.

### D-10: The store is an organization; tenants configure their types

Supersedes "a store is an organization unit" in D-1 to D-5 and D-9. The levels and their rules (D-9) are unchanged; only
what a store is changes.

- Hierarchy: **Platform → Tenant → Organization → Organization unit.** For an ecommerce tenant the organization *is* the
  store (e.g. "Sri Raja Super Mart"); organization units are parts of the store (sections, counters, warehouse) and may
  nest. Organizations no longer nest (`parent_organization_id` is removed).
- **Types are configuration, not code.** A platform catalog of node types, each with a level (`ORGANIZATION` or
  `ORGANIZATION_UNIT`), singular and plural names and **capabilities** (e.g. `ONLINE_STORE`). Code checks capabilities,
  never type names.
- **A store is an organization whose type has `ONLINE_STORE`.** Ecommerce `store_id` = organization id; `origin_store_id`
  is dropped (it equals `origin_organization_id`).
- **Tenant configuration (SUPER_ADMIN only):** a business domain (e.g. Grocery / Retail, General) used as a starter
  template, plus the tenant's allowed types with optional label overrides. "Add …" menus offer only allowed types.
- **Labels follow the types.** An ecommerce tenant's admins see "Store" / "Stores", never "Organization"; ORG_ADMIN is
  shown as "Store admin".
- **Who creates what:** SUPER_ADMIN and TENANT_ADMIN create stores (organizations). A store admin (ORG_ADMIN) cannot
  create another store; they manage their store and create its organization units.
- **One store:** a store admin works directly in their store. A tenant admin whose tenant has one store opens it in one
  step instead of choosing from a list.
- The catalog stays tenant-level (D-1, D-2): with one store it is that store's catalog; a later second store shares it
  and prices its own items (D-3).
- Organizations and units get an `attributes` JSON column for custom field values; field definitions and rules come later.
- **Fresh baseline:** every service's migrations are squashed into a new V1 and all databases are reset once (Phase E).
  After that deploy, only additive migrations — the data can no longer be cleared.

---

## 4. Data model (ecommerce-service)

```mermaid
erDiagram
    ECOMMERCE_STORES ||--o{ STORE_ITEMS : lists
    ECOMMERCE_STORES ||--o{ STORE_INVENTORY : stocks
    CATEGORIES ||--o{ CATEGORIES : parent_of
    CATEGORIES ||--o{ PRODUCTS : groups
    PRODUCTS ||--o{ ITEMS : has
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    ITEMS ||--o{ STORE_ITEMS : priced_in
    ITEMS ||--o{ STORE_INVENTORY : stocked_in
    STORE_INVENTORY ||--o{ INVENTORY_MOVEMENTS : history
```

### 4.1 `ecommerce_stores` (store level)

| Column | Type | Rules |
|---|---|---|
| store_id | VARCHAR(36) PK | = organization unit id |
| tenant_id, organization_id | VARCHAR(36) NOT NULL | Copied from organization-service at enable time |
| slug | VARCHAR(80) | Unique globally; used in storefront URLs |
| display_name | VARCHAR(150) | Required |
| phone, email | VARCHAR | Optional |
| status | ENUM `OPEN`, `CLOSED` | CLOSED hides the storefront catalog and blocks orders |
| min_order_amount, delivery_fee | DECIMAL(12,2) | ≥ 0, default 0 |
| cod_enabled | BOOLEAN | Default true |
| audit + version | | `created_by/date`, `updated_by/date`, `version` |

### 4.2 `categories` (tenant level)

| Column | Type | Rules |
|---|---|---|
| id | VARCHAR(36) PK | UUID |
| tenant_id | VARCHAR(36) NOT NULL | Owner |
| parent_id | VARCHAR(36) NULL | FK → categories.id; same tenant; max depth 3 |
| name | VARCHAR(120) | Required, 2–120 chars; unique (case-insensitive) among siblings |
| slug | VARCHAR(120) | Auto from name, editable; unique per tenant |
| description | VARCHAR(500) | Optional |
| image_url | VARCHAR(500) | Optional |
| sort_order | INT | Default 0; ascending within parent |
| status | ENUM `ACTIVE`, `INACTIVE` | Default ACTIVE |
| origin_organization_id, origin_store_id | VARCHAR(36) NULL | From JWT at create (null for tenant/super admins) |
| audit + version | | |

Indexes: `(tenant_id, slug)` unique, `(tenant_id, parent_id, lower(name))` unique, `(tenant_id, status)`.

### 4.3 `products` (tenant level)

| Column | Notes |
|---|---|
| id, tenant_id, category_id | `category_id` → categories (same tenant) |
| name, slug, brand, short_description, description | `slug` unique per tenant |
| primary_image_url, + `product_images` gallery | Same as v1 |
| status `DRAFT` / `ACTIVE` / `INACTIVE` | Same lifecycle as v1 |
| origin_organization_id, origin_store_id, audit, version | |

Removed from v1: `organization_id`, `sku`, `regular_price`, `sale_price`, `track_inventory`, `stock_quantity`, `stock_status`.

### 4.4 `items` – SKU (tenant level)

| Column | Rules |
|---|---|
| id, tenant_id, product_id | |
| sku | Required; unique per tenant |
| barcode | Optional (EAN/UPC); unique per tenant when present |
| variant_label | e.g. "5 kg", "500 ml"; required when the product has more than one item |
| unit_of_measure | `PIECE`, `KG`, `GRAM`, `LITRE`, `ML`, `PACK`, `DOZEN` |
| net_quantity | DECIMAL(12,3) > 0 |
| image_url | Optional (falls back to the product image) |
| hsn_code | Optional, captured for future GST |
| status | `ACTIVE` / `INACTIVE` |
| origin_organization_id, origin_store_id, audit, version | |

### 4.5 `store_items` – assortment and pricing (store level)

| Column | Rules |
|---|---|
| id, tenant_id, organization_id, store_id, item_id | Unique `(store_id, item_id)` |
| listed | BOOLEAN — visible on this store's website |
| mrp | DECIMAL(12,2) > 0 |
| selling_price | DECIMAL(12,2) > 0 and ≤ mrp |
| audit + version | |

### 4.6 `store_inventory` and `inventory_movements` (store level)

| `store_inventory` column | Rules |
|---|---|
| id, tenant_id, organization_id, store_id, item_id | Unique `(store_id, item_id)` |
| track_inventory | When false, the item is always available |
| on_hand | INT ≥ 0 |
| reserved | INT ≥ 0 (held by placed, unfulfilled orders) |
| low_stock_threshold | INT ≥ 0, default 5 |
| version | Optimistic locking for concurrent adjustments |

`available = on_hand − reserved`. Stock status: `IN_STOCK` when available > threshold, `LOW_STOCK` when 0 < available ≤
threshold, `OUT_OF_STOCK` when available ≤ 0.

| `inventory_movements` column | Rules |
|---|---|
| id, tenant_id, store_id, item_id | |
| type | `OPENING`, `RESTOCK`, `ADJUSTMENT`, `DAMAGE`, `COUNT`, `SALE`, `CANCEL_RETURN` |
| quantity_delta | Signed INT (for COUNT: the difference applied) |
| on_hand_after | INT |
| reason, reference_id | `reference_id` = order id for SALE / CANCEL_RETURN |
| created_by, created_date | Append-only, never updated |

### 4.7 Visibility rule (storefront)

An item appears on store **S** when **all** of these hold:

- the store is `OPEN`;
- `store_items.listed = true` and selling price is set;
- the item is ACTIVE;
- the product is ACTIVE;
- the category and all its ancestors are ACTIVE;
- the item is available (`track_inventory = false` **or** available > 0). Out-of-stock items are shown as "Out of stock",
  not hidden.

---

## 5. Roles, permissions and scope

### 5.1 Permissions (auth-service seed)

| Permission | Status |
|---|---|
| `ECOMMERCE_CATEGORY_ADMIN_VIEW`, `ECOMMERCE_CATEGORY_ADMIN_MANAGE` | Exists — MANAGE covers create, update, activate, deactivate, delete |
| `ECOMMERCE_PRODUCT_ADMIN_VIEW`, `_CREATE`, `_UPDATE` | Exists — also covers items (SKU) |
| `ECOMMERCE_STORE_ADMIN_VIEW`, `ECOMMERCE_STORE_ADMIN_MANAGE` | **New** — online store profile and settings |
| `ECOMMERCE_PRICING_ADMIN_VIEW`, `ECOMMERCE_PRICING_ADMIN_UPDATE` | **New** — store assortment and prices |
| `ECOMMERCE_INVENTORY_ADMIN_VIEW`, `ECOMMERCE_INVENTORY_ADMIN_ADJUST` | **New** — stock and movements |
| `ECOMMERCE_ORDER_ADMIN_VIEW`, `ECOMMERCE_ORDER_ADMIN_UPDATE` | **New** — store orders |
| `ECOMMERCE_ORDER_PLACE` | **New** — customer checkout (role USER) |

SUPER_ADMIN passes every role and permission check by design (central `AccessGuard` bypass).

### 5.2 Capability matrix

✅ = allowed in scope · 👁 = view only · — = no access. "Own store" = JWT `organizationId` (D-10: a store is an
organization; ORG_ADMIN is the store admin).

| Capability | SUPER | TENANT_ADMIN | ORG_ADMIN (Store admin) | ORG_UNIT_ADMIN | ECOM_ADMIN | ECOM_MANAGER | STAFF | USER |
|---|---|---|---|---|---|---|---|---|
| Enable online store | ✅ all | ✅ tenant | ✅ own store | — | — | — | — | — |
| Store settings | ✅ | ✅ | ✅ own store | 👁 | 👁 | 👁 | 👁 own store | — |
| Categories | ✅ | ✅ | ✅ (D-4) | 👁 | ✅ (D-4) | 👁 | 👁 | — |
| Products and items | ✅ | ✅ | ✅ (D-4) | 👁 | ✅ (D-4) | ✅ (D-4) | 👁 | — |
| Store pricing | ✅ | ✅ tenant stores | ✅ own store | 👁 | ✅ own store | ✅ own store | 👁 | — |
| Inventory adjust | ✅ | ✅ | ✅ | ✅ own store | ✅ own store | ✅ own store | ✅ own store | — |
| Orders (store) | ✅ | ✅ | ✅ | ✅ own store | ✅ own store | ✅ own store | ✅ status only | — |
| Store users | ✅ | ✅ | ✅ | ✅ own store (no admin roles) | — | — | — | — |
| Customer: browse, cart, order | — | — | — | — | — | — | — | ✅ |

### 5.3 Scope resolution rules (ecommerce-service)

| Data | Read filter | Write target |
|---|---|---|
| Tenant catalog | `tenant_id` = JWT tenant (SUPER: all, or `?tenantId=`) | JWT tenant; SUPER must send `tenantId` |
| Store data | SUPER: all; TENANT_ADMIN: tenant; everyone else: `store_id ∈` JWT organizations (D-10) | `storeId` path param validated with the same rule |

The admin UI uses a **store context**: the store of the session's active level (D-9).

- Store-scoped users work in their own store.
- SUPER, TENANT and ORG admins switch into a store with the level switcher in the admin header (Slice A3).

---

## 6. Category management – detailed requirement

### 6.1 User stories

- **FR-C1** As a Store Admin I want to create top-level categories and subcategories so that products can be organized
  for customers.
- **FR-C2** As a Store Admin I want to see all categories of my tenant as a tree, with product counts, so that I can
  reuse existing ones instead of duplicating them.
- **FR-C3** As a Store Admin I want to edit, reorder, activate and deactivate categories my store created.
- **FR-C4** As a Store Admin I want to delete a category only when it has no subcategories and no products, so that
  nothing is orphaned.
- **FR-C5** As a Tenant Admin I want to manage every category in my tenant.
- **FR-C6** As a customer I want to browse the store's categories and see only those with products available in that
  store.

### 6.2 Business rules

| # | Rule | Error |
|---|---|---|
| BR-1 | Name required, 2–120 chars, trimmed | 400 `VALIDATION_FAILED` |
| BR-2 | Name unique (case-insensitive) among siblings in the same tenant | 409 `CATEGORY_NAME_EXISTS` |
| BR-3 | Slug auto-generated from name when blank; lowercase `a-z0-9-`; unique per tenant | 409 `CATEGORY_SLUG_EXISTS` |
| BR-4 | Parent must exist, belong to the same tenant and be ACTIVE | 400 `CATEGORY_PARENT_INVALID` |
| BR-5 | Max depth 3 (Department → Category → Subcategory) | 400 `CATEGORY_DEPTH_EXCEEDED` |
| BR-6 | Cannot move a category under itself or its descendants | 400 `CATEGORY_CYCLE` |
| BR-7 | Delete only when it has no child categories and no products (any status) | 409 `CATEGORY_IN_USE` |
| BR-8 | Deactivate is always allowed; it hides the subtree on the storefront without editing the children | — |
| BR-9 | A product can be ACTIVE only if its category is ACTIVE | 400 on product activation |
| BR-10 | Edit, activate, deactivate and delete follow governance D-4 | 403 `CATEGORY_EDIT_NOT_ALLOWED` |
| BR-11 | Update must send `version`; a mismatch means someone else saved first | 409 `OPTIMISTIC_LOCK` |

### 6.3 Admin API (ecommerce-service)

Base: `/api/ecommerce/v1/admin`. Orchestration exposes the same operations under `/app-api/admin/ecommerce/v1`.

| Operation | Method | Path | Roles (any) | Permission |
|---|---|---|---|---|
| List (flat, filterable) | GET | `/categories` | SUPER, TENANT_ADMIN, ORG_ADMIN, ORG_UNIT_ADMIN, ORG_MANAGER, ECOM_ADMIN, ECOM_MANAGER, STAFF | `CATEGORY_ADMIN_VIEW` |
| Tree | GET | `/categories/tree` | same as list | `CATEGORY_ADMIN_VIEW` |
| Details | GET | `/categories/{categoryId}` | same as list | `CATEGORY_ADMIN_VIEW` |
| Create | POST | `/categories` | SUPER, TENANT_ADMIN, ORG_ADMIN, ORG_UNIT_ADMIN, ECOM_ADMIN | `CATEGORY_ADMIN_MANAGE` |
| Update | PUT | `/categories/{categoryId}` | same as create | `CATEGORY_ADMIN_MANAGE` |
| Activate | PATCH | `/categories/{categoryId}/activate` | same as create | `CATEGORY_ADMIN_MANAGE` |
| Deactivate | PATCH | `/categories/{categoryId}/deactivate` | same as create | `CATEGORY_ADMIN_MANAGE` |
| Delete (unused only) | DELETE | `/categories/{categoryId}` | same as create | `CATEGORY_ADMIN_MANAGE` |
| Reorder siblings | PATCH | `/categories/reorder` | same as create | `CATEGORY_ADMIN_MANAGE` |

**List query parameters:** `search` (name/slug), `status` (`ACTIVE|INACTIVE`), `parentId` (use `root` for top level),
`tenantId` (SUPER only), `page` (default 0), `size` (default 50, max 200), `sort` (`sortOrder|name|updatedDate`).

**Create / update request**

```json
{
  "name": "Rice & Rice Products",
  "slug": "rice",
  "parentId": "c1f0…",
  "description": "Raw rice, boiled rice, basmati and more",
  "imageUrl": "/categories/rice.webp",
  "sortOrder": 10,
  "status": "ACTIVE",
  "tenantId": null,
  "version": 3
}
```

- `slug` optional (auto from name). `parentId` null means top level. `status` optional (default ACTIVE).
- `tenantId` is only for SUPER_ADMIN on create and is ignored otherwise.
- `version` is required on update and ignored on create.

**Category response**

```json
{
  "id": "9b2e…",
  "tenantId": "t-001",
  "parentId": "c1f0…",
  "parentName": "Groceries",
  "name": "Rice & Rice Products",
  "slug": "rice",
  "path": "Groceries / Rice & Rice Products",
  "depth": 2,
  "description": "Raw rice, boiled rice, basmati and more",
  "imageUrl": "/categories/rice.webp",
  "sortOrder": 10,
  "status": "ACTIVE",
  "childCount": 3,
  "productCount": 42,
  "originStoreId": "unit-chennai-01",
  "canEdit": true,
  "createdBy": "user-123",
  "createdDate": "2026-10-04T10:15:00Z",
  "updatedBy": "user-123",
  "updatedDate": "2026-10-04T10:15:00Z",
  "version": 3
}
```

- `canEdit` is computed server-side from D-4, so the UI does not duplicate the governance logic.
- The list returns the standard page envelope (`content`, `page`, `size`, `totalElements`, `totalPages`).
- `/tree` returns nested nodes `{ …category, children: [] }` sorted by `sortOrder`, then `name`.

**Reorder request:** `[{ "id": "…", "sortOrder": 10 }, …]` — every id must share the same parent; the change is
transactional.

### 6.4 Storefront API (public, no login)

| Operation | Method | Orchestration path |
|---|---|---|
| Store categories tree (visible only, §4.7) | GET | `/app-api/ecommerce/v1/stores/{storeSlug}/categories` |
| Category landing (category + its products) | GET | `/app-api/ecommerce/v1/stores/{storeSlug}/categories/{categorySlug}/products` |

### 6.5 Admin UI – pages and flow

**Navigation (admin sidebar)**

- Catalog: Categories, Products
- Store: Pricing, Inventory, Orders, Store settings
- People: Store users

**Routes** (add to `ROUTES` and `PAGE_SEO`)

| Route | Page | Purpose |
|---|---|---|
| `/admin/catalog/categories` | `CategoriesListPage` | Tree table, search, status filter |
| `/admin/catalog/categories/new?parentId=` | `CategoryFormPage` (create) | Create top-level or subcategory |
| `/admin/catalog/categories/:categoryId/edit` | `CategoryFormPage` (edit) | Edit; read-only when `canEdit = false` |

**Categories list page**

- Header "Categories" with primary action **Add category**.
- Toolbar: search box (debounced 300 ms, server-side), status filter (All / Active / Inactive), "Expand all / Collapse
  all".
- Tree table columns:

  | Column | Content |
  |---|---|
  | Name | Indented by depth, thumbnail |
  | Slug | |
  | Products | Count |
  | Subcategories | Count |
  | Status | `EntityStatusBadge` |
  | Updated | Date and time |
  | Actions | See below |

- Row actions:
  - **Edit**.
  - **Add subcategory** — hidden at depth 3.
  - **Activate** / **Deactivate**.
  - **Delete** — only when `productCount = 0` and `childCount = 0`.
  - All actions are disabled with a tooltip when `canEdit = false` ("Created by another store").
- Empty state: "No categories yet. Create your first category to start adding products." plus **Add category**.
- No-results state: "No categories match the selected filters."
- Delete opens a confirm dialog. A 409 `CATEGORY_IN_USE` shows "Move or delete its products and subcategories first."

**Category form page**

- Sections:
  - **Basic**: Name*, Slug (auto-filled while typing until edited manually), Parent (tree select showing the full path;
    excludes self and descendants; depth-3 nodes are disabled), Description.
  - **Display**: Image URL with preview, Sort order.
  - **Status**: Active toggle.
- Actions: **Save**, **Save & add another** (create only), **Cancel** (unsaved-changes guard via `useBlocker`).
- Edit mode adds a meta panel: created/updated by and date, origin store, product count, and a link "View products in
  this category" (opens the product list filtered by `categoryId`).
- Field errors come from API `fieldErrors`; 409 errors show inline on Name or Slug.

**Product form changes**

- The category select becomes a tree select showing paths ("Groceries / Rice"). Only ACTIVE categories can be picked;
  the current INACTIVE value is shown with a warning.
- Add a "Manage categories" link that opens in a new tab.

**Flow**

```mermaid
flowchart LR
    A[Store Admin logs in] --> B[Admin → Catalog → Categories]
    B -->|empty| C[Add category]
    B --> D[Tree table]
    C --> E[CategoryFormPage]
    D -->|Add subcategory| E
    D -->|Edit| E
    E -->|Save| D
    E -->|Save & add another| E
    D -->|Deactivate / Activate| D
    D -->|Delete unused| F{in use?}
    F -->|yes| G[409: move products first]
    F -->|no| D
    D --> H[Products → Add product → pick category]
```

---

## 7. End-to-end roadmap – step-by-step checklist

Work top to bottom. Each **slice** must be verifiable in about 2–5 minutes. Tick a box only after the "Verify" steps
pass.

### Phase 0 — Foundations (mostly done)

- [x] Role-first, permission-second RBAC with tenant/org/unit claims in the JWT.
- [x] `ORG_UNIT_ADMIN` = Store Admin, scoped by `organizationUnitId`.
- [x] SUPER_ADMIN central bypass in `AccessGuard`; hierarchical read scoping in ecommerce.
- [x] Session claims debug panel and route error boundary (UI).
- [x] Shared `JWT_SECRET` across services.
- [ ] Runbook verified on a clean machine:
  1. Reset the databases.
  2. Bootstrap SUPER_ADMIN.
  3. Create tenant → organization → store unit.
  4. Assign ORG_UNIT_ADMIN.
  5. Store admin logs in and sees the expected claims.
- [x] Seed the new permissions from §5.1 and map them to roles per §5.2 (auth-service `V4` seed; reset the auth DB).
- [x] Organization-level roles (TENANT_ADMIN, ORG_ADMIN, ORG_MANAGER) cover every store of their node
  (`AccessGuard.requireOrganizationUnit`, `resolveOrganizationUnitFilter`).

### Phase 1 — Online store profile

**Slice 1.1 – Enable online store (backend)**

- [x] ecommerce: `ecommerce_stores` migration (`V3`), entity, repository.
- [x] ecommerce:
  - `POST /admin/stores`
  - `GET /admin/stores`
  - `GET /admin/stores/{storeId}`
  - `PUT /admin/stores/{storeId}`
  - `PATCH /admin/stores/{storeId}/open|close`
  - `GET /admin/stores/current` (store-scoped users)
- [x] orchestration: on enable, load the unit from organization-service and pass `tenantId` / `organizationId`; reject
  unknown units (404) and non-ACTIVE units (400 `STORE_UNIT_INACTIVE`). New stores start `CLOSED`.
- [ ] Verify: SUPER enables the store for a unit; the store admin's `GET /stores/current` returns it; another store's
  admin gets 403.

**Slice 1.2 – Store context and settings UI**

- [x] UI: `useAdminStoreContext` hook. Store-scoped users are locked to their store; broader admins get a header selector
  persisted in localStorage.
- [x] UI: `/admin/store/settings` page with display name, slug, phone, open/closed, min order, delivery fee, COD.
- [ ] Verify: the store admin sees their store name in the header and can save settings. (The localStorage store
  selector was replaced by the level switcher in Slice A3.)

### Phase 2 — Category management (§6)

**Slice 2.1 – Category API: create, list, details**

- [x] Migration: v2 `categories` table (§4.2). Done as in-place `V4__categories_tenant_level.sql` (no DB reset needed).
- [x] `CategoryService` with BR-1…BR-6 and D-4 governance; `CategoryController` with list / tree / details / create
  (plus update, for BR-6 cycle and BR-11 version checks).
- [x] Orchestration facade and Feign client methods.
- [ ] Verify (curl or REST client): create top-level "Groceries", child "Rice", grandchild "Basmati". A fourth level
  returns 400 `CATEGORY_DEPTH_EXCEEDED`. A duplicate sibling name returns 409.

**Slice 2.2 – Categories list page (read-only)**

- [x] Routes, SEO keys, sidebar entry; `categoryApi.ts` list/tree; `CategoriesListPage` tree table with search, status
  filter, empty states.
- [ ] Verify: `/admin/catalog/categories` shows the three-level tree with counts.

**Slice 2.3 – Create and edit category page**

- [x] `CategoryFormPage` (create + edit), parent tree select, slug auto-fill, unsaved guard, field and 409 errors,
  `version` on update.
- [ ] Verify: create a subcategory from a row action; rename it; a stale edit in a second tab gets 409
  `OPTIMISTIC_LOCK`.

**Slice 2.4 – Activate, deactivate, delete, reorder**

- [x] API: activate / deactivate / delete (BR-7) / reorder; UI row actions, confirm dialog, `canEdit` gating.
- [ ] Verify:
  - Deleting a category that has a child returns 409.
  - Deleting a leaf works.
  - Deactivate updates the badge.
  - A user from another store sees the actions disabled.

### Phase 3 — Tenant catalog refactor: Product + Item (SKU)

**Slice 3.1 – Schema and product API refactor**

- [x] Migration: v2 `products`, `product_images`, `items` (§4.3–4.4); drop price/stock/org columns from products.
- [x] Product API: tenant scope, origin store, D-4 governance, category must be same tenant.
- [x] Remove price/stock from `SaveProductRequest`, responses and the orchestration DTOs.
- [ ] Verify: create a product in category "Rice"; the list shows it for the store admin and the tenant admin.

**Slice 3.2 – Item (SKU) API**

- [x] Endpoints:
  - `GET /admin/products/{productId}/items`
  - `POST /admin/products/{productId}/items`
  - `PUT /admin/items/{itemId}`
  - `PATCH /admin/items/{itemId}/activate|deactivate`
- [x] Rules: SKU unique per tenant (409 `SKU_EXISTS`), barcode unique per tenant, net quantity > 0, variant label
  required when there are 2 or more items.
- [x] Product activation now requires: ACTIVE category, primary image, at least one ACTIVE item.
- [ ] Verify: add items "1 kg" and "5 kg"; a duplicate SKU returns 409; activating a product with no items returns 400.

**Slice 3.3 – Product form + items UI**

- [x] Product form: remove the pricing/inventory sections; category tree select; an "Items (SKUs)" section with an inline
  table (add / edit / deactivate).
- [x] Product list: "Items" column (count); the SKU search matches item SKU or barcode.
- [x] Product preview: lists the items. Price shows "Set in store pricing" until Phase 4.
- [ ] Verify: the full product with two items is created from the UI and activated.

### Phase 4 — Store assortment and pricing

**Slice 4.1 – Pricing API**

- [x] Migration `store_items` (§4.5).
- [x] Endpoints:
  - `GET /admin/stores/{storeId}/items?search&categoryId&listed&page&size` — every tenant item with this store's
    listing and price, null when not yet priced.
  - `PUT /admin/stores/{storeId}/items/{itemId}` with `{ listed, mrp, sellingPrice, version }`.
  - `PUT /admin/stores/{storeId}/items` for bulk (max 200 rows, transactional).
- [x] Rules (D-7): listing requires both prices; `sellingPrice ≤ mrp`. Store scope per §5.3.
- [ ] Verify: the store admin prices "Ponni 5 kg" at MRP 450 / selling 420; another store's admin gets 403;
  `sellingPrice > mrp` returns 400.

**Slice 4.2 – Pricing UI**

- [x] `/admin/store/pricing`: grid with search, category filter, listed filter; inline MRP / selling price editing;
  "Save changes" sends the bulk update; dirty-row highlight; unsaved guard.
- [ ] Verify: edit 5 rows, save once, reload — the values persist.

### Phase 4A — Access levels, current context and user management (D-9)

Order: A1 → A2 → A2a → A3 → A2b, then B1–B4, then C1–C2, then D1. A1 and A2 change the token, so every user signs in again after
deploy.

**Slice A1 – Active scope in the token (auth-service)**

- [x] Effective roles and permissions are computed for one active scope (assignments at that scope or above); new
  `scopeLevel` claim (`PLATFORM | TENANT | ORGANIZATION | ORGANIZATION_UNIT`).
- [x] The refresh token stores the active scope, so refresh keeps it; at login the default is the broadest assignment.
- [x] `GET /v1/me/scopes` — the user's assignments with their level.
- [ ] Verify: a user with TENANT_ADMIN in tenant A and STAFF in a store of tenant B gets only tenant-A rights after login.

**Slice A2 – Switch scope API (auth + orchestration)**

- [x] `POST /app-api/auth/scope` with `{ tenantId, organizationId, organizationUnitId }` — validated against the user's
  assignments and the hierarchy; reissues the session cookie.
- [x] `GET /app-api/auth/scopes` — levels the user may enter, with tenant / organization / unit names.
- [x] `/app-api/auth/session` returns the active level and its names.
- [ ] Verify: switching changes the session; switching to a scope the user does not hold returns 403.

**Slice A2a – 12-character user IDs (auth-service)**

- [x] New users get an ID of exactly 12 Crockford Base32 characters, no separators (e.g. `K7QM2XRP9F4D`): uppercase,
  no `I L O U`, 60 random bits from `SecureRandom`, unique key with retry on collision.
- [x] Existing UUID users keep their IDs; ID columns are widened so both formats fit; no data rewrite across services.
- [ ] Verify: sign up a new user — the ID matches `^[0-9A-HJKMNP-TV-Z]{12}$`; an existing user still signs in.

**Slice A2b – Lightweight token: roles and scope only**

- [x] The access token carries roles and the active scope, no permissions.
- [x] Auth-service publishes the role → permission map; the shared security library caches it and resolves permissions
  for `@RequireAccess` checks.
- [x] The session response still returns the full permission list to the UI.
- [ ] Verify: a super admin's token is well under 1 KB; admin pages and permission checks behave as before.

**Slice A3 – Context bar and switcher (UI)**

- [x] Admin header shows the current level ("Platform › Tenant › Organization › Store") with a switcher dialog; it
  replaces the store picker.
- [x] Store pages (Online Store, Pricing, later Inventory and Orders) use the active store, or prompt "Choose a store".
- [x] Organization pages use the active tenant and organization instead of the first tenant returned.
- [ ] Verify: super admin switches Platform → tenant → organization → store; the header and the Pricing page follow.

**Slice B1 – Scoped user list API**

- [x] Auth-service `GET /v1/users?search&roleCode&status&page&size`, scoped by the active level (D-9); each user comes
  with their assignments inside that scope. Requires `USER_VIEW`.
- [x] Reading a user's role assignments checks that the user is inside the caller's scope.
- [x] Orchestration `GET /app-api/admin/users` adds tenant / organization / unit names.
- [ ] Verify: backend tests for platform, tenant, organization and store callers.

**Slice B2 – Users page**

- [x] `/admin/users`: name, email, role-at-scope chips, status, last login; search and role filter; a detail panel
  listing every assignment.
- [ ] Verify: super admin at platform level sees every user; after switching into tenant A, only tenant A's users show.

**Slice B3 – Assign and revoke access**

- [x] Orchestration exposes role assignment (list / assign / revoke).
- [x] "Add access" dialog: only roles the caller may grant, at scopes inside the active level; revoke with
  confirmation.
- [ ] Verify: a tenant admin makes user X store admin of store S; X signs in and lands in store S with store features.

**Slice B4 – Create and deactivate users**

- [x] Auth-service `POST /v1/users` (username, email, display name, temporary password, first assignment); first sign-in
  forces a password change.
- [x] Activate / deactivate a user (no delete).
- [ ] Verify: create a user, sign in as them — the password change is forced; a deactivated user cannot sign in.

**Slice C1 – Super-admin application control**

- [x] Only SUPER_ADMIN can create or change tenant applications; TENANT_ADMIN is read-only.
- [x] Tenant detail page: Applications card with Enable / Disable per application for that tenant.
- [x] Applications page follows the active tenant, with a tenant picker at platform level.
- [ ] Verify: super admin disables ECOMMERCE for tenant A; tenant A's admin sees it read-only.

**Slice C2 – Enforce applications**

- [x] The session lists the active tenant's enabled applications; the nav hides disabled modules.
- [x] Orchestration rejects ecommerce calls for tenants without ECOMMERCE (403 `APPLICATION_DISABLED`).
- [ ] Verify: disable ECOMMERCE — Products and Pricing disappear and the API refuses calls; re-enable — they return.

**Slice D1 – Level-aware navigation and scope hardening**

- [x] Admin nav is driven by the active level; pages show "No access" instead of failing.
- [x] Organization-service list endpoints apply organization and unit scope, not just tenant.
- [ ] Verify: an ORG_ADMIN sees only their organization's units, locations and users.

### Phase E — Organization model and fresh baseline (D-10)

Order: E1 → E2 → E3a → E3b → E4, before Phase 5. All databases are reset once in E4.

**Slice E1 – Types, domains and tenant configuration (organization-service)**

- [x] Squashed V1: `business_domains`, `node_types` + `node_type_capabilities`, `tenant_node_types` (allowed types and
  label overrides); seeds for Grocery / Retail and General, including a `STORE` organization type with `ONLINE_STORE`.
- [x] `tenants.business_domain_code`; organization and unit `type` become type codes validated against the tenant's
  allowed types (enums removed); `attributes` JSON on organizations and units; `parent_organization_id` removed;
  nullable `location_id` on units.
- [x] APIs: SUPER_ADMIN manages a tenant's domain and allowed types (choosing a domain pre-fills them);
  `GET /v1/tenants/{tenantId}/node-types` for menus and labels.
- [ ] Verify: creating a unit with a type the tenant does not allow returns 400; tests for each rule.

**Slice E2 – Store = organization (ecommerce, orchestration, auth)**

- [x] Ecommerce squashed V1: `store_id` = organization id; `origin_store_id` removed; edit governance (D-4) by
  organization.
- [x] Enabling an online store validates that the organization's type has `ONLINE_STORE`.
- [x] Auth squashed V1 (same roles and permissions); orchestration passes organization ids for stores.
- [ ] Verify: a store admin at organization level lists items, edits prices and enables the online store.

**Slice E3a – Store pages at organization level (UI)**

- [x] Store pages use the active organization; a store admin lands in their store; a tenant admin with one store opens
  it in one step (several stores: pick from a list).
- [x] Enabling the online store enables the store in the session — no unit picker, no "Enable another store".
- [x] "Add store" only for TENANT_ADMIN and SUPER_ADMIN; organization and unit forms offer only the tenant's allowed
  types; the parent organization field is gone.
- [x] A unit admin (ORG_UNIT_ADMIN) views catalog, pricing and store settings but cannot change them.
- [ ] Verify: a store admin enables the online store and prices items without choosing a store; a tenant admin with
  one store opens it in one click.

**Slice E3b – Store labels and tenant types (UI)**

- [x] Tenant form: business domain and allowed types with labels (SUPER_ADMIN). Domain is chosen on create; the tenant
  page has a "Business Domain & Types" panel to change the domain, allowed types and label overrides.
- [x] Labels come from the tenant's types: "Store" / "Stores" instead of "Organization"; ORG_ADMIN shown as "Store admin".
  A level uses its type's name only when the tenant allows exactly one type there; otherwise "Organization" / "Unit".
- [ ] Verify: as a store admin, the word "Organization" does not appear; categories, products and pricing work without
  choosing a store.

**Slice E4 – Fresh deploy**

- [ ] Reset all databases; deploy every service and the UI together.
- [ ] Onboarding run: super admin creates the tenant (Grocery / Retail), its store, enables ECOMMERCE, creates the store
  admin; the store admin adds categories and products and sets prices.
- [ ] Verify: the onboarding run completes with no manual database steps.

### Phase 5 — Store inventory

**Slice 5.1 – Inventory API**

- [ ] Migrations `store_inventory`, `inventory_movements` (§4.6).
- [ ] Endpoints:
  - `GET /admin/stores/{storeId}/inventory?search&stockStatus&page&size`
  - `POST /admin/stores/{storeId}/inventory/{itemId}/adjustments` with `{ type, quantity, reason }`
  - `GET /admin/stores/{storeId}/inventory/{itemId}/movements`
  - `PATCH /admin/stores/{storeId}/inventory/{itemId}` with `{ trackInventory, lowStockThreshold }`
- [ ] Rules: on-hand never negative; every change writes a movement in the same transaction; optimistic locking.
- [ ] Verify: RESTOCK +50 then DAMAGE −2 gives on-hand 48 with 2 movements; a −100 adjustment returns 400.

**Slice 5.2 – Inventory UI**

- [ ] `/admin/store/inventory`: stock table with status chips (In stock / Low / Out); an "Adjust stock" dialog; a
  movement history drawer; a low-stock filter.
- [ ] Verify: a STAFF user can adjust stock but cannot open the pricing page.

### Phase 6 — Customer storefront on live APIs

**Slice 6.1 – Public catalog API**

- [ ] Public, store-scoped endpoints:
  - `GET /stores/{storeSlug}`
  - `GET /stores/{storeSlug}/categories`
  - `GET /stores/{storeSlug}/products?categorySlug&search&sort&page&size` — product cards with the lowest selling
    price, MRP, discount % and stock status.
  - `GET /stores/{storeSlug}/products/{productSlug}` — product with its visible items.
- [ ] Applies the §4.7 visibility rule; DRAFT / INACTIVE never leak.
- [ ] Orchestration permits these paths without a session.

**Slice 6.2 – Storefront UI on APIs**

- [ ] `VITE_STORE_SLUG` in `src/constants/env.ts`; storefront `catalogApi.ts`.
- [ ] Home, category navigation, product listing, search and product details read from the API instead of `src/data/`.
- [ ] Product details: item (size) selector; price shows selling price, struck-through MRP and "You save".
- [ ] Verify: an item priced and stocked in Phase 4–5 appears on the storefront; deactivating its category hides it.

**Slice 6.3 – Cart on items**

- [ ] Cart line = `{ storeSlug, itemId, quantity }` plus a display snapshot; prices are re-validated through
  `POST /stores/{storeSlug}/cart/quote` (current prices, availability, totals, delivery fee, min order).
- [ ] Verify: change a price in admin; the cart shows the updated price and a "Price updated" notice.

### Phase 7 — Checkout and orders (COD first)

**Slice 7.1 – Order API**

- [ ] Tables: `orders` (number, store, customer user id, address snapshot, totals, status, payment method) and
  `order_lines` (item snapshot: name, variant, SKU, MRP, selling price, quantity).
- [ ] Customer endpoints:
  - `POST /stores/{storeSlug}/orders` — logged-in USER; server recomputes prices; validates stock and min order; reserves
    stock.
  - `GET /me/orders`
  - `GET /me/orders/{orderId}`
  - `POST /me/orders/{orderId}/cancel` — only while `PLACED`.
- [ ] Statuses: `PLACED → CONFIRMED → PACKED → OUT_FOR_DELIVERY → DELIVERED`; `CANCELLED` from PLACED or CONFIRMED.
- [ ] Stock effects:
  - Placing an order reserves stock.
  - DELIVERED converts the reservation to a SALE movement (on-hand decreases).
  - CANCELLED releases the reservation.

**Slice 7.2 – Store order admin**

- [ ] Endpoints:
  - `GET /admin/stores/{storeId}/orders?status&search&from&to&page&size`
  - `GET /admin/stores/{storeId}/orders/{orderId}`
  - `PATCH /admin/stores/{storeId}/orders/{orderId}/status` with `{ status, note }`
- [ ] UI: orders list with status tabs; order detail with a timeline and the allowed next-status buttons.

**Slice 7.3 – Customer checkout UI**

- [ ] Replace the demo payment/shipping flow: cart → address → review → place order (COD) → confirmation with order
  number → "My orders" page.
- [ ] Verify the end-to-end flow in §8.

### Phase 8 — Store users (store admin onboarding staff)

Staff listing, creation and role assignment are delivered by Phase 4A (B1–B4). Phase 8 keeps what remains: the store
customers list and the password-reset flow.

**Slice 8.1 – Store users API** (auth / user services via orchestration)

- [ ] Endpoints:
  - `GET /app-api/admin/stores/{storeId}/users` — users holding a role scoped to the store, with roles and status.
  - `POST /app-api/admin/stores/{storeId}/users` — create or invite a user with a store-scoped role
    (ECOM_ADMIN, ECOM_MANAGER, STAFF).
  - `DELETE …/users/{userId}/roles/{roleCode}` — revoke a store-scoped role.
  - `POST …/users/{userId}/password-reset` — sends a reset link or issues a one-time reset; the admin never sees or sets
    the password.
  - `GET /app-api/admin/stores/{storeId}/customers` — read-only: customers who ordered from the store, with order count
    and last order.
- [ ] Rules: a store admin cannot assign SUPER/TENANT/ORG/ORG_UNIT admin roles, cannot act outside its store, and cannot
  edit any user profile (`USER_PROFILE_ADMIN_UPDATE` is not granted).

**Slice 8.2 – Store users UI**

- [ ] `/admin/people/users`: list, "Add staff" dialog (name, email/phone, role), revoke role, "Send password reset".
- [ ] `/admin/people/customers`: read-only list, customer detail with order history and a password-reset action.
- [ ] Verify: the store admin creates a STAFF user; STAFF logs in and sees only Inventory and Orders.

### Phase 9 — Images and media

- [ ] Decide the storage (recommended: GCS bucket + signed upload URL issued by orchestration). Ecommerce stores URLs
  only.
- [ ] Upload component reused by the category, product and item forms; reorder and choose the primary image in the
  product gallery.

### Phase 10 — Hardening and go-live

- [ ] Integration tests per service for scope rules (SUPER / TENANT / ORG / store / other-store / STAFF).
- [ ] Audit fields verified on every write; inventory movements reconcile with on-hand.
- [ ] Rate limiting on public storefront and order endpoints.
- [ ] Observability: structured access-denied logs (exist); order and stock metrics.
- [ ] Deploy: services on GCP, UI on Firebase Hosting with production `VITE_*` values; smoke test of §8.

---

## 8. End-to-end acceptance (all store user types)

The v2 platform is complete when this script passes on a clean environment:

1. **SUPER_ADMIN**
   - Creates tenant "Sri Raja", organization "Sri Raja Super Mart", store unit "Main Store".
   - Enables the online store with slug `sri-raja-main`.
   - Assigns ORG_UNIT_ADMIN to the store admin user.
2. **Store Admin**
   - Logs in; the session panel shows tenant, organization and store ids.
   - Creates categories Groceries → Rice → Basmati.
   - Creates product "India Gate Basmati" with items 1 kg and 5 kg, and activates it.
3. **Store Admin** prices both items, lists them, and records an opening stock of 40 and 15.
4. **Store Admin** creates user "Ravi" with role STAFF. Ravi can adjust stock and update order status but cannot open
   Pricing, Categories or Store users.
5. **Customer**
   - Opens the storefront; sees Groceries → Rice → Basmati and the product with the price.
   - Adds 2 × 5 kg to the cart, registers, and places a COD order.
   - Stock reserved: 15 → 13 available.
6. **Ravi** moves the order CONFIRMED → PACKED → OUT_FOR_DELIVERY → DELIVERED. On-hand becomes 13 and a SALE movement
   is recorded.
7. **Store Admin** views the customer (read-only) and triggers a password reset. They cannot edit the customer's profile
   (403).
8. **Tenant Admin** reaches every store of the tenant via the level switcher. A second store's admin cannot see or change the
   first store's prices, stock or orders (403).
9. Deactivating category "Basmati" hides it and its products from the storefront immediately; the admin still sees them.

---

## 9. Out of scope for v2

- Per-store category overrides (D-1 option C).
- Online payment gateway (Razorpay/UPI) — COD only.
- GST invoices.
- Coupons and promotions.
- Delivery slots and pincode serviceability.
- Delivery partner integration.
- Product reviews.
- Wishlists.
- Bulk import/export (CSV).
- Multi-currency.
- Scheduled publishing.
- Marketplace sellers.

---

## 10. References

| Area | Location |
|---|---|
| v1 product requirements | `docs/requirements/admin-product-management.md` |
| Ecommerce service | `api-services/arivoli-ecommerce-service` |
| Orchestration (BFF, `/app-api`) | `api-services/arivoli-orchestration-service` |
| Auth / roles / permissions seed | `api-services/arivoli-auth-service` (`V4__seed_default_roles_permissions.sql`) |
| Organization / tenant / unit | `api-services/arivoli-organization-service` |
| Shared security (`AccessGuard`, `PlatformRoles`) | `frameworks/arivoli-maan-security` |
| UI | `sri-raja-super-mart-ui` (`src/pages/admin`, `src/integrations/backend/ecommerce`) |
