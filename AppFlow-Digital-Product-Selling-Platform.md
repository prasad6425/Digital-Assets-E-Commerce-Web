# App Flow Document
## Digital Product Selling Platform

**Version:** 1.0
**Date:** July 2, 2026
**Companion to:** PRD & TRD documents

---

## 1. Overview

This document maps out the primary user journeys through the platform for the three key roles: **Customer**, **Creator**, and **Admin**. Each flow lists the screens involved and the actions/decisions at each step.

---

## 2. Global Entry Flow

```mermaid
flowchart TD
    A[Landing Page] --> B{Logged in?}
    B -- No --> C[Browse as Guest]
    B -- Yes --> D{Role?}
    D -- Customer --> E[Customer Home / Storefront]
    D -- Creator --> F[Creator Dashboard]
    D -- Admin --> G[Admin Panel]
    C --> H[Sign Up / Log In]
    H --> D
```

**Screens:** Landing Page → Sign Up / Log In → Role-based Home

---

## 3. Customer Journey: Discover → Purchase → Download

```mermaid
flowchart TD
    A[Storefront / Home] --> B[Browse Categories or Search]
    B --> C[Product Listing Page]
    C --> D[Product Detail Page]
    D --> E{Add to Cart or Buy Now}
    E --> F[Cart Page]
    F --> G[Apply Coupon optional]
    G --> H[Checkout Page]
    H --> I[Payment Gateway]
    I --> J{Payment Success?}
    J -- No --> H
    J -- Yes --> K[Order Confirmation Page]
    K --> L[Email with Download Link]
    K --> M[My Purchases Page]
    M --> N[Download File]
    N --> O[Leave Review optional]
```

### Screen-by-Screen Detail

1. **Storefront / Home** – Featured products, categories, search bar
2. **Product Listing Page** – Filter by category, price, rating; sort options
3. **Product Detail Page** – Title, description, preview images, price, "Add to Cart"/"Buy Now", creator info, reviews
4. **Cart Page** – Line items, quantity (usually 1 per digital product), coupon field, subtotal
5. **Checkout Page** – Billing details, payment method selection, order summary
6. **Payment Gateway** – Hosted checkout (Stripe/Razorpay) for secure card/wallet entry
7. **Order Confirmation Page** – "Thank you" screen with immediate download button(s)
8. **My Purchases Page** – List of all past orders, re-download access anytime
9. **Review Prompt** – Optional rating/comment after download

---

## 4. Creator Journey: Onboarding → Upload → Sell → Get Paid

```mermaid
flowchart TD
    A[Sign Up as Creator] --> B[Email Verification]
    B --> C[Creator Onboarding: Store Name, Bio, Avatar]
    C --> D[Creator Dashboard]
    D --> E[Add New Product]
    E --> F[Fill Product Details: Title, Description, Price, Category]
    F --> G[Upload Cover Image]
    G --> H[Upload Product Files]
    H --> I{Moderation Enabled?}
    I -- Yes --> J[Pending Admin Review]
    I -- No --> K[Product Published]
    J --> L{Approved?}
    L -- Yes --> K
    L -- No --> M[Rejected: Edit & Resubmit]
    K --> N[Product Live on Storefront]
    N --> O[Track Sales in Dashboard]
    O --> P[Request Payout]
    P --> Q[Admin/Automated Payout Processing]
    Q --> R[Funds Transferred to Creator]
```

### Screen-by-Screen Detail

1. **Sign Up as Creator** – Registration form, select "Sell on the platform"
2. **Creator Onboarding** – Store name, bio, avatar, payout details (bank/UPI/PayPal)
3. **Creator Dashboard** – Overview: total sales, revenue, recent orders, quick "Add Product" button
4. **Add/Edit Product Page** – Title, description, category, tags, price, cover image upload, file upload (drag & drop, progress bar)
5. **Product Status View** – Draft / Pending Review / Published / Archived indicator
6. **Sales Analytics Page** – Charts for revenue over time, top-selling products, conversion rate
7. **Payout Request Page** – Available balance, request payout, view payout history/status

---

## 5. Admin Journey: Moderate → Manage → Monitor

```mermaid
flowchart TD
    A[Admin Login] --> B[Admin Dashboard]
    B --> C[Pending Products Queue]
    C --> D{Review Product}
    D -- Approve --> E[Product Goes Live]
    D -- Reject --> F[Notify Creator with Reason]
    B --> G[User Management]
    G --> H[Suspend/Ban/Edit Roles]
    B --> I[Order & Dispute Management]
    I --> J[Process Refund or Resolve Dispute]
    B --> K[Platform Settings]
    K --> L[Commission Rate, Categories, Featured Products]
    B --> M[Platform Analytics]
```

### Screen-by-Screen Detail

1. **Admin Dashboard** – Key metrics: GMV, active creators, active customers, pending reviews
2. **Product Moderation Queue** – List of pending products with quick approve/reject + reason field
3. **User Management Page** – Search users, view role, suspend/ban, change role
4. **Order/Dispute Management** – List of flagged orders, refund action, dispute notes
5. **Platform Settings** – Commission %, category management, featured product curation
6. **Analytics Page** – Platform-wide revenue, growth trends, top creators/products

---

## 6. Payment & Delivery Flow (Cross-Cutting)

```mermaid
sequenceDiagram
    participant C as Customer
    participant FE as Frontend
    participant BE as Backend
    participant PG as Payment Gateway
    participant ST as Object Storage

    C->>FE: Click "Buy Now"
    FE->>BE: Create Order (status: pending)
    BE->>PG: Create Checkout Session
    PG-->>FE: Redirect to Hosted Checkout
    C->>PG: Enter Payment Details
    PG->>BE: Webhook: payment.succeeded
    BE->>BE: Verify webhook signature, mark order paid
    BE->>ST: Generate signed download URL
    BE->>C: Send email with download link
    FE->>BE: Poll/redirect to Order Confirmation
    BE-->>FE: Return order + download links
    C->>ST: Download file via signed URL
```

This flow ensures delivery is triggered only by a **verified webhook event** from the payment gateway (not just a frontend redirect), so customers reliably get access even if they close the browser mid-checkout.

---

## 7. Error & Edge Case Flows

| Scenario | Handling |
|---|---|
| Payment fails | Show error on checkout page, allow retry, order stays `pending` then auto-cancels after timeout |
| Download link expired | Customer can regenerate a fresh link from "My Purchases" |
| Creator uploads oversized file | Show inline validation error with size limit before upload starts |
| Product rejected by admin | Creator notified via email + dashboard banner with rejection reason, can edit and resubmit |
| Duplicate webhook received | Backend uses idempotency key on order ID to prevent double fulfillment/emails |
| Creator requests payout with insufficient balance | Payout button disabled with tooltip explaining minimum threshold |

---

## 8. Summary of Key Screens by Role

| Customer | Creator | Admin |
|---|---|---|
| Storefront/Home | Onboarding | Dashboard |
| Product Listing | Dashboard | Product Moderation |
| Product Detail | Add/Edit Product | User Management |
| Cart | Product Status View | Order/Dispute Management |
| Checkout | Sales Analytics | Platform Settings |
| Order Confirmation | Payout Requests | Platform Analytics |
| My Purchases | | |
