import React, { useState } from 'react';
import { Database, FolderTree, Shield, Server } from 'lucide-react';

const SCHEMA_GROUPS = [
  {
    name: 'RBAC, Auth & Security (7 Tables)',
    tables: [
      { name: 'roles', cols: 'id, name, slug (UQ), description' },
      { name: 'permissions', cols: 'id, name, slug (UQ), module' },
      { name: 'role_permissions', cols: 'role_id (FK), permission_id (FK)' },
      { name: 'admins', cols: 'id, role_id (FK), email (UQ), password_hash, failed_login_attempts, locked_until' },
      { name: 'users', cols: 'id, full_name, email (UQ), phone, password_hash, is_active' },
      { name: 'password_resets', cols: 'id, email, token_hash (UQ), expires_at, used_at' },
      { name: 'audit_logs', cols: 'id, admin_id (FK), action, entity_type, before_json, after_json, ip_address' },
    ],
  },
  {
    name: 'Catalogue & Inventory (7 Tables)',
    tables: [
      { name: 'brands', cols: 'id, name, slug (UQ), origin_country, logo_path, is_featured' },
      { name: 'categories', cols: 'id, parent_id (FK), name, slug (UQ), meta_title, sort_order' },
      { name: 'products', cols: 'id, brand_id (FK), slug (UQ), sku (UQ), regular_price, sale_price, stock_quantity, FULLTEXT' },
      { name: 'product_categories', cols: 'product_id (FK), category_id (FK)' },
      { name: 'product_variants', cols: 'id, product_id (FK), sku (UQ), size_label, regular_price, stock_quantity' },
      { name: 'product_images', cols: 'id, product_id (FK), image_path, is_primary, sort_order' },
      { name: 'inventory_movements', cols: 'id, product_id (FK), variant_id, order_id, movement_type, quantity_delta' },
    ],
  },
  {
    name: 'Cart, Wishlist, Orders & Shipping (10 Tables)',
    tables: [
      { name: 'carts / cart_items', cols: 'session_token (UQ), user_id (FK), coupon_id, product_id, variant_id, unit_price' },
      { name: 'wishlists / wishlist_items', cols: 'user_id (UQ FK), product_id (FK)' },
      { name: 'addresses', cols: 'user_id (FK), address_type, postcode CHAR(5), state, country (Malaysia)' },
      { name: 'shipping_zones / shipping_methods', cols: 'Peninsular MY & East MY JSON states, flat_rate, free_shipping_threshold' },
      { name: 'coupons / coupon_redemptions', cols: 'code (UQ), discount_type, min_order_amount, usage_limit, order_id (UQ)' },
      { name: 'orders / order_items', cols: 'order_number (UQ), subtotal, discount_total, shipping_fee, grand_total, order_status, payment_status' },
    ],
  },
  {
    name: 'Billplz Payments & Content (6 Tables)',
    tables: [
      { name: 'payments', cols: 'order_id (FK), environment, billplz_bill_id (UQ), amount_sen, paid_amount_sen, verified_server_side_at' },
      { name: 'payment_callbacks', cols: 'payment_id (FK), billplz_bill_id, event_hash (UQ), signature_valid, payload_json' },
      { name: 'banners', cols: 'placement, eyebrow, title, cta_url, image_path, is_active' },
      { name: 'reviews', cols: 'product_id (FK), user_id (FK), rating, is_verified_purchase, is_approved' },
      { name: 'newsletter_subscribers', cols: 'email (UQ), status, source, subscribed_at' },
      { name: 'settings', cols: 'setting_group, setting_key (UQ), setting_value' },
    ],
  },
];

