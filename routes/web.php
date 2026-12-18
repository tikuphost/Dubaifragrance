<?php
declare(strict_types=1);

use App\Controllers\AccountController;
use App\Controllers\Admin\AdminDashboardController;
use App\Controllers\CartController;
use App\Controllers\CheckoutController;
use App\Controllers\HomeController;
use App\Controllers\PageController;
use App\Controllers\SeoController;
use App\Controllers\ShopController;
use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;
use App\Middleware\CsrfMiddleware;

/** @var \App\Core\Router $router */

// --- SEO Routes ---
$router->get('/sitemap.xml', [SeoController::class, 'sitemap']);

// --- Storefront Routes ---
$router->get('/', [HomeController::class, 'index']);
$router->post('/newsletter/subscribe', [HomeController::class, 'subscribeNewsletter'], [CsrfMiddleware::class]);
$router->get('/stores', [PageController::class, 'stores']);
$router->get('/about', [PageController::class, 'about']);
$router->get('/blog', [PageController::class, 'blog']);
$router->get('/contact', [PageController::class, 'contact']);
$router->post('/contact', [PageController::class, 'submitContact'], [CsrfMiddleware::class]);

$router->get('/shop', [ShopController::class, 'index']);
$router->get('/category/{slug}', [ShopController::class, 'category']);
$router->get('/brand/{slug}', [ShopController::class, 'brand']);
$router->get('/product/{slug}', [ShopController::class, 'show']);

// --- Cart & Coupon Routes ---
$router->get('/cart', [CartController::class, 'index']);
$router->post('/cart/add', [CartController::class, 'add'], [CsrfMiddleware::class]);
$router->post('/cart/update', [CartController::class, 'update'], [CsrfMiddleware::class]);
$router->post('/cart/remove', [CartController::class, 'remove'], [CsrfMiddleware::class]);
$router->post('/cart/coupon', [CartController::class, 'applyCoupon'], [CsrfMiddleware::class]);

// --- Checkout & Official Billplz Gateway Routes ---
$router->get('/checkout', [CheckoutController::class, 'index']);
$router->post('/checkout/place-order', [CheckoutController::class, 'placeOrder'], [CsrfMiddleware::class]);
$router->get('/order/confirmation/{order_number}', [CheckoutController::class, 'confirmation']);

// Billplz server-to-server webhook (CSRF exempt; protected by official HMAC-SHA256 X-Signature + server-side GET /bills/{id})
$router->post('/payments/billplz/callback', [CheckoutController::class, 'billplzCallback']);
// Billplz customer browser redirect (verifies redirect X-Signature + server-side status check; never trusts redirect alone)
$router->get('/payments/billplz/redirect', [CheckoutController::class, 'billplzRedirect']);

// --- Customer Account & Wishlist ---
$router->get('/account/login', [AccountController::class, 'loginForm']);
$router->post('/account/login', [AccountController::class, 'login'], [CsrfMiddleware::class]);
$router->get('/account/register', [AccountController::class, 'registerForm']);
$router->post('/account/register', [AccountController::class, 'register'], [CsrfMiddleware::class]);
$router->post('/account/logout', [AccountController::class, 'logout'], [CsrfMiddleware::class]);
$router->get('/account', [AccountController::class, 'profile'], [AuthMiddleware::class]);
$router->post('/wishlist/toggle', [AccountController::class, 'toggleWishlist'], [AuthMiddleware::class, CsrfMiddleware::class]);

// --- Admin Authentication & RBAC Panel ---
$router->get('/admin/login', [AdminDashboardController::class, 'loginForm']);
$router->post('/admin/login', [AdminDashboardController::class, 'login'], [CsrfMiddleware::class]);
$router->post('/admin/logout', [AdminDashboardController::class, 'logout'], [AdminMiddleware::class, CsrfMiddleware::class]);

$router->get('/admin', [AdminDashboardController::class, 'index'], [[AdminMiddleware::class, 'dashboard.view']]);
$router->get('/admin/products', [AdminDashboardController::class, 'products'], [[AdminMiddleware::class, 'products.manage']]);
$router->post('/admin/products/save', [AdminDashboardController::class, 'saveProduct'], [[AdminMiddleware::class, 'products.manage'], CsrfMiddleware::class]);
$router->post('/admin/catalogue/import', [AdminDashboardController::class, 'importCatalogue'], [[AdminMiddleware::class, 'catalogue.import'], CsrfMiddleware::class]);
$router->get('/admin/orders', [AdminDashboardController::class, 'orders'], [[AdminMiddleware::class, 'orders.manage']]);
$router->post('/admin/orders/status', [AdminDashboardController::class, 'updateOrderStatus'], [[AdminMiddleware::class, 'orders.manage'], CsrfMiddleware::class]);
$router->get('/admin/payments', [AdminDashboardController::class, 'payments'], [[AdminMiddleware::class, 'payments.view']]);
$router->get('/admin/audit-logs', [AdminDashboardController::class, 'auditLogs'], [[AdminMiddleware::class, 'audit.view']]);
