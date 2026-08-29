# Ecommerce Admin – Product Management Requirements v1

## 1. Purpose

This document defines the functional requirements for the first ecommerce admin implementation covering:

- Product List
- Add Product
- Edit Product
- Product Preview

The objective is to support the complete admin workflow for creating, maintaining, reviewing, and publishing products before moving to inventory, orders, promotions, and other ecommerce modules.

This phase assumes that authentication, authorization, and user management remain in the existing services. The ecommerce service will manage only ecommerce-specific data.

---

# 2. Product Management Scope

The product administration module must allow authorized administrators to:

- View all products.
- Search and filter products.
- Create new products.
- Save incomplete products as drafts.
- Edit existing products.
- Activate or deactivate products.
- Preview how a product will appear to customers.
- View product images.
- Associate products with categories.
- Maintain pricing information.
- Maintain basic stock information where applicable.
- Prevent invalid products from being published.

Product deletion should preferably be implemented as deactivation or soft deletion rather than permanent database deletion.

---

# 3. Product Status

Products should support the following initial statuses:

### DRAFT

Product exists in the admin system but must not be displayed to customers.

Typical use:

- Product creation is incomplete.
- Images have not yet been uploaded.
- Pricing is not finalized.
- Product is being reviewed.

### ACTIVE

Product is published and eligible to be returned through customer-facing product APIs.

An ACTIVE product must satisfy all required publishing validations.

### INACTIVE

Product exists but is intentionally unavailable to customers.

Typical use:

- Temporarily removed from sale.
- Discontinued.
- Awaiting stock or business approval.

For the first implementation, these three statuses are sufficient.

---

# 4. Product List Page

## 4.1 Purpose

The Product List page is the main administrative entry point for product management.

It must allow administrators to quickly understand which products exist, their current status, and perform common management actions.

## 4.2 Page Header

Display:

**Products**

Primary action:

**Add Product**

Selecting Add Product opens the Add Product page.

## 4.3 Product List Columns

The initial table should contain:

| Column | Description |
|---|---|
| Product | Primary image thumbnail and product name |
| SKU | Product SKU |
| Category | Primary category |
| Price | Current product price |
| Stock | Available stock or stock status |
| Status | Draft / Active / Inactive |
| Updated | Last updated date/time |
| Actions | Product actions |

The first implementation may display `—` when an optional value is not available.

## 4.4 Product Row Actions

Each product should support:

- View / Preview
- Edit
- Activate
- Deactivate

Delete may be added later or implemented as a soft-delete operation.

Actions displayed should depend on the product's current state.

Example:

For DRAFT:

- Preview
- Edit
- Activate

For ACTIVE:

- Preview
- Edit
- Deactivate

For INACTIVE:

- Preview
- Edit
- Activate

## 4.5 Search

The Product List should support searching by:

- Product name
- SKU

Search should be server-side so the same mechanism continues to work when product volume increases.

## 4.6 Filters

Initial filters:

### Status

- All
- Draft
- Active
- Inactive

### Category

Allow administrators to filter products belonging to a selected category.

Additional filters such as stock status, brand, price range, and created date can be introduced later.

## 4.7 Sorting

Initial sorting should support:

- Product name
- Created date
- Updated date
- Price

Default sorting:

**Updated date descending**

This displays recently modified products first.

## 4.8 Pagination

Product listing must use server-side pagination.

Initial default:

**20 products per page**

Supported page sizes may include:

- 20
- 50
- 100

The response should provide sufficient metadata for the UI to display:

- Current page
- Page size
- Total products
- Total pages

## 4.9 Empty State

If no products exist:

Display a message similar to:

**No products have been added yet.**

Provide:

**Add Product**

If filters or search produce no results:

Display:

**No products match the selected filters.**

---

# 5. Add Product Page

## 5.1 Purpose

The Add Product page allows an administrator to create a new ecommerce product.

The page should be organized into logical sections rather than exposing database fields directly.

## 5.2 Basic Information

Fields:

### Product Name

Required.

Human-readable product name shown to administrators and customers.

