# NOVA PRODUCTS — Phase 0 Payload-First Security TDD Specification

## 1. Data Invariants

1. **Product Integrity & Role Gate**: Only a verified administrator (`isAdmin()`) can create, update, or delete documents in `/products/{productId}` and `/categories/{categoryId}`.
2. **Storefront Query Enforcer**: Unauthenticated or non-admin users can only `get` or `list` products and categories where `resource.data.published == true`. Unpublished drafts are strictly hidden at the database rule layer.
3. **Strict Schema & Anti-Update-Gap**: Every write to `/products/{productId}` or `/categories/{categoryId}` must pass `isValidProduct(incoming())` or `isValidCategory(incoming())`, enforcing exact key allowlists (`hasAll` + `hasOnly`), string length bounds, regex patterns on `slug` and `checkoutUrl`, bounded arrays (`galleryImages.size() <= 6`, `features.size() <= 10`), and server timestamps (`request.time`).
4. **Immortal Fields**: `authorId` and `createdAt` cannot be mutated during any `update` operation (`incoming().authorId == existing().authorId && incoming().createdAt == existing().createdAt`).
5. **PII Isolation on Inquiries**: `/inquiries/{inquiryId}` contains customer `email` and `name`. Public visitors may `create` a valid inquiry with `createdAt == request.time`, but `get`, `list`, `update`, and `delete` are strictly locked to `isAdmin()`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Payload 1 (Identity Spoofing on Product Creation)**: Admin creates a product with `authorId: "spoofed-uid-999"` not matching `request.auth.uid`. -> `PERMISSION_DENIED`
2. **Payload 2 (Unverified Email Admin Spoof)**: User with `email: "sudipnewbuz2511@gmail.com"` but `email_verified: false` attempts to create a product. -> `PERMISSION_DENIED`
3. **Payload 3 (Shadow Field Injection)**: Admin sends a valid product payload plus an undeclared ghost field `isVerified: true`. -> `PERMISSION_DENIED`
4. **Payload 4 (Slug Path/Pattern Poisoning)**: Admin sets `slug: "INVALID SLUG / ../admin"` violating `^[a-z0-9\\-]+$`. -> `PERMISSION_DENIED`
5. **Payload 5 (Javascript URI Checkout Injection)**: Admin sets `checkoutUrl: "javascript:alert(1)"` violating `^https?://.+`. -> `PERMISSION_DENIED`
6. **Payload 6 (Unbounded Array Exhaustion)**: Admin sends `features` array with 15 items (exceeding max 10) or non-string first element. -> `PERMISSION_DENIED`
7. **Payload 7 (Immortal Field Mutation)**: Admin updates a product and attempts to change `createdAt` or `authorId`. -> `PERMISSION_DENIED`
8. **Payload 8 (Client Timestamp Forgery)**: Customer creates an inquiry with a forged past/future timestamp instead of `request.time`. -> `PERMISSION_DENIED`
9. **Payload 9 (PII Blanket Read on Inquiries)**: Authenticated non-admin user attempts `get` or `list` on `/inquiries/{inquiryId}`. -> `PERMISSION_DENIED`
10. **Payload 10 (Unpublished Draft Scraping)**: Unauthenticated visitor attempts `get` on `/products/{productId}` where `published == false`. -> `PERMISSION_DENIED`
11. **Payload 11 (Self-Assigned Admin Privilege Escalation)**: Authenticated non-admin user attempts to write their own UID to `/admins/{uid}`. -> `PERMISSION_DENIED`
12. **Payload 12 (Value Poisoning on Partial Update)**: Admin updates `price` with a string `"free"` or negative value `-50`. -> `PERMISSION_DENIED`
