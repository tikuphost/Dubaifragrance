<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Repositories\ProductRepository;

final class ShopController
{
    public function index(Request $request, array $params = []): void
    {
        $repo = new ProductRepository();
        $page = max(1, (int) $request->query('page', 1));
        $filters = [
            'category' => $params['category'] ?? $request->query('category'),
            'brand' => $params['brand'] ?? $request->query('brand'),
            'gender' => $request->query('gender'),
            'q' => $request->query('q'),
            'min_price' => $request->query('min_price'),
            'max_price' => $request->query('max_price'),
            'sort' => $request->query('sort', 'featured'),
        ];

        $pdo = Database::connection();
        $catalog = $repo->paginate($filters, $page, 12);
        $brands = $pdo->query('SELECT name, slug FROM brands WHERE is_active = 1 ORDER BY name ASC')->fetchAll();
        $categories = $pdo->query('SELECT name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order ASC')->fetchAll();

        Response::view('store/shop', [
            'pageTitle' => 'Shop Luxury Arabian Perfumes — DubaiFragrance.my',
            'catalog' => $catalog,
            'filters' => $filters,
            'brands' => $brands,
            'categories' => $categories,
        ]);
    }

    public function category(Request $request, array $params): void
    {
        $this->index($request, ['category' => $params['slug'] ?? '']);
    }

    public function brand(Request $request, array $params): void
    {
        $this->index($request, ['brand' => $params['slug'] ?? '']);
    }

    public function show(Request $request, array $params): void
    {
        $repo = new ProductRepository();
        $product = $repo->findBySlug((string) ($params['slug'] ?? ''));
        if (!$product) {
            Response::view('store/404', ['pageTitle' => 'Fragrance Not Found — DubaiFragrance.my'], 'layouts/main', 404);
            return;
        }

        $related = $repo->related((int) $product['id'], (int) $product['brand_id'], 4);
        Response::view('store/product', [
            'pageTitle' => $product['name'] . ' by ' . $product['brand_name'] . ' — DubaiFragrance.my',
            'metaDescription' => (string) ($product['meta_description'] ?: $product['short_description']),
            'product' => $product,
            'related' => $related,
        ]);
    }
}
