# Technical Requirements Document (TRD)
## Digital Product Selling Platform

**Version:** 1.0
**Date:** July 2, 2026
**Status:** Draft
**Companion to:** PRD-Digital-Product-Selling-Platform.md

---

## 1. Architecture Overview

A three-tier web architecture: client (SPA/web app), backend API (business logic, auth, payments, delivery), and data/storage layer (database + object storage for digital files).

```
[ Browser / Web Client ]
        |
        v
[ API Gateway / Backend (REST or GraphQL) ]
   |         |            |            |
   v         v            v            v
[Auth]  [Product Svc] [Order/Payment] [Delivery Svc]
   |         |            |            |
   v         v            v            v
[ PostgreSQL DB ]   [ Object Storage (S3-compatible) ]
                     |
                     v
             [ Payment Gateway (Stripe/Razorpay) ]
                     |
                     v
             [ Email Service (SES/SendGrid) ]
```

## 2. Recommended Tech Stack

| Layer | Recommendation | Notes |
|---|---|---|
| Frontend | React (Next.js) or Vue (Nuxt) | SSR helps SEO for storefront/product pages |
| Styling | Tailwind CSS | Fast, consistent design system |
| Backend | Node.js (NestJS/Express) or Django/Python | REST API; NestJS gives structure for larger teams |
| Database | PostgreSQL | Relational integrity for orders, products, users |
| Object Storage | AWS S3 / Cloudflare R2 / Backblaze B2 | Store digital product files, generate signed URLs |
| Cache | Redis | Session storage, rate limiting, cart cache |
| Payments | Stripe (global) or Razorpay (India) | PCI-compliant, supports webhooks for order confirmation |
| Auth | JWT + refresh tokens, or Auth provider (Clerk/Auth0) | Email/password + OAuth (Google) |
| Email | SendGrid / AWS SES | Transactional emails: order confirmation, download links |
| Search | PostgreSQL full-text search (MVP) → Elasticsearch/Meilisearch (scale) | Product search/filter |
| Hosting | Vercel/Netlify (frontend), AWS/Render/Railway (backend) | Managed infra to start |
| CDN | Cloudflare | Static assets, DDoS protection |

## 3. Core System Components

### 3.1 Authentication Service
- Email/password registration with email verification (token-based)
- OAuth login (Google) — optional MVP+
- JWT access tokens (short-lived) + refresh tokens (HTTP-only cookies)
- Role-based access control (RBAC): `customer`, `creator`, `admin`
- Password reset via signed, expiring email links

### 3.2 Product Management Service
- CRUD APIs for products (title, description, price, category, tags, cover image, files)
- File upload handled via pre-signed URLs directly to object storage (avoids proxying large files through backend)
- Product status: `draft`, `pending_review` (if moderation enabled), `published`, `archived`
- Support multiple file attachments per product (e.g., main asset + bonus files)
- Versioning support (creator can update files; existing buyers get access to latest version, optional)

### 3.3 Storefront & Discovery Service
- Public product listing pages with pagination
- Category/tag filtering, price range filtering, sort (newest, best-selling, price)
- Search (full-text on title/description/tags)
- Creator public profile page (bio, avatar, list of products, ratings)

### 3.4 Cart & Checkout Service
- Session-based cart (guest) → merges into user cart on login
- Coupon/discount code validation
- Checkout session creation with payment gateway (e.g., Stripe Checkout Session or PaymentIntent)
- Tax calculation (configurable, region-dependent) — can integrate a tax service later

### 3.5 Order & Payment Service
- Create `order` record on checkout initiation (status: `pending`)
- Listen to payment gateway **webhooks** to confirm payment (status: `paid`, `failed`, `refunded`)
- Idempotent webhook handling (avoid duplicate order fulfillment)
- Split payment logic: platform fee vs. creator payout amount, recorded per transaction

### 3.6 Delivery Service
- On `order.paid` event: generate secure, time-limited signed download URL(s) for purchased files
- Deliver via: (a) in-app "My Purchases" page, (b) email with download link
- Download links expire after N hours/days or after M downloads (configurable) to reduce piracy/link sharing
- Optional: watermark PDFs/images with buyer's email for traceability

### 3.7 Creator Dashboard & Payout Service
- Sales summary (revenue, orders, top products)
- Payout requests (manual approval or automated via Stripe Connect / Razorpay Route)
- Transaction history and downloadable statements