export const ArchitectureView: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'er' | 'folders' | 'hostinger'>('er');

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#28201F]/10">
        <div>
          <p className="text-xs font-medium text-[#4B111B] mb-1">
            Phase 1–8 Production Blueprint · Actual PHP 8.2+ &amp; MySQL 8+ Files Generated in Workspace
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
            System Architecture &amp; Hostinger Deployment
          </h1>
        </div>
        <div className="flex gap-1 p-1 bg-[#F3E7DB] rounded-lg overflow-x-auto touch-scroll-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setSelectedTab('er')}
            className={`px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              selectedTab === 'er' ? 'bg-[#4B111B] text-[#FFF7EF]' : 'text-[#28201F]/75'
            }`}
          >
            MySQL ER Schema (30 Tables)
          </button>
          <button
            type="button"
            onClick={() => setSelectedTab('folders')}
            className={`px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              selectedTab === 'folders' ? 'bg-[#4B111B] text-[#FFF7EF]' : 'text-[#28201F]/75'
            }`}
          >
            PHP MVC Structure
          </button>
          <button
            type="button"
            onClick={() => setSelectedTab('hostinger')}
            className={`px-3.5 py-2 sm:py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              selectedTab === 'hostinger' ? 'bg-[#4B111B] text-[#FFF7EF]' : 'text-[#28201F]/75'
            }`}
          >
            Hostinger Deployment
          </button>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#2B080D] text-[#FFF7EF] text-xs leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <strong className="text-[#E5C18A]">Environment Transparency:</strong> Every PHP 8.2+ controller,
          PDO repository, Billplz X-Signature service, 30-table MySQL migration, seed SQL, installer wizard, and{' '}
          <code>.htaccess</code> file has been written directly into this repository. Because the AI Studio
          preview container runs Node/Vite without a live PHP/MySQL daemon, live PHP execution and live Billplz
          callbacks are verified upon upload to Hostinger Business Shared Hosting.
        </div>
      </div>

      {selectedTab === 'er' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SCHEMA_GROUPS.map((group) => (
            <div key={group.name} className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#4B111B]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">{group.name}</h2>
              </div>
              <div className="divide-y divide-[#28201F]/8">
                {group.tables.map((t) => (
                  <div key={t.name} className="py-2.5">
                    <div className="font-mono text-xs font-semibold text-[#4B111B]">{t.name}</div>
                    <div className="text-xs text-[#28201F]/70 mt-0.5">{t.cols}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedTab === 'folders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#28201F]/10 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <FolderTree className="w-4 h-4 text-[#4B111B]" />
              <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
                Zero-Composer PHP 8.2+ MVC Layout
              </h2>
            </div>
            <pre className="bg-[#28201F] text-[#FFF7EF] p-4 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
{`/
├── .htaccess                      # Blocks private dirs; routes to /public
├── .env.example                   # Production secret template
├── app/
│   ├── Core/                      # Autoloader, Env, Database, Router, Session, Csrf, Validator, Logger
│   ├── Middleware/                # Csrf, Auth, Admin (RBAC), SecurityHeaders
│   ├── Models/                    # Product (MYR formatting)
│   ├── Repositories/              # ProductRepository, OrderRepository (FOR UPDATE locks)
│   ├── Services/                  # BillplzService, CartService, UploadService, CatalogueImportService, AuditService
│   ├── Controllers/               # Home, Shop, Cart, Checkout, Account, Seo, Admin/AdminDashboard
│   └── Views/                     # Bootstrap 5 luxury storefront & /admin views
├── config/                        # app.php, database.php, billplz.php
├── database/
│   ├── migrations/                # 001_initial_schema.sql (30+ tables)
│   └── seeds/                     # 001_initial_seed.sql (MYR & Malaysia zones)
├── install/index.php              # Non-destructive Hostinger Web Installer
├── public/                        # index.php, .htaccess, robots.txt, assets/css/theme.css
├── routes/web.php                 # Storefront, Billplz callback/redirect, SEO, RBAC admin
└── docs/ARCHITECTURE_AND_DEPLOYMENT.md`}
            </pre>
          </div>

          <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#4B111B]" />
              <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
                Security Foundation Highlights
              </h2>
            </div>
            <ul className="space-y-3 text-sm text-[#28201F]/80">
              <li>
                <strong>SQL Injection Prevention:</strong> Native MySQL PDO prepared statements with{' '}
                <code className="font-mono text-xs">ATTR_EMULATE_PREPARES = false</code> across every repository.
              </li>
              <li>
                <strong>Billplz Integrity:</strong> Server-side bill creation, official HMAC-SHA256 X-Signature
                callback verification, server-to-server <code className="font-mono text-xs">GET /bills/&#123;id&#125;</code>{' '}
                reconciliation, exact sen validation, and idempotent callback deduplication.
              </li>
              <li>
                <strong>Inventory Concurrency:</strong> Transactional <code className="font-mono text-xs">SELECT ... FOR UPDATE</code>{' '}
                locking prevents overselling and restores stock automatically on payment cancellation or expiry.
              </li>
              <li>
                <strong>Secret Isolation:</strong> Supports placing <code className="font-mono text-xs">.env.dubaifragrance</code>{' '}
                one directory above <code className="font-mono text-xs">public_html</code> with <code className="font-mono text-xs">chmod 0600</code>.
              </li>
            </ul>
          </div>
        </div>
      )}

      {selectedTab === 'hostinger' && (
        <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#4B111B]" />
            <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
              Hostinger Business Shared Hosting Checklist (No SSH / Composer / Node Required)
            </h2>
          </div>
          <ol className="list-decimal pl-5 space-y-2.5 text-sm text-[#28201F]/80">
            <li>Select <strong>PHP 8.2 or 8.3</strong> in Hostinger hPanel and verify extensions: <code>pdo_mysql</code>, <code>curl</code>, <code>openssl</code>, <code>mbstring</code>, <code>fileinfo</code>, <code>gd</code>.</li>
            <li>Create a MySQL 8 database &amp; user in hPanel → Databases.</li>
            <li>Upload <code>/app</code>, <code>/config</code>, <code>/database</code>, <code>/install</code>, <code>/public</code>, <code>/routes</code>, <code>/storage</code>, and root <code>/.htaccess</code> into <code>public_html/</code>.</li>
            <li>Enable Lifetime SSL for <code>dubaifragrance.my</code> and uncomment HTTPS force rules in root <code>/.htaccess</code>.</li>
            <li>Visit <code>https://dubaifragrance.my/install/</code> to verify extensions, execute non-destructive migrations, create the first Super Admin, and configure Billplz Sandbox keys.</li>
            <li>Verify <code>/storage/installed.lock</code> is created, delete <code>/install</code>, and move <code>.env</code> to <code>../.env.dubaifragrance</code> outside <code>public_html</code>.</li>
          </ol>
        </div>
      )}
    </section>
  );
};
