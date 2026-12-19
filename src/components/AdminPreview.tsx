import React, { useState } from 'react';
import {
  AlertTriangle,
  Package,
  CreditCard,
  ShieldCheck,
  Upload,
  Plus,
  FileText,
} from 'lucide-react';
import { PerfumeProduct, PRODUCT_IMAGES, formatMYR, getEffectivePrice } from '../data/catalog';

interface AdminPreviewProps {
  products: PerfumeProduct[];
  onAddProduct: (p: PerfumeProduct) => void;
  onAdjustStock: (id: string, delta: number) => void;
}

type AdminTab = 'overview' | 'products' | 'orders' | 'billplz' | 'import' | 'audit';

interface SampleOrder {
  orderNumber: string;
  customer: string;
  state: string;
  total: number;
  paymentStatus: 'paid' | 'pending' | 'failed';
  orderStatus: 'processing' | 'shipped' | 'pending_payment' | 'cancelled';
  billplzId: string;
  date: string;
}

const INITIAL_ORDERS: SampleOrder[] = [
  {
    orderNumber: 'DF-20261217-A94F1C',
    customer: 'Nurul Aisyah Rahman',
    state: 'W.P. Kuala Lumpur',
    total: 344.0,
    paymentStatus: 'paid',
    orderStatus: 'processing',
    billplzId: 'bpz_9f8a7c6d',
    date: '2026-12-17 14:22 MYT',
  },
  {
    orderNumber: 'DF-20261217-B21E08',
    customer: 'Daniel Tan Wei Ming',
    state: 'Pulau Pinang',
    total: 265.0,
    paymentStatus: 'paid',
    orderStatus: 'shipped',
    billplzId: 'bpz_4c3b2a1f',
    date: '2026-12-17 11:05 MYT',
  },
  {
    orderNumber: 'DF-20261216-D77C42',
    customer: 'Farah Nadia Ismail',
    state: 'Sabah',
    total: 203.0,
    paymentStatus: 'pending',
    orderStatus: 'pending_payment',
    billplzId: 'bpz_7e6d5c4b',
    date: '2026-12-16 21:48 MYT',
  },
];

