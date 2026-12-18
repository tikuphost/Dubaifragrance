<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;

/**
 * Parameterized MySQL repository for catalogue search, filters, sorting, and pagination.
 */
final class ProductRepository
{
    public function paginate(array $filters = [], int $page = 1, int $perPage = 12): array
    {
        $pdo = Database::connection();
        $where = ['p.status = "active"'];
        $params = [];

        if (!empty($filters['category'])) {
            $where[] = 'EXISTS (SELECT 1 FROM product_categories pc JOIN categories c ON c.id = pc.category_id WHERE pc.product_id = p.id AND c.slug = :category)';
            $params['category'] = (string) $filters['category'];
        }
        if (!empty($filters['brand'])) {
            $where[] = 'b.slug = :brand';
            $params['brand'] = (string) $filters['brand'];
        }
        if (!empty($filters['gender']) && in_array($filters['gender'], ['for_her', 'for_him', 'unisex'], true)) {
            $where[] = 'p.gender = :gender';
            $params['gender'] = (string) $filters['gender'];
        }
        if (!empty($filters['q'])) {
            $where[] = '(p.name LIKE :q1 OR b.name LIKE :q2 OR p.top_notes LIKE :q3 OR p.base_notes LIKE :q4)';
            $like = '%' . trim((string) $filters['q']) . '%';
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
            $params['q4'] = $like;
        }
        if (isset($filters['min_price']) && is_numeric($filters['min_price'])) {
            $where[] = 'COALESCE(p.sale_price, p.regular_price) >= :min_price';
            $params['min_price'] = (float) $filters['min_price'];
        }
        if (isset($filters['max_price']) && is_numeric($filters['max_price'])) {
            $where[] = 'COALESCE(p.sale_price, p.regular_price) <= :max_price';
            $params['max_price'] = (float) $filters['max_price'];
        }

        $orderSql = match ($filters['sort'] ?? 'featured') {
            'price_asc' => 'COALESCE(p.sale_price, p.regular_price) ASC',
            'price_desc' => 'COALESCE(p.sale_price, p.regular_price) DESC',
            'newest' => 'p.created_at DESC',
            'bestsellers' => 'p.is_bestseller DESC, p.created_at DESC',
            default => 'p.is_featured DESC, p.is_bestseller DESC, p.created_at DESC',
        };

        $whereClause = implode(' AND ', $where);
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM products p JOIN brands b ON b.id = p.brand_id WHERE {$whereClause}");
        $countStmt->execute($params);
        $total = (int) $countStmt->fetchColumn();

        $offset = max(0, ($page - 1) * $perPage);
        $sql = "SELECT p.*, b.name AS brand_name, b.slug AS brand_slug,
                       (SELECT image_path FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image
                FROM products p
                JOIN brands b ON b.id = p.brand_id
                WHERE {$whereClause}
                ORDER BY {$orderSql}
                LIMIT :limit OFFSET :offset";

        $stmt = $pdo->prepare($sql);
        foreach ($params as $k => $v) {
            $stmt->bindValue(':' . $k, $v);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        return [
            'items' => $stmt->fetchAll(),
            'total' => $total,
            'page' => $page,
            'per_page' => $perPage,
            'last_page' => max(1, (int) ceil($total / $perPage)),
        ];
    }

    public function findBySlug(string $slug): ?array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, b.origin_country
             FROM products p
             JOIN brands b ON b.id = p.brand_id
             WHERE p.slug = :slug AND p.status = "active"
             LIMIT 1'
        );
        $stmt->execute(['slug' => $slug]);
        $product = $stmt->fetch();
        if (!$product) {
            return null;
        }

        $variants = $pdo->prepare('SELECT * FROM product_variants WHERE product_id = :pid AND is_active = 1 ORDER BY is_default DESC, regular_price ASC');
        $variants->execute(['pid' => (int) $product['id']]);
        $product['variants'] = $variants->fetchAll();

        $images = $pdo->prepare('SELECT * FROM product_images WHERE product_id = :pid ORDER BY is_primary DESC, sort_order ASC');
        $images->execute(['pid' => (int) $product['id']]);
        $product['images'] = $images->fetchAll();

        $reviews = $pdo->prepare('SELECT * FROM reviews WHERE product_id = :pid AND is_approved = 1 ORDER BY created_at DESC LIMIT 20');
        $reviews->execute(['pid' => (int) $product['id']]);
        $product['reviews'] = $reviews->fetchAll();

        return $product;
    }

    public function related(int $productId, int $brandId, int $limit = 4): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT p.*, b.name AS brand_name,
                    (SELECT image_path FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image
             FROM products p
             JOIN brands b ON b.id = p.brand_id
             WHERE p.status = "active" AND p.id != :pid
             ORDER BY (p.brand_id = :bid) DESC, p.is_bestseller DESC
             LIMIT :limit'
        );
        $stmt->bindValue(':pid', $productId, PDO::PARAM_INT);
        $stmt->bindValue(':bid', $brandId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
