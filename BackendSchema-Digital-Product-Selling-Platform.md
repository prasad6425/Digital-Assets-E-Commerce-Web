# Backend Schema
## Digital Product Selling Platform

**Version:** 1.0
**Date:** July 2, 2026
**Database:** PostgreSQL 13+
**Companion to:** PRD, TRD, AppFlow, UI/UX Brief

---

## 1. Overview

This document defines the complete PostgreSQL database schema for the Digital Product Selling Platform. Includes all tables, columns, relationships, constraints, and indexes needed to support the core functionality.

---

## 2. Entity Relationship Diagram (Conceptual)

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ email (UQ)      │
│ password_hash   │
│ role            │
│ email_verified  │
│ created_at      │
└────────┬────────┘
         │
    ┌────┴────┬──────────────┬─────────┐
    │          │              │         │
┌───┴──┐  ┌───┴───┐  ┌──────┴────┐  ┌─┴────┐
│creator_profiles
│  │orders  │reviews    │ (admin)
└──────┘  └─────────┘  └───────────┘
    │          │            │
    │      ┌───┴─────┐      │
    │      │          │      │
┌───┴──────┴┐  ┌──────┴──┐
│ products  │  │ order_items
└───┬───────┘  └──────────┘
    │
┌───┴──────────────┬──────────────────┐
│                  │                  │
│ product_files   │ downloads     coupons
│                  │
└──────────────────┴──────────────────┘
    
    payouts ─── creator_profiles
    follows ─── users (follower ← following)
```

---

## 3. Core Tables & Columns

### 3.1 Users Table

**Purpose:** Central user registry. Stores authentication and identity data.

```sql
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) NOT NULL DEFAULT 'customer', -- 'customer', 'creator', 'admin'
    email_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- 'active', 'suspended', 'banned'
    profile_image_url TEXT,
    bio TEXT,
    phone_number VARCHAR(20),
    country_code VARCHAR(5),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP,
    deleted_at TIMESTAMP, -- soft delete
    CONSTRAINT check_role CHECK (role IN ('customer', 'creator', 'admin')),
    CONSTRAINT check_status CHECK (status IN ('active', 'suspended', 'banned'))
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

---

### 3.2 Creator Profiles Table

**Purpose:** Extended profile for users who sell products. One-to-one with users.

```sql
CREATE TABLE creator_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    store_name VARCHAR(255) NOT NULL,
    store_slug VARCHAR(255) NOT NULL UNIQUE, -- URL-friendly: john-doe-templates
    bio TEXT,
    avatar_url TEXT,
    banner_url TEXT, -- optional store cover image
    website_url VARCHAR(255),
    social_links JSONB, -- {twitter: "https://...", instagram: "https://..."} 
    is_verified BOOLEAN DEFAULT FALSE, -- verified creator badge
    verification_status VARCHAR(50) DEFAULT 'unverified', -- 'unverified', 'pending', 'verified', 'rejected'
    payout_method VARCHAR(50), -- 'bank_transfer', 'upi', 'paypal', 'stripe_connect'
    payout_details JSONB, -- encrypted sensitive payout info (bank account, UPI ID, etc.)
    default_currency VARCHAR(3) NOT NULL DEFAULT 'INR', -- ISO 4217
    commission_rate DECIMAL(5, 2) DEFAULT 30.00, -- platform takes 30%, creator gets 70%
    total_earnings DECIMAL(15, 2) DEFAULT 0.00,
    total_sales_count INT DEFAULT 0,
    average_rating DECIMAL(3, 2),
    followers_count INT DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_commission CHECK (commission_rate BETWEEN 0 AND 100)
);

CREATE INDEX idx_creator_profiles_user_id ON creator_profiles(user_id);
CREATE INDEX idx_creator_profiles_store_slug ON creator_profiles(store_slug);
CREATE INDEX idx_creator_profiles_verified ON creator_profiles(is_verified);
CREATE INDEX idx_creator_profiles_created_at ON creator_profiles(created_at DESC);
```

---

### 3.3 Categories Table

**Purpose:** Product categories. Static, managed by admin.

```sql
CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE, -- URL-friendly: video-templates
    description TEXT,
    icon_url TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_active ON categories(is_active);
CREATE INDEX idx_categories_display_order ON categories(display_order ASC);
```

---

### 3.4 Products Table

**Purpose:** Digital products listed for sale.