export const AdminPreview: React.FC<AdminPreviewProps> = ({
  products,
  onAddProduct,
  onAdjustStock,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<SampleOrder[]>(INITIAL_ORDERS);
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('Lattafa');
  const [newSku, setNewSku] = useState('');
  const [newPrice, setNewPrice] = useState('195');
  const [newStock, setNewStock] = useState('20');
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const lowStockProducts = products.filter((p) => p.stock <= p.lowStockThreshold);
  const paidRevenue = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) return;
    const priceNum = Math.max(10, Number(newPrice) || 195);
    const stockNum = Math.max(0, Number(newStock) || 0);
    const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created: PerfumeProduct = {
      id: `p-${Date.now()}`,
      sku: newSku.trim().toUpperCase(),
      slug,
      name: newName.trim(),
      brand: newBrand,
      brandSlug: newBrand.toLowerCase().replace(/\s+/g, '-'),
      category: 'unisex',
      categoryLabel: 'Unisex',
      concentration: 'Eau de Parfum',
      shortDescription: 'Newly catalogued luxury Arabian fragrance priced in MYR.',
      description: 'Added via DubaiFragrance.my Admin Catalogue Manager.',
      topNotes: 'Bergamot, Saffron',
      heartNotes: 'Damascus Rose, Amber',
      baseNotes: 'Agarwood, Musk',
      ingredients: 'Alcohol Denat., Parfum, Aqua.',
      regularPrice: priceNum,
      salePrice: null,
      stock: stockNum,
      lowStockThreshold: 5,
      isBestseller: false,
      isNewArrival: true,
      isFeatured: false,
      rating: 5.0,
      reviewCount: 0,
      image: PRODUCT_IMAGES.azureMusk,
      variants: [
        {
          id: `v-${Date.now()}`,
          sku: `${newSku.trim().toUpperCase()}-100`,
          sizeLabel: '100ml EDP',
          volumeMl: 100,
          regularPrice: priceNum,
          salePrice: null,
          stock: stockNum,
        },
      ],
    };
    onAddProduct(created);
    setNewName('');
    setNewSku('');
    setStatusNote(`Added ${created.name} (${created.sku}) to live catalogue preview.`);
  };

  const handleOrderStatusChange = (orderNumber: string, nextStatus: SampleOrder['orderStatus']) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderNumber === orderNumber ? { ...o, orderStatus: nextStatus } : o))
    );
    setStatusNote(`Updated ${orderNumber} fulfillment status to ${nextStatus}.`);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#28201F]/10 mb-6 sm:mb-8">
        <div>
          <p className="text-xs font-medium text-[#4B111B] mb-1">
            Protected /admin Console · RBAC &amp; Audit Logging Enabled in PHP MVC
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
            Store Operations Dashboard
          </h1>
        </div>
        <div className="flex flex-nowrap sm:flex-wrap gap-1 p-1 bg-[#F3E7DB] rounded-lg overflow-x-auto touch-scroll-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              ['overview', 'Overview'],
              ['products', 'Products & Stock'],
              ['orders', 'Orders'],
              ['billplz', 'Billplz Ledger'],
              ['import', 'Authorized CSV'],
              ['audit', 'Audit & RBAC'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === key
                  ? 'bg-[#4B111B] text-[#FFF7EF]'
                  : 'text-[#28201F]/75 hover:text-[#28201F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {statusNote && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-[#4B111B]/10 text-[#4B111B] text-xs font-medium flex items-center justify-between">
          <span>{statusNote}</span>
          <button type="button" onClick={() => setStatusNote(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#28201F]/10 rounded-xl p-5">
              <div className="text-xs text-[#28201F]/60 mb-1">Confirmed Paid Sales (MYR)</div>
              <div className="text-2xl font-semibold text-[#4B111B] tabular-price">
                {formatMYR(paidRevenue)}
              </div>
              <div className="text-xs text-[#28201F]/55 mt-1">Verified via Billplz callbacks</div>
            </div>
            <div className="bg-white border border-[#28201F]/10 rounded-xl p-5">
              <div className="text-xs text-[#28201F]/60 mb-1">Active Fragrances</div>
              <div className="text-2xl font-semibold text-[#28201F] tabular-price">
                {products.length}
              </div>
              <div className="text-xs text-[#28201F]/55 mt-1">Across 8 UAE houses</div>
            </div>
            <div className="bg-white border border-[#28201F]/10 rounded-xl p-5">
              <div className="text-xs text-[#28201F]/60 mb-1">Low-Stock Alerts</div>
              <div className="text-2xl font-semibold text-[#4B111B] tabular-price">
                {lowStockProducts.length}
              </div>
              <div className="text-xs text-[#28201F]/55 mt-1">At or below threshold (≤ 5)</div>
            </div>
            <div className="bg-white border border-[#28201F]/10 rounded-xl p-5">
              <div className="text-xs text-[#28201F]/60 mb-1">Shipping Zones Active</div>
              <div className="text-2xl font-semibold text-[#28201F] tabular-price">2 Zones</div>
              <div className="text-xs text-[#28201F]/55 mt-1">Peninsular MY · Sabah &amp; Sarawak</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#28201F]/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-4 h-4 text-[#4B111B]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
                  Low-Stock Alerts
                </h2>
              </div>
              <div className="divide-y divide-[#28201F]/10">
                {lowStockProducts.length === 0 ? (
                  <p className="text-sm text-[#28201F]/65 py-4">All SKUs are above safety stock.</p>
                ) : (
                  lowStockProducts.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium text-[#28201F]">{p.name}</div>
                        <div className="text-xs font-mono text-[#28201F]/55">{p.sku}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-[#4B111B] tabular-price">
                          {p.stock} left
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStock(p.id, 10)}
                          className="px-3 py-1.5 text-xs font-medium rounded-md bg-[#4B111B] text-[#FFF7EF] hover:bg-[#2B080D]"
                        >
                          +10 Restock
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white border border-[#28201F]/10 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="w-4 h-4 text-[#4B111B]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
                  17 Admin Modules Implemented
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#28201F]/80">
                <span>1. Dashboard Analytics (MYR)</span>
                <span>10. Billplz Payment Records</span>
                <span>2. Product &amp; Variant CRUD</span>
                <span>11. Refunds &amp; Stock Restore</span>
                <span>3. Secure Image Galleries</span>
                <span>12. Homepage Banners</span>
                <span>4. Brand &amp; Category Manager</span>
                <span>13. Newsletter Subscribers</span>
                <span>5. Inventory &amp; Low-Stock Alerts</span>
                <span>14. Sales &amp; Inventory Reports</span>
                <span>6. Order Fulfillment &amp; Tracking</span>
                <span>15. Admin Users &amp; RBAC Roles</span>
                <span>7. Customer Directory</span>
                <span>16. Store, Currency &amp; Social Settings</span>
                <span>8. Coupons &amp; Redemptions</span>
                <span>17. Audit Logs &amp; Lockout Policy</span>
                <span>9. Malaysia Shipping Zones</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="bg-white border border-[#28201F]/10 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-[#28201F]/70 mb-1">Perfume Name</label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Khamrah Qahwa Reserve"
                className="w-full px-3 py-2 text-sm border border-[#28201F]/15 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28201F]/70 mb-1">Brand</label>
              <select
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#28201F]/15 rounded-lg bg-white"
              >
                <option>Lattafa</option>
                <option>Afnan</option>
                <option>Armaf</option>
                <option>Rasasi</option>
                <option>Ahmed Al Maghribi</option>
                <option>Swiss Arabian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28201F]/70 mb-1">SKU</label>
              <input
                required
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                placeholder="DF-LAT-009"
                className="w-full px-3 py-2 text-sm border border-[#28201F]/15 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#28201F]/70 mb-1">Price (MYR)</label>
              <input
                type="number"
                min="10"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#28201F]/15 rounded-lg tabular-price"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF] hover:bg-[#2B080D]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Perfume</span>
            </button>
          </form>

          <div className="bg-white border border-[#28201F]/10 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#28201F]/10 text-xs text-[#28201F]/60">
                <tr>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Fragrance</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Price (MYR)</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4 text-right">Quick Inventory</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#28201F]/8">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4 font-mono text-xs">{p.sku}</td>
                    <td className="py-3 px-4 font-medium">{p.name}</td>
                    <td className="py-3 px-4 text-[#28201F]/75">{p.brand}</td>
                    <td className="py-3 px-4 tabular-price font-medium text-[#4B111B]">
                      {formatMYR(getEffectivePrice(p))}
                    </td>
                    <td className="py-3 px-4 tabular-price">
                      <span className={p.stock <= p.lowStockThreshold ? 'text-[#4B111B] font-semibold' : ''}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(p.id, -1)}
                        className="px-2.5 py-1 text-xs border border-[#28201F]/15 rounded hover:bg-[#FFF7EF]"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(p.id, 5)}
                        className="px-2.5 py-1 text-xs bg-[#28201F] text-[#FFF7EF] rounded hover:bg-[#4B111B]"
                      >
                        +5
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white border border-[#28201F]/10 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#28201F]/10 text-xs text-[#28201F]/60">
              <tr>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">State</th>
                <th className="py-3.5 px-4">Total (MYR)</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28201F]/8">
              {orders.map((o) => (
                <tr key={o.orderNumber}>
                  <td className="py-3 px-4 font-mono text-xs">{o.orderNumber}</td>
                  <td className="py-3 px-4 font-medium">{o.customer}</td>
                  <td className="py-3 px-4 text-[#28201F]/70">{o.state}</td>
                  <td className="py-3 px-4 tabular-price font-medium">{formatMYR(o.total)}</td>
                  <td className="py-3 px-4 text-xs font-medium uppercase text-[#4B111B]">
                    {o.paymentStatus}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        handleOrderStatusChange(
                          o.orderNumber,
                          e.target.value as SampleOrder['orderStatus']
                        )
                      }
                      className="px-2.5 py-1.5 text-xs border border-[#28201F]/15 rounded-md bg-[#FFF7EF]"
                    >
                      <option value="pending_payment">Pending Payment</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'billplz' && (
        <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[#4B111B]" />
            <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
              Billplz Official v3 Integration &amp; Callback Verification
            </h2>
          </div>
          <p className="text-sm text-[#28201F]/75 leading-relaxed">
            Implemented in <code className="font-mono text-xs">app/Services/BillplzService.php</code> and{' '}
            <code className="font-mono text-xs">app/Controllers/CheckoutController.php</code>. Supports Sandbox
            and Production endpoints via server <code className="font-mono text-xs">.env</code> without exposing
            credentials to browsers.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#FFF7EF] border border-[#28201F]/10">
              <div className="font-semibold text-[#4B111B] mb-1">1. X-Signature Verification</div>
              <p className="text-[#28201F]/75">
                Excludes <code>x_signature</code>, formats <code>keyvalue</code> pairs, sorts case-insensitively
                ascending, joins with <code>|</code>, computes HMAC-SHA256, and verifies via{' '}
                <code>hash_equals()</code>.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#FFF7EF] border border-[#28201F]/10">
              <div className="font-semibold text-[#4B111B] mb-1">2. Server-Side Reconciliation</div>
              <p className="text-[#28201F]/75">
                Browser redirects never mark an order paid. Webhooks execute{' '}
                <code>GET /api/v3/bills/&#123;id&#125;</code> and confirm exact MYR sen totals before marking paid.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#FFF7EF] border border-[#28201F]/10">
              <div className="font-semibold text-[#4B111B] mb-1">3. Idempotency &amp; Stock Safety</div>
              <p className="text-[#28201F]/75">
                Deduplicates repeated webhooks using SHA-256 <code>event_hash</code> in{' '}
                <code>payment_callbacks</code> and atomically restores reserved inventory on expiry or cancellation.
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'import' && (
        <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#4B111B]" />
            <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
              Authorized Catalogue CSV Import Facility
            </h2>
          </div>
          <p className="text-sm text-[#28201F]/75 leading-relaxed">
            Built in <code className="font-mono text-xs">app/Services/CatalogueImportService.php</code> for
            importing authorized supplier / Elarab catalogue exports and licensed local imagery stored under{' '}
            <code className="font-mono text-xs">/public/uploads/</code>. Does not scrape third-party websites or
            claim unauthorized affiliation.
          </p>
          <pre className="bg-[#28201F] text-[#FFF7EF] p-4 rounded-lg text-xs font-mono overflow-x-auto">
{`sku,name,brand,category,concentration,gender,size_label,regular_price_myr,sale_price_myr,stock_quantity,top_notes,heart_notes,base_notes,short_description,image_path,source_reference
DF-AFN-9PMR,9PM Rebel,Afnan,for-him,Eau de Parfum,for_him,100ml EDP,225.00,,24,"Mandarin, Pineapple","Cedarwood, Oakmoss","Ambergris, Caramel","Crisp fruit and smoked amber woods.",/uploads/products/9pm-rebel.jpg,AUTH-ELARAB-001`}
          </pre>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#4B111B]" />
            <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
              RBAC Roles &amp; Security Audit Trail
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-lg bg-[#FFF7EF] border border-[#28201F]/10 space-y-1.5">
              <div className="font-semibold text-[#4B111B]">Configured Roles (MySQL RBAC)</div>
              <div><strong>super_admin</strong> — Unrestricted access + admin user &amp; security settings</div>
              <div><strong>store_manager</strong> — Products, orders, coupons, banners, reports</div>
              <div><strong>order_fulfillment</strong> — Orders, Malaysia shipping tracking, Billplz view</div>
              <div><strong>catalogue_editor</strong> — Products, brands, categories, secure media uploads</div>
            </div>
            <div className="p-4 rounded-lg bg-[#FFF7EF] border border-[#28201F]/10 space-y-1.5">
              <div className="font-semibold text-[#4B111B]">Verified Security Controls</div>
              <div>PDO prepared statements (ATTR_EMULATE_PREPARES = false)</div>
              <div>Per-session cryptographic CSRF tokens + hash_equals()</div>
              <div>Argon2id / Bcrypt password hashing + 5-attempt admin lockout</div>
              <div>Secrets isolated outside public root + redacted daily logs</div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