Example:

`Java Programming Masterclass`

### Slug

Used in customer-facing product URLs.

Example:

`java-programming-masterclass`

The system should automatically generate the slug from the product name.

Administrators may optionally modify it.

The slug must be unique.

### SKU

Required.

Unique internal product identifier.

Example:

`JAVA-MASTER-001`

SKU must be unique across products.

### Short Description

Optional initially but recommended.

Used for product cards and summary displays.

### Description

Detailed product information.

Should support formatted content if the admin UI already provides or plans to provide a rich-text editor.

---

# 6. Product Classification

## 6.1 Category

A product must be associated with at least one category before it can become ACTIVE.

For the first implementation, support:

- One primary category

The database design may later support multiple categories without requiring major restructuring.

Example:

`Courses → Programming → Java`

Category creation itself should be handled from the Category Management section rather than inline during product creation.

## 6.2 Brand

Brand is optional for Phase 1.

It should not block product creation.

It can be added later if needed.

---

# 7. Pricing Section

The Add Product page should contain a Pricing section.

## 7.1 Regular Price

Required before a product can become ACTIVE.

The system must not accept a negative price.

Example:

`4999.00`

## 7.2 Sale Price

Optional.

If provided:

- Must be greater than or equal to zero.
- Must normally be less than the regular price.

Example:

Regular price:

`4999.00`

Sale price:

`3499.00`

The frontend should display validation if the sale price is greater than or equal to the regular price.

## 7.3 Currency

Currency should not initially be selected independently for every product unless there is a business requirement for multi-currency pricing.

For Phase 1, the platform may use a configured default currency.

Currency can later be moved into ecommerce settings.

---

# 8. Product Images

## 8.1 Primary Image

A product should support one primary image.

The primary image is used for:

- Product listing
- Product cards
- Search results
- Product details

An ACTIVE product should normally require a primary image.

## 8.2 Gallery Images

A product may have multiple additional images.

The administrator should be able to:

- Upload images.
- Remove images.
- Reorder images.
- Select which image is primary.

Actual file-storage architecture should be defined separately from this page requirement.

Only image references/metadata should belong to ecommerce domain data.

---

# 9. Inventory Section

For the initial implementation, support simple inventory rather than introducing a full inventory subsystem.

Fields:

### Track Inventory

Boolean.

Example:

`true`

If enabled, the administrator provides stock quantity.

### Stock Quantity

Numeric whole number.

Example:

`100`

Must not be negative.

### Stock Status

May be automatically derived as:

- IN_STOCK
- OUT_OF_STOCK

For products where inventory is not applicable, `Track Inventory` can be disabled.

This is particularly useful if the ecommerce platform will contain digital products, services, or courses.

More advanced concepts such as:

- Warehouses
- Reserved stock
- Reorder levels
- Inventory movements

should remain outside Phase 1.

---

# 10. Publishing Section

The administrator must be able to select the product state.

Available values:

- Draft
- Active
- Inactive

## 10.1 Save as Draft

Administrators should be able to save partially completed products.

Only minimum persistence requirements should apply.

For example, Product Name may be the only mandatory field required to save the initial draft.

This allows administrators to return and complete the product later.

## 10.2 Publish / Activate

Activating a product should perform stronger validation.

Before activation, the system should validate at minimum:

- Product name exists.
- Slug exists and is unique.
- SKU exists and is unique.
- Category exists.
- Regular price exists.
- Regular price is valid.
- Primary image exists, if image is mandatory.
- Product description satisfies required rules.
- Product is not deleted.

If validation fails, the API should return specific validation errors and the UI should show which sections require attention.

---

# 11. Add Product Actions

The bottom or top action area should provide:

### Save Draft

Persists the product with DRAFT status.

### Save & Activate

Validates publishing requirements and saves the product as ACTIVE.

### Cancel

Returns the administrator to Product List.

If unsaved modifications exist, the frontend should warn before leaving the page.

---

# 12. Edit Product Page

## 12.1 Purpose

The Edit Product page allows administrators to update an existing product.