```sql
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    creator_id BIGINT NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL, -- URL-friendly: 4k-video-templates-bundle
    description TEXT NOT NULL,
    category_id BIGINT NOT NULL REFERENCES categories(id),
    price DECIMAL(10, 2) NOT NULL, -- in creator's default currency
    original_price DECIMAL(10, 2), -- for display of discount
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    cover_image_url TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- 'draft', 'pending_review', 'published', 'archived'
    is_featured BOOLEAN DEFAULT FALSE, -- admin-selected featured product
    is_active BOOLEAN DEFAULT TRUE,
    tags TEXT[], -- array of tags for search
    license_type VARCHAR(100) DEFAULT 'standard', -- 'standard', 'commercial', 'personal_use_only'
    version VARCHAR(50) DEFAULT '1.0',
    views_count INT DEFAULT 0,
    downloads_count INT DEFAULT 0,
    sales_count INT DEFAULT 0,
    revenue_total DECIMAL(15, 2) DEFAULT 0.00,
    average_rating DECIMAL(3, 2),
    review_count INT DEFAULT 0,
    enable_reviews BOOLEAN DEFAULT TRUE,
    enable_comments BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP,
    rejection_reason TEXT, -- if rejected by admin
    deleted_at TIMESTAMP, -- soft delete
    CONSTRAINT check_status CHECK (status IN ('draft', 'pending_review', 'published', 'archived')),
    CONSTRAINT check_price CHECK (price > 0)
);

CREATE INDEX idx_products_creator_id ON products(creator_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_is_featured ON products(is_featured);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_published_at ON products(published_at DESC NULLS LAST);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
CREATE INDEX idx_products_tags ON products USING GIN (tags);
```

---

### 3.5 Product Files Table

**Purpose:** File attachments for products. Multiple files per product.

```sql
CREATE TABLE product_files (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_key VARCHAR(500) NOT NULL, -- S3 key: /creators/{creator_id}/products/{product_id}/file_{timestamp}
    file_size_bytes BIGINT NOT NULL,
    file_mime_type VARCHAR(100),
    file_type VARCHAR(50), -- 'main', 'bonus', 'guide'
    is_main BOOLEAN DEFAULT FALSE,
    version_number INT DEFAULT 1,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_files_product_id ON product_files(product_id);
CREATE INDEX idx_product_files_is_main ON product_files(is_main);
```

---

### 3.6 Orders Table

**Purpose:** Purchase orders. Tracks customer purchases.

```sql
CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE, -- ORD-{timestamp}-{random}
    buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded', 'expired'
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    discount_code_id BIGINT REFERENCES coupons(id),
    payment_gateway VARCHAR(50), -- 'stripe', 'razorpay', 'paypal'
    payment_gateway_transaction_id VARCHAR(255), -- external ref for dispute/refund
    payment_method VARCHAR(50), -- 'card', 'upi', 'wallet', 'bnpl'
    billing_email VARCHAR(255),
    billing_name VARCHAR(255),
    ip_address VARCHAR(45), -- IPv4 or IPv6
    user_agent TEXT, -- for fraud detection
    notes TEXT,
    refund_reason TEXT,
    refund_amount DECIMAL(10, 2),
    refund_processed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP,
    expires_at TIMESTAMP, -- checkout session expires
    CONSTRAINT check_status CHECK (status IN ('pending', 'paid', 'failed', 'refunded', 'expired')),
    CONSTRAINT check_total CHECK (total_amount > 0)
);

CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_payment_gateway_transaction_id ON orders(payment_gateway_transaction_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
```

---

### 3.7 Order Items Table

**Purpose:** Line items in an order. Links orders to products.

```sql
CREATE TABLE order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    creator_id BIGINT NOT NULL REFERENCES creator_profiles(id), -- denormalized for reporting
    price_at_purchase DECIMAL(10, 2) NOT NULL, -- snapshot of product price at time of purchase
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    platform_fee DECIMAL(10, 2) NOT NULL, -- fee taken by platform
    creator_earning DECIMAL(10, 2) NOT NULL, -- amount going to creator
    quantity INT DEFAULT 1, -- always 1 for digital products, but field for future flexibility
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_quantity CHECK (quantity > 0),
    CONSTRAINT check_price CHECK (price_at_purchase >= 0)
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);
CREATE INDEX idx_order_items_creator_id ON order_items(creator_id);
```

---

### 3.8 Downloads Table

**Purpose:** Track downloads and generate secure, time-limited URLs.