### 3.8 Admin Panel
- User management (suspend/ban, role changes)
- Product moderation queue (approve/reject/flag)
- Dispute & refund handling
- Platform configuration: commission rate, categories, featured products
- Platform-wide analytics (GMV, active creators, active customers)

### 3.9 Notification Service
- Transactional emails: signup verification, order confirmation + download link, payout confirmation, product approval/rejection
- Event-driven (queue-based, e.g., using a message broker or simple job queue) to decouple from main request/response cycle

## 4. High-Level Database Schema

**users**
`id, name, email, password_hash, role (customer/creator/admin), email_verified, created_at`

**creator_profiles**
`id, user_id (FK), store_name, bio, avatar_url, payout_details, created_at`

**products**
`id, creator_id (FK), title, description, category_id (FK), price, currency, cover_image_url, status, created_at, updated_at`

**product_files**
`id, product_id (FK), file_url, file_type, file_size, version`

**categories**
`id, name, slug`

**orders**
`id, buyer_id (FK), status, total_amount, currency, payment_gateway_ref, created_at`

**order_items**
`id, order_id (FK), product_id (FK), price_at_purchase, platform_fee, creator_earning`

**downloads**
`id, order_item_id (FK), signed_url, expires_at, download_count, max_downloads`

**coupons**
`id, creator_id (FK, nullable for platform-wide), code, discount_type, discount_value, expires_at, usage_limit`

**reviews**
`id, product_id (FK), buyer_id (FK), rating, comment, created_at`

**payouts**
`id, creator_id (FK), amount, status, requested_at, processed_at`

## 5. Key API Endpoints (Representative)

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/verify-email

GET    /api/products                 # list/search/filter
GET    /api/products/:id
POST   /api/products                 # creator only
PUT    /api/products/:id
DELETE /api/products/:id
POST   /api/products/:id/upload-url  # get pre-signed S3 URL

POST   /api/cart
GET    /api/cart
POST   /api/checkout/session
POST   /api/webhooks/payment          # gateway webhook receiver

GET    /api/orders                    # buyer's order history
GET    /api/orders/:id/download/:fileId

GET    /api/creator/dashboard
POST   /api/creator/payout-request

GET    /api/admin/products/pending
POST   /api/admin/products/:id/approve
GET    /api/admin/analytics
```

## 6. Security Requirements
- All traffic over HTTPS (TLS 1.2+)
- Passwords hashed with bcrypt/argon2
- Payment data never touches our servers directly — handled via gateway-hosted checkout or tokenized elements (PCI SAQ-A compliance)
- Pre-signed, time-limited URLs for both uploads and downloads (no public bucket access)
- Rate limiting on auth and checkout endpoints (via Redis)
- Input validation and sanitization on all endpoints (prevent injection/XSS)
- Webhook signature verification for payment gateway callbacks
- Role-based authorization checks on every protected endpoint
- Regular dependency and vulnerability scanning

## 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Product pages load < 2s (p95); checkout API response < 1s |
| Scalability | Stateless backend services behind load balancer; horizontal scaling |
| Availability | 99.9% uptime target; graceful degradation if payment gateway is slow |
| Reliability | Webhook retries with idempotency keys to avoid duplicate fulfillment |
| Data Backup | Daily automated DB backups, versioned object storage |
| Observability | Centralized logging, error tracking (e.g., Sentry), uptime monitoring |
| Compliance | GDPR-aligned data handling, clear data retention/deletion policy |

## 8. Deployment & Infrastructure
- CI/CD pipeline (GitHub Actions) for automated testing and deployment
- Separate environments: `dev`, `staging`, `production`
- Infrastructure as code (e.g., Terraform) recommended once scaling beyond MVP
- Database migrations managed via a migration tool (e.g., Prisma Migrate, Alembic)
- Environment secrets managed via a secrets manager (not committed to source control)

## 9. Third-Party Integrations Summary

| Service | Purpose |
|---|---|
| Stripe / Razorpay | Payment processing, payouts to creators |
| AWS S3 / Cloudflare R2 | Digital file storage |
| SendGrid / AWS SES | Transactional email |
| Sentry | Error monitoring |
| Cloudflare | CDN, DDoS protection |
| Google OAuth | Social login (optional) |

## 10. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Piracy / link sharing of purchased files | Signed, expiring URLs; download limits; optional watermarking |
| Payment webhook failure causing missed delivery | Idempotent processing + reconciliation job that checks gateway status periodically |
| Large file upload failures | Direct-to-storage pre-signed uploads with resumable upload support |
| Fraudulent purchases/chargebacks | Gateway fraud detection, manual review flag on high-value orders |
