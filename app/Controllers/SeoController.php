<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;

/**
 * Dynamic XML Sitemap Generator (/sitemap.xml).
 */
final class SeoController
{
    public function sitemap(Request $request): void
    {
        $app = require dirname(__DIR__, 2) . '/config/app.php';
        $base = rtrim($app['url'], '/');
        $pdo = Database::connection();

        $products = $pdo->query('SELECT slug, updated_at FROM products WHERE status = "active"')->fetchAll();
        $categories = $pdo->query('SELECT slug, updated_at FROM categories WHERE is_active = 1')->fetchAll();
        $brands = $pdo->query('SELECT slug, updated_at FROM brands WHERE is_active = 1')->fetchAll();

        header('Content-Type: application/xml; charset=utf-8');
        echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
        echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
        echo "  <url><loc>{$base}/</loc><priority>1.0</priority></url>\n";
        echo "  <url><loc>{$base}/shop</loc><priority>0.9</priority></url>\n";

        foreach ($categories as $c) {
            $loc = htmlspecialchars("{$base}/category/{$c['slug']}", ENT_XML1, 'UTF-8');
            $mod = date('Y-m-d', strtotime((string) $c['updated_at']));
            echo "  <url><loc>{$loc}</loc><lastmod>{$mod}</lastmod><priority>0.8</priority></url>\n";
        }
        foreach ($brands as $b) {
            $loc = htmlspecialchars("{$base}/brand/{$b['slug']}", ENT_XML1, 'UTF-8');
            $mod = date('Y-m-d', strtotime((string) $b['updated_at']));
            echo "  <url><loc>{$loc}</loc><lastmod>{$mod}</lastmod><priority>0.7</priority></url>\n";
        }
        foreach ($products as $p) {
            $loc = htmlspecialchars("{$base}/product/{$p['slug']}", ENT_XML1, 'UTF-8');
            $mod = date('Y-m-d', strtotime((string) $p['updated_at']));
            echo "  <url><loc>{$loc}</loc><lastmod>{$mod}</lastmod><priority>0.8</priority></url>\n";
        }
        echo '</urlset>';
        exit;
    }
}