```sql
CREATE TABLE downloads (
    id BIGSERIAL PRIMARY KEY,
    order_item_id BIGINT NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    product_file_id BIGINT NOT NULL REFERENCES product_files(id) ON DELETE CASCADE,
    signed_url VARCHAR(2000) NOT NULL, -- pre-signed S3 URL
    download_token VARCHAR(500) NOT NULL UNIQUE, -- alternative token for tracking
    expires_at TIMESTAMP NOT NULL, -- link expires after N hours (e.g., 72 hours)
    download_count INT DEFAULT 0,
    max_downloads INT DEFAULT 999, -- -1 = unlimited
    last_downloaded_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_expired BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_downloads_order_item_id ON downloads(order_item_id);
CREATE INDEX idx_downloads_product_file_id ON downloads(product_file_id);
CREATE INDEX idx_downloads_expires_at ON downloads(expires_at);
CREATE INDEX idx_downloads_download_token ON downloads(download_token);
```

---

### 3.9 Coupons Table

**Purpose:** Discount codes for products. Creator-specific or platform-wide.

```sql
CREATE TABLE coupons (
    id BIGSERIAL PRIMARY KEY,
    creator_id BIGINT REFERENCES creator_profiles(id) ON DELETE CASCADE, -- NULL = platform-wide coupon
    code VARCHAR(50) NOT NULL, -- 'SUMMER50' or similar
    description TEXT,
    discount_type VARCHAR(50) NOT NULL, -- 'percentage', 'fixed_amount'
    discount_value DECIMAL(10, 2) NOT NULL, -- 50 (for 50%) or 500 (for $500 off)
    max_discount_amount DECIMAL(10, 2), -- cap on discount (e.g., max 5000 INR off)
    usage_limit INT, -- NULL = unlimited
    usage_count INT DEFAULT 0,
    min_purchase_amount DECIMAL(10, 2), -- minimum order amount to use coupon
    is_active BOOLEAN DEFAULT TRUE,
    starts_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_discount_type CHECK (discount_type IN ('percentage', 'fixed_amount')),
    CONSTRAINT check_discount_value CHECK (discount_value > 0)
);

CREATE INDEX idx_coupons_creator_id ON coupons(creator_id);
CREATE INDEX idx_coupons_code ON coupons(code);
CREATE INDEX idx_coupons_is_active ON coupons(is_active);
CREATE INDEX idx_coupons_expires_at ON coupons(expires_at);
```

---

### 3.10 Reviews & Ratings Table

**Purpose:** Customer reviews and ratings for products.

```sql
CREATE TABLE reviews (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    buyer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    order_item_id BIGINT NOT NULL REFERENCES order_items(id) ON DELETE SET NULL,
    rating INT NOT NULL, -- 1-5 stars
    title VARCHAR(255),
    comment TEXT,
    is_verified_purchase BOOLEAN DEFAULT TRUE, -- always true if comes from order
    helpful_count INT DEFAULT 0,
    unhelpful_count INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'approved', -- 'pending', 'approved', 'rejected'
    rejected_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_buyer_id ON reviews(buyer_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
```

---

### 3.11 Payouts Table

**Purpose:** Track creator earnings and payout requests.

```sql
CREATE TABLE payouts (
    id BIGSERIAL PRIMARY KEY,
    creator_id BIGINT NOT NULL REFERENCES creator_profiles(id) ON DELETE RESTRICT,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'processing', 'completed', 'failed'
    payout_method VARCHAR(50), -- 'bank_transfer', 'upi', 'paypal', 'stripe'
    transaction_reference VARCHAR(255), -- reference from payment processor
    notes TEXT,
    requested_by BIGINT REFERENCES users(id), -- creator who requested
    approved_by BIGINT REFERENCES users(id), -- admin who approved (NULL if auto-approved)
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approved_at TIMESTAMP,
    processed_at TIMESTAMP,
    failed_reason TEXT,
    failed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_status CHECK (status IN ('pending', 'approved', 'processing', 'completed', 'failed')),
    CONSTRAINT check_amount CHECK (amount > 0)
);

CREATE INDEX idx_payouts_creator_id ON payouts(creator_id);
CREATE INDEX idx_payouts_status ON payouts(status);
CREATE INDEX idx_payouts_created_at ON payouts(created_at DESC);
```

---

### 3.12 Carts Table (Session-Based)

**Purpose:** Temporary cart storage for guests and logged-in users.

```sql
CREATE TABLE carts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE, -- NULL for guest carts
    session_id VARCHAR(255), -- for guest tracking
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'abandoned', 'converted'
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP, -- guest carts expire after 30 days
    CONSTRAINT check_user_or_session CHECK (user_id IS NOT NULL OR session_id IS NOT NULL)
);

CREATE INDEX idx_carts_user_id ON carts(user_id);
CREATE INDEX idx_carts_session_id ON carts(session_id);
CREATE INDEX idx_carts_status ON carts(status);
```