It should use essentially the same form as Add Product.

The difference is that fields are populated with existing product data.

## 12.2 Editable Information

Administrators should be able to modify:

- Product name
- Slug
- SKU
- Short description
- Description
- Category
- Pricing
- Product images
- Inventory information
- Product status

## 12.3 Save Changes

Saving should update the product's `updatedAt` metadata.

The authenticated user's identifier may also be stored as `updatedBy`.

The ecommerce service should store the external user identifier and should not duplicate the user entity.

## 12.4 Editing Active Products

Administrators should be allowed to edit ACTIVE products.

The product remains ACTIVE unless:

- Administrator explicitly deactivates it.
- The update makes it invalid for publishing.

The backend should prevent updates that leave an ACTIVE product in an invalid state.

For example, an administrator should not be able to remove the price from an ACTIVE product.

They may first change it to DRAFT or INACTIVE if substantial rework is required.

---

# 13. Product Preview Page

## 13.1 Purpose

Product Preview allows an administrator to review product information without requiring the product to be publicly available.

This is particularly important for DRAFT products.

## 13.2 Preview Content

Preview should display approximately the same customer-facing information as the eventual storefront Product Details page:

- Product name
- Primary image
- Gallery images
- Short description
- Full description
- Category
- Regular price
- Sale price
- Stock availability
- SKU

Admin-only information may additionally display:

- Product status
- Last updated date
- Created date

## 13.3 Draft Preview

DRAFT products must be previewable by authorized administrators.

They must **not** become accessible through normal public product APIs simply because a preview exists.

Preview should therefore use an authenticated admin endpoint or admin product-details response.

## 13.4 Preview Actions

From Product Preview:

- Edit Product
- Return to Product List

Depending on status:

DRAFT:

- Activate Product

ACTIVE:

- Deactivate Product

INACTIVE:

- Activate Product

---

# 14. Product Validation

Validation should exist at both frontend and backend levels.

Backend validation is authoritative.

Initial rules include:

| Field | Draft | Active |
|---|---|---|
| Product Name | Required | Required |
| Slug | Optional/autogenerated | Required |
| SKU | Optional or required | Required |
| Category | Optional | Required |
| Regular Price | Optional | Required |
| Sale Price | Optional | Optional |
| Primary Image | Optional | Required if configured |
| Description | Optional | Required if business rule demands |
| Stock Quantity | Optional | Required when inventory tracking enabled |

Unique validation should apply to:

- Slug
- SKU

---

# 15. Product Visibility Rules

Customer-facing APIs must only return products that satisfy storefront visibility rules.

At minimum:

`status = ACTIVE`

DRAFT products must never appear in normal customer product listing or product detail APIs.

INACTIVE products must also not appear.

Later, storefront visibility may also consider:

- Publish start/end date
- Stock availability
- Channel
- Region
- Customer segment

These are outside Phase 1.

---

# 16. Admin API Requirements

The frontend-facing orchestration API should follow:

`/app-api/admin/ecommerce/v1/...`

The ecommerce microservice should expose the corresponding route under:

`/api/ecommerce/v1/...`

Admin and storefront resources share the same microservice API surface; orchestration separates admin BFF routes under `/admin/ecommerce/v1`.

Example:

Admin frontend calls:

`GET /app-api/admin/ecommerce/v1/products`

Orchestration communicates with:

`GET /api/ecommerce/v1/admin/products`

Storefront frontend calls:

`GET /app-api/ecommerce/v1/products`

Orchestration communicates with:

`GET /api/ecommerce/v1/products`

Initial required product operations are:

| Operation | Method | Path |
|---|---|---|
| List products | GET | `/v1/admin/products` |
| Create product | POST | `/v1/admin/products` |
| Get admin product details | GET | `/v1/admin/products/{productId}` |
| Update product | PUT | `/v1/admin/products/{productId}` |
| Activate product | PATCH | `/v1/admin/products/{productId}/activate` |
| Deactivate product | PATCH | `/v1/admin/products/{productId}/deactivate` |

Whether status changes use dedicated endpoints or one general status endpoint can be finalized during the API-contract design.

