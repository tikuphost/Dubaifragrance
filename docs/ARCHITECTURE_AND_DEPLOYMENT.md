# DubaiFragrance.my — Architecture, Database ER Diagram & Hostinger Deployment Guide

## 1. Runtime & Environment Transparency Note
- **Production Stack Implemented**: Complete zero-Composer PHP 8.2+ Custom MVC + MySQL 8+ application in `/app`, `/config`, `/database`, `/routes`, `/install`, `/public`, and `/.htaccess`.
- **AI Studio Preview**: Because the AI Studio preview sandbox runs Node.js/Vite without a live PHP-FPM or MySQL daemon, live PHP execution and live Billplz sandbox HTTP callbacks must be verified after uploading this repository to Hostinger Business Shared Hosting (or a local PHP 8.2 + MySQL 8 environment). An interactive frontend preview is mounted in `/src` so you can review the exact luxury storefront, checkout calculations, admin dashboard, and architecture directly inside AI Studio.

## 2. Folder Structure
```text
/
├── .htaccess                      # Protects private dirs & routes to /public
├── .env.example                   # Env template (place live .env outside public_html)
├── app/
│   ├── Core/                      # Autoloader, Env, Database, Router, Request, Response, Session, Csrf, Validator, Logger
│   ├── Middleware/                # CsrfMiddleware, AuthMiddleware, AdminMiddleware (RBAC), SecurityHeadersMiddleware
│   ├── Models/                    # Product, Order, User domain helpers
│   ├── Repositories/              # ProductRepository, OrderRepository (SELECT ... FOR UPDATE locking)
│   ├── Services/                  # BillplzService, CartService, UploadService, CatalogueImportService, AuditService
│   ├── Controllers/               # Home, Shop, Cart, Checkout, Account, Seo, Admin/AdminDashboard
│   └── Views/                     # Bootstrap 5 luxury storefront & /admin views
├── config/                        # app.php, database.php, billplz.php
├── database/
│   ├── migrations/                # 001_initial_schema.sql (30+ normalized InnoDB tables)
│   └── seeds/                     # 001_initial_seed.sql (idempotent MYR & Malaysia seed)
├── install/index.php              # Non-destructive web installer wizard (locks via /storage/installed.lock)
├── public/                        # Web root: index.php, .htaccess, robots.txt, assets/, uploads/
├── routes/web.php                 # Storefront, Billplz callback/redirect, SEO, RBAC admin routes
└── storage/logs/                  # Rotating daily app & Billplz logs (redacted)
```

## 3. Normalized MySQL 8+ ER Diagram (30 Core Tables)
```text
[roles] 1--* [admins] 1--* [audit_logs]
[roles] *--* [permissions] (via role_permissions)

[brands] 1--* [products] *--* [categories] (via product_categories)
[products] 1--* [product_variants]
[products] 1--* [product_images]
[products] 1--* [reviews]
[products] 1--* [inventory_movements]

[users] 1--* [addresses]
[users] 1--1 [wishlists] 1--* [wishlist_items] *--1 [products]
[users] 0..1--* [carts] 1--* [cart_items] *--1 [products]

[shipping_zones] 1--* [shipping_methods]
[coupons] 1--* [coupon_redemptions]

[orders] 1--* [order_items]
[orders] 1--* [payments] 1--* [payment_callbacks]
[banners], [newsletter_subscribers], [settings]
```

## 4. Billplz Official v3 Integration & Security Verification
1. Server creates bill via `POST /api/v3/bills` with HTTP Basic Auth (`BILLPLZ_API_KEY:`) and amount in MYR sen (`round(grand_total * 100)`).
2. Customer is redirected to Billplz hosted checkout (`billplz_url`). No card numbers ever touch DubaiFragrance.my.
3. Server webhook `POST /payments/billplz/callback`:
   - Computes HMAC-SHA256 using `BILLPLZ_X_SIGNATURE_KEY` across all non-signature fields sorted case-insensitively (`keyvalue` joined by `|`).
   - Enforces idempotency via unique `event_hash` in `payment_callbacks`.
   - Performs server-to-server `GET /api/v3/bills/{id}` to verify `paid === true` and `paid_amount === expected_amount_sen`.
   - Updates `payments` and `orders` atomically inside a MySQL transaction, or restores stock on failure/cancellation/expiry.
4. Customer return `GET /payments/billplz/redirect` verifies redirect X-Signature and never marks an order paid from query strings alone.

## 5. Hostinger Business Shared Hosting Deployment Steps
1. **PHP Version**: In Hostinger hPanel → Advanced → PHP Configuration, select **PHP 8.2 or 8.3** and ensure `pdo_mysql`, `curl`, `openssl`, `mbstring`, `fileinfo`, and `gd` are enabled.
2. **MySQL 8 Database**: In hPanel → Databases → Management, create a MySQL database and user; note the credentials.
3. **Upload Code**: Upload `/app`, `/config`, `/database`, `/install`, `/public`, `/routes`, `/storage`, and `/.htaccess` into `public_html/` (no Composer or Node.js required!).
4. **SSL Certificate**: Enable Hostinger Lifetime SSL for `dubaifragrance.my`, then uncomment the HTTPS redirect lines in `/.htaccess`.
5. **Run Safe Installer**: Visit `https://dubaifragrance.my/install/`, verify green checks, enter MySQL + Super Admin + Billplz Sandbox credentials, and submit.
6. **Post-Install Hardening**: Confirm `/storage/installed.lock` exists, delete `/install`, move `.env` to `../.env.dubaifragrance` (one level above `public_html`), and chmod `0600`.
7. **Backup & Restore**: Schedule daily hPanel database & file backups; restore via `mysql -u USER -p DB_NAME < backup.sql`.
8. **Optional Cron (hPanel Cron Jobs)**: Run a daily PHP script to expire unpaid `pending_payment` orders older than 24 hours and restore reserved inventory.