---

### 3.13 Cart Items Table

**Purpose:** Products in a cart.

```sql
CREATE TABLE cart_items (
    id BIGSERIAL PRIMARY KEY,
    cart_id BIGINT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INT DEFAULT 1,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(cart_id, product_id) -- prevent duplicate entries
);

CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
CREATE INDEX idx_cart_items_product_id ON cart_items(product_id);
```

---

### 3.14 Wishlist Table

**Purpose:** Customers can save products for later.

```sql
CREATE TABLE wishlists (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id)
);

CREATE INDEX idx_wishlists_user_id ON wishlists(user_id);
CREATE INDEX idx_wishlists_product_id ON wishlists(product_id);
```

---

### 3.15 Follows Table

**Purpose:** Users can follow creators.

```sql
CREATE TABLE follows (
    id BIGSERIAL PRIMARY KEY,
    follower_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    creator_id BIGINT NOT NULL REFERENCES creator_profiles(id) ON DELETE CASCADE,
    followed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, creator_id),
    CONSTRAINT check_not_self_follow CHECK (follower_id != (
        SELECT user_id FROM creator_profiles WHERE id = creator_id
    ))
);

CREATE INDEX idx_follows_follower_id ON follows(follower_id);
CREATE INDEX idx_follows_creator_id ON follows(creator_id);
```

---

### 3.16 Disputes Table (Optional, for Chargebacks/Complaints)

**Purpose:** Track and manage customer disputes or chargeback requests.

```sql
CREATE TABLE disputes (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    initiator_id BIGINT NOT NULL REFERENCES users(id), -- buyer or creator
    reason VARCHAR(50) NOT NULL, -- 'chargeback', 'quality', 'delivery_failure', 'not_as_described'
    description TEXT,
    status VARCHAR(50) DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'appealed'
    resolution TEXT,
    resolved_at TIMESTAMP,
    resolved_by BIGINT REFERENCES users(id), -- admin who resolved
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_disputes_order_id ON disputes(order_id);
CREATE INDEX idx_disputes_initiator_id ON disputes(initiator_id);
CREATE INDEX idx_disputes_status ON disputes(status);
```

---

### 3.17 Email Verification Tokens Table

**Purpose:** Temporary tokens for email verification and password reset.

```sql
CREATE TABLE email_verification_tokens (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL UNIQUE, -- hashed or random
    token_type VARCHAR(50) NOT NULL, -- 'email_verification', 'password_reset'
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_tokens_user_id ON email_verification_tokens(user_id);
CREATE INDEX idx_email_tokens_token ON email_verification_tokens(token);
CREATE INDEX idx_email_tokens_type ON email_verification_tokens(token_type);
```

---

### 3.18 Audit Log Table

**Purpose:** Track sensitive actions for compliance and debugging.

```sql
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- 'product_published', 'payout_requested', 'order_refunded', etc.
    entity_type VARCHAR(50), -- 'product', 'order', 'user', 'payout'
    entity_id BIGINT,
    details JSONB, -- context-specific data
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
```

---

## 4. View Definitions (Optional, for Convenience)

### Most Downloaded Products (Last 30 Days)
```sql
CREATE VIEW popular_products_last_30_days AS
SELECT 
    p.id,
    p.title,
    p.slug,
    COUNT(o.id) as sales_count,
    SUM(oi.creator_earning) as revenue_generated
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.id
LEFT JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'paid' AND o.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.id
ORDER BY sales_count DESC;
```

### Creator Revenue Summary
```sql
CREATE VIEW creator_revenue_summary AS
SELECT 
    cp.id,
    cp.store_name,
    COUNT(DISTINCT o.id) as total_orders,
    COUNT(DISTINCT oi.product_id) as products_sold,
    SUM(oi.creator_earning) as total_earnings,
    AVG(r.rating) as avg_rating
FROM creator_profiles cp
LEFT JOIN order_items oi ON oi.creator_id = cp.id
LEFT JOIN orders o ON o.id = oi.order_id
LEFT JOIN reviews r ON r.product_id = oi.product_id
WHERE o.status = 'paid'
GROUP BY cp.id;
```

---

## 5. Constraints & Relationships Summary

