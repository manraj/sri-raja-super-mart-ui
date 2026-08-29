# Example plan output (Admin – Product Management)

Use this shape when planning. **Do not implement until the user confirms a slice.**

## Scope summary
Admin users manage products (list, add, edit, deactivate). Storefront read path unchanged in early slices.

## Slices

### Slice 1: Admin shell + route guard
- **Goal**: Reach `/admin/products` with layout shell
- **User-visible result**: Admin nav + empty products page; non-admin redirected
- **API / data**: mock auth role check
- **How to test**: `npm run dev` → login as admin → open `/admin/products`
- **Done when**: route loads, guard blocks guest

### Slice 2: Product list (read-only)
- **Goal**: Table of products from API or mock
- **User-visible result**: Name, category, price, status columns
- **How to test**: page shows seeded products; empty state when none

### Slice 3: Add product form
…

### Slice 4: Edit product
…

### Slice 5: Delete / deactivate
…

## Open questions
- Real API ready or mock until `arivoli-ecommerce-service` endpoint exists?
