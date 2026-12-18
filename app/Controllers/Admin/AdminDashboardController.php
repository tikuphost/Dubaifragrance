<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Services\AuditService;
use App\Services\CatalogueImportService;
use App\Services\UploadService;

final class AdminDashboardController
{
    public function loginForm(): void
    {
        Response::view('admin/login', ['pageTitle' => 'Admin Sign In — DubaiFragrance.my'], null);
    }

    public function login(Request $request): void
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT * FROM admins WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $admin = $stmt->fetch();

        if (!$admin || (int) $admin['is_active'] !== 1) {
            Session::flash('error', 'Invalid admin credentials.');
            Response::redirect('/admin/login');
        }

        if ($admin['locked_until'] && strtotime((string) $admin['locked_until']) > time()) {
            Session::flash('error', 'Account temporarily locked after repeated failed attempts. Try again later.');
            Response::redirect('/admin/login');
        }

        if (!password_verify($password, (string) $admin['password_hash'])) {
            $attempts = (int) $admin['failed_login_attempts'] + 1;
            $lock = $attempts >= 5 ? date('Y-m-d H:i:s', time() + 900) : null;
            $pdo->prepare('UPDATE admins SET failed_login_attempts = :a, locked_until = :l WHERE id = :id')
                ->execute(['a' => $attempts, 'l' => $lock, 'id' => (int) $admin['id']]);
            Session::flash('error', 'Invalid admin credentials.');
            Response::redirect('/admin/login');
        }

        $pdo->prepare('UPDATE admins SET failed_login_attempts = 0, locked_until = NULL, last_login_at = NOW(), last_login_ip = :ip WHERE id = :id')
            ->execute(['ip' => $request->ip(), 'id' => (int) $admin['id']]);

        Session::regenerate();
        Session::set('admin_id', (int) $admin['id']);
        AuditService::record('admin.login', 'admin', (string) $admin['id']);
        Response::redirect('/admin');
    }

    public function logout(): void
    {
        AuditService::record('admin.logout', 'admin', (string) Session::get('admin_id'));
        Session::remove('admin_id');
        Session::regenerate();
        Response::redirect('/admin/login');
    }

    public function index(): void
    {
        $pdo = Database::connection();
        $kpis = [
            'revenue_myr' => (float) ($pdo->query('SELECT COALESCE(SUM(grand_total), 0) FROM orders WHERE payment_status = "paid"')->fetchColumn() ?: 0),
            'orders_count' => (int) ($pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn() ?: 0),
            'customers_count' => (int) ($pdo->query('SELECT COUNT(*) FROM users')->fetchColumn() ?: 0),
            'low_stock_count' => (int) ($pdo->query('SELECT COUNT(*) FROM products WHERE status = "active" AND stock_quantity <= low_stock_threshold')->fetchColumn() ?: 0),
        ];

        $recentOrders = $pdo->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 10')->fetchAll();
        $lowStock = $pdo->query('SELECT id, name, sku, stock_quantity, low_stock_threshold FROM products WHERE status = "active" AND stock_quantity <= low_stock_threshold ORDER BY stock_quantity ASC LIMIT 10')->fetchAll();

        Response::view('admin/dashboard', [
            'pageTitle' => 'Admin Dashboard — DubaiFragrance.my',
            'kpis' => $kpis,
            'recentOrders' => $recentOrders,
            'lowStock' => $lowStock,
        ], null);
    }

    public function products(): void
    {
        $pdo = Database::connection();
        $products = $pdo->query('SELECT p.*, b.name AS brand_name FROM products p JOIN brands b ON b.id = p.brand_id ORDER BY p.created_at DESC LIMIT 100')->fetchAll();
        Response::json(['products' => $products]);
    }

    public function saveProduct(Request $request): void
    {
        $name = trim((string) $request->input('name', ''));
        $sku = trim((string) $request->input('sku', ''));
        $brandId = (int) $request->input('brand_id', 1);
        $price = (float) $request->input('regular_price', 0);
        $stock = max(0, (int) $request->input('stock_quantity', 0));

        if ($name === '' || $sku === '' || !Validator::money($price)) {
            Response::json(['ok' => false, 'message' => 'Invalid product payload.'], 422);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO products (brand_id, name, slug, sku, regular_price, stock_quantity, status)
             VALUES (:bid, :name, :slug, :sku, :price, :stock, "active")'
        );
        $stmt->execute([
            'bid' => $brandId,
            'name' => $name,
            'slug' => Validator::slug($name . '-' . $sku),
            'sku' => $sku,
            'price' => $price,
            'stock' => $stock,
        ]);
        $id = (int) $pdo->lastInsertId();

        if (!empty($_FILES['primary_image']['tmp_name'])) {
            $path = (new UploadService())->storeImage($_FILES['primary_image'], 'products');
            $pdo->prepare('INSERT INTO product_images (product_id, image_path, alt_text, is_primary) VALUES (:pid, :path, :alt, 1)')
                ->execute(['pid' => $id, 'path' => $path, 'alt' => $name]);
        }

        AuditService::record('product.created', 'product', (string) $id, null, ['sku' => $sku, 'price' => $price]);
        Response::redirect('/admin');
    }

    public function importCatalogue(Request $request): void
    {
        if (empty($_FILES['catalogue_csv']['tmp_name'])) {
            Session::flash('error', 'Please upload a valid authorized CSV catalogue file.');
            Response::redirect('/admin');
        }
        $summary = (new CatalogueImportService())->importCsv((string) $_FILES['catalogue_csv']['tmp_name'], (int) Session::get('admin_id'));
        AuditService::record('catalogue.imported', 'product', null, null, $summary);
        Session::flash('success', sprintf('Catalogue import complete: %d added, %d updated, %d skipped.', $summary['imported'], $summary['updated'], $summary['skipped']));
        Response::redirect('/admin');
    }

    public function orders(): void
    {
        $orders = Database::connection()->query('SELECT * FROM orders ORDER BY created_at DESC LIMIT 100')->fetchAll();
        Response::json(['orders' => $orders]);
    }

    public function updateOrderStatus(Request $request): void
    {
        $orderId = (int) $request->input('order_id', 0);
        $status = (string) $request->input('order_status', '');
        $allowed = ['pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
        if (!in_array($status, $allowed, true)) {
            Response::json(['ok' => false, 'message' => 'Invalid status.'], 422);
        }

        $pdo = Database::connection();
        $pdo->prepare('UPDATE orders SET order_status = :status, tracking_number = :track, courier_name = :courier WHERE id = :id')
            ->execute([
                'status' => $status,
                'track' => trim((string) $request->input('tracking_number', '')) ?: null,
                'courier' => trim((string) $request->input('courier_name', '')) ?: null,
                'id' => $orderId,
            ]);
        AuditService::record('order.status_updated', 'order', (string) $orderId, null, ['status' => $status]);
        Response::redirect('/admin');
    }

    public function payments(): void
    {
        $payments = Database::connection()->query(
            'SELECT p.*, o.order_number FROM payments p JOIN orders o ON o.id = p.order_id ORDER BY p.created_at DESC LIMIT 100'
        )->fetchAll();
        Response::json(['payments' => $payments]);
    }

    public function auditLogs(): void
    {
        $logs = Database::connection()->query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 150')->fetchAll();
        Response::json(['audit_logs' => $logs]);
    }
}