| Foreign Key | Parent | Child | Cascade |
|---|---|---|---|
| `creator_profiles.user_id` | `users` | `creator_profiles` | CASCADE |
| `products.creator_id` | `creator_profiles` | `products` | CASCADE |
| `products.category_id` | `categories` | `products` | RESTRICT |
| `product_files.product_id` | `products` | `product_files` | CASCADE |
| `order_items.order_id` | `orders` | `order_items` | CASCADE |
| `order_items.product_id` | `products` | `order_items` | RESTRICT |
| `downloads.order_item_id` | `order_items` | `downloads` | CASCADE |
| `downloads.product_file_id` | `product_files` | `downloads` | CASCADE |
| `reviews.product_id` | `products` | `reviews` | CASCADE |
| `reviews.buyer_id` | `users` | `reviews` | SET NULL |
| `payouts.creator_id` | `creator_profiles` | `payouts` | RESTRICT |
| `coupons.creator_id` | `creator_profiles` | `coupons` | CASCADE |
| `wishlists.user_id` | `users` | `wishlists` | CASCADE |
| `wishlists.product_id` | `products` | `wishlists` | CASCADE |
| `follows.follower_id` | `users` | `follows` | CASCADE |
| `follows.creator_id` | `creator_profiles` | `follows` | CASCADE |

---

## 6. Data Types & Justifications

| Data Type | Usage | Rationale |
|---|---|---|
| `BIGSERIAL` | All primary keys | Auto-incrementing, supports large row counts |
| `VARCHAR(n)` | Strings with max length | More efficient than TEXT |
| `TEXT` | Long-form content | No length limit; descriptions, comments, bios |
| `DECIMAL(10, 2)` | Monetary amounts | Exact decimal precision, no rounding errors |
| `BOOLEAN` | Flags | Efficient storage, clear semantics |
| `TIMESTAMP` | Dates & times | Timezone-aware, no timezone conversion needed in app |
| `JSONB` | Semi-structured data | Queryable JSON; payout details, social links |
| `TEXT[]` | Array of tags | Native array support for efficient filtering |

---

## 7. Indexing Strategy

**B-Tree Indices:** Default for all foreign keys, status columns, and frequently filtered fields.

**GIN Indices:** On array and JSONB columns (tags, social_links) for efficient searching.

**Partial Indices:** For soft-deletes and active status filtering.

```sql
-- Example: Partial index for active, published products only
CREATE INDEX idx_active_published_products ON products(created_at DESC) 
WHERE status = 'published' AND deleted_at IS NULL AND is_active = TRUE;
```

---

## 8. Performance Considerations

### Query Optimization
- Most queries on `orders`, `products`, `users` should use indexed columns.
- Avoid full table scans by leveraging category/status/created_at indices.
- Denormalize `creator_id` in `order_items` to avoid multi-level joins.

### Pagination
- Use keyset pagination (cursor-based) for large result sets.
- Avoid `OFFSET` for large offsets; use `WHERE id > last_id` instead.

### Archive & Soft Delete
- Products marked as `archived` or `deleted_at IS NOT NULL` should be excluded by default.
- Create partial indices to avoid scanning deleted rows.

### Temporal Data
- Order creation timestamps are immutable; use `created_at` for auditing.
- Use `updated_at` only for detecting changes, not for business logic.

---

## 9. Security Considerations

1. **Password Hashing:** `password_hash` should store bcrypt/argon2 output. Never store plaintext.
2. **Sensitive Data (Encrypted at Rest):** 
   - `creator_profiles.payout_details` should be encrypted with a KMS key
   - `users.phone_number` optionally encrypted for privacy
3. **Audit Trail:** All mutations to sensitive tables (payouts, disputes) logged in `audit_logs`.
4. **SQL Injection Prevention:** Use parameterized queries in app code (ORM, prepared statements).

---

## 10. Migration Strategy

Use a migration tool (Prisma, Alembic, Flyway) to version schema changes:

```sql
-- Migration: 001_initial_schema.sql
-- Migration: 002_add_dispute_table.sql
-- Migration: 003_add_products_indexes.sql
```

**Backwards Compatibility:**
- Add new columns with `DEFAULT` values
- Create new tables before deprecating old columns
- Use feature flags in app code during transition

---

## 11. Backup & Disaster Recovery

- **Automated Backups:** Daily snapshots, 30-day retention
- **Point-in-Time Recovery:** WAL-based recovery for up to 7 days
- **Read Replicas:** For analytics queries; don't strain production DB
- **Test Restores:** Monthly practice restores to verify backup integrity

---

## 12. Monitoring & Alerting

- **Slow Queries:** Monitor queries taking > 1s; optimize with indices
- **Connection Pool:** Alert if connections exceed 70% of max
- **Table Bloat:** Monitor for unused rows from soft deletes; run periodic vacuum
- **Replication Lag:** If using replicas, alert if lag exceeds 10s