---

# 17. Admin Authorization

All `/admin/products` operations require authentication.

Authorization should use the existing auth/authorization infrastructure.

At a minimum, product administration should require an ecommerce administration permission or role.

The ecommerce service should not maintain passwords, users, sessions, or authentication credentials.

Relevant authenticated user identifiers can be propagated for auditing.

---

# 18. Audit Information

Products should support metadata such as:

- Created date/time
- Created by
- Updated date/time
- Updated by

The user identifiers should reference users managed by the existing user service.

---

# 19. Product List Acceptance Criteria

The Product List implementation is complete when:

- Administrator can open the Products page.
- Products are loaded from the backend.
- Pagination works.
- Search by product name works.
- Search by SKU works.
- Status filtering works.
- Category filtering works.
- Product status is clearly visible.
- Administrator can navigate to Add Product.
- Administrator can navigate to Edit Product.
- Administrator can navigate to Product Preview.
- Administrator can activate or deactivate eligible products.

---

# 20. Add Product Acceptance Criteria

The Add Product implementation is complete when:

- Administrator can enter basic product information.
- Administrator can assign a category.
- Administrator can enter pricing.
- Administrator can attach product images.
- Administrator can configure basic inventory.
- Administrator can save incomplete data as DRAFT.
- Duplicate SKU is rejected.
- Duplicate slug is rejected.
- Invalid pricing is rejected.
- Administrator can activate a valid product.
- Publishing validation prevents incomplete products from becoming ACTIVE.
- Successfully saved products appear in Product List.

---

# 21. Edit Product Acceptance Criteria

The Edit Product implementation is complete when:

- Existing product information loads correctly.
- Administrator can modify supported product fields.
- Changes persist successfully.
- Unique-field validation still applies.
- ACTIVE products cannot be saved in an invalid publishable state.
- Updated audit information is recorded.
- Status can be changed where permitted.
- Saved changes appear in Product List and Product Preview.

---

# 22. Product Preview Acceptance Criteria

The Product Preview implementation is complete when:

- Administrator can preview DRAFT products.
- Administrator can preview ACTIVE products.
- Administrator can preview INACTIVE products.
- Preview displays customer-relevant product information.
- Preview does not accidentally publish DRAFT products.
- Administrator can navigate directly to Edit Product.
- Administrator can return to Product List.

---

# 23. Recommended Implementation Order

The admin implementation should be delivered incrementally.

### Phase 1A — Product List

Implement:

- Product list UI
- Pagination
- Search
- Status filter
- Empty state

This proves the admin frontend → orchestration → ecommerce microservice → PostgreSQL flow.

### Phase 1B — Add Product

Implement:

- Basic information
- Category selection
- Pricing
- Draft creation

Initially, images and inventory can even be deferred if necessary.

### Phase 1C — Edit Product

Reuse the Add Product form and load existing data.

Implement update validations and audit fields.

### Phase 1D — Product Images

Add:

- Primary image
- Gallery images
- Ordering

### Phase 1E — Product Activation

Add publishing validation and:

- Activate
- Deactivate

### Phase 1F — Product Preview

Use the admin product-detail API to render the product preview.

---

# 24. Out of Scope for This Step

The following should intentionally remain outside the current implementation:

- Product variants
- Multiple warehouses
- Inventory transactions
- Orders
- Payments
- Shipping
- Taxes
- Coupons
- Promotions
- Reviews
- Ratings
- Recommendations
- Bundles
- Multi-currency pricing
- Scheduled publishing
- Marketplace sellers
- Customer-specific pricing
- Advanced SEO
- Product imports/exports

These can be introduced after the basic product lifecycle works end-to-end.

---

# 25. Phase 1 End-to-End Target

The first product-management milestone should prove this exact flow:

**Admin logs in → opens Products → creates product → saves draft → edits product → uploads/configures required product information → activates product → previews product → product becomes available through customer-facing product retrieval APIs.**

Once this flow works locally with PostgreSQL, the product-management foundation is ready for the next implementation stage.