<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Database;
use App\Core\Validator;
use PDO;

/**
 * Authorized Product Catalogue CSV Import Service.
 *
 * Designed strictly for merchant-authorized supplier/Elarab catalogue CSV exports
 * and local licensed imagery. Does NOT scrape third-party websites or protected assets.
 */
final class CatalogueImportService
{
    /**
     * Expected CSV headers:
     * sku,name,brand,category,concentration,gender,size_label,regular_price_myr,sale_price_myr,stock_quantity,top_notes,heart_notes,base_notes,short_description,image_path,source_reference
     *
     * @return array{imported:int, updated:int, skipped:int, errors:array<int, string>}
     */
    public function importCsv(string $csvFilePath, int $adminId): array
    {
        $handle = fopen($csvFilePath, 'rb');
        if ($handle === false) {
            return ['imported' => 0, 'updated' => 0, 'skipped' => 0, 'errors' => ['Unable to open CSV file.']];
        }

        $headers = fgetcsv($handle);
        if (!is_array($headers)) {
            fclose($handle);
            return ['imported' => 0, 'updated' => 0, 'skipped' => 0, 'errors' => ['CSV file is empty.']];
        }

        $headers = array_map(static fn ($h): string => strtolower(trim((string) $h)), $headers);
        $imported = 0;
        $updated = 0;
        $skipped = 0;
        $errors = [];
        $line = 1;

        Database::transaction(function (PDO $pdo) use ($handle, $headers, $adminId, &$imported, &$updated, &$skipped, &$errors, &$line): void {
            while (($row = fgetcsv($handle)) !== false) {
                $line++;
                if (count($row) !== count($headers)) {
                    $skipped++;
                    $errors[] = "Line {$line}: column count mismatch.";
                    continue;
                }
                $data = array_combine($headers, $row);
                $sku = trim((string) ($data['sku'] ?? ''));
                $name = trim((string) ($data['name'] ?? ''));
                $brandName = trim((string) ($data['brand'] ?? ''));
                $price = (float) ($data['regular_price_myr'] ?? 0);

                if ($sku === '' || $name === '' || $brandName === '' || $price <= 0) {
                    $skipped++;
                    $errors[] = "Line {$line}: missing required sku, name, brand, or valid MYR price.";
                    continue;
                }

                $brandId = $this->resolveOrCreateBrand($pdo, $brandName);
                $salePrice = isset($data['sale_price_myr']) && trim((string) $data['sale_price_myr']) !== ''
                    ? (float) $data['sale_price_myr']
                    : null;
                $stock = max(0, (int) ($data['stock_quantity'] ?? 0));
                $gender = in_array($data['gender'] ?? 'unisex', ['for_her', 'for_him', 'unisex'], true)
                    ? (string) $data['gender']
                    : 'unisex';

                $existing = $pdo->prepare('SELECT id, stock_quantity FROM products WHERE sku = :sku LIMIT 1');
                $existing->execute(['sku' => $sku]);
                $found = $existing->fetch();

                if ($found) {
                    $pdo->prepare(
                        'UPDATE products
                         SET brand_id = :brand_id, name = :name, regular_price = :rp, sale_price = :sp,
                             stock_quantity = :stock, top_notes = :tn, heart_notes = :hn, base_notes = :bn,
                             short_description = :sd, source_reference = :ref
                         WHERE id = :id'
                    )->execute([
                        'brand_id' => $brandId,
                        'name' => $name,
                        'rp' => $price,
                        'sp' => $salePrice,
                        'stock' => $stock,
                        'tn' => trim((string) ($data['top_notes'] ?? '')),
                        'hn' => trim((string) ($data['heart_notes'] ?? '')),
                        'bn' => trim((string) ($data['base_notes'] ?? '')),
                        'sd' => trim((string) ($data['short_description'] ?? '')),
                        'ref' => trim((string) ($data['source_reference'] ?? 'authorized_csv')),
                        'id' => (int) $found['id'],
                    ]);
                    $productId = (int) $found['id'];
                    $updated++;
                } else {
                    $slug = Validator::slug($name . '-' . $sku);
                    $pdo->prepare(
                        'INSERT INTO products
                         (brand_id, name, slug, sku, concentration, gender, short_description, top_notes, heart_notes, base_notes, regular_price, sale_price, stock_quantity, source_reference, status)
                         VALUES (:bid, :name, :slug, :sku, :conc, :gender, :sd, :tn, :hn, :bn, :rp, :sp, :stock, :ref, "active")'
                    )->execute([
                        'bid' => $brandId,
                        'name' => $name,
                        'slug' => $slug,
                        'sku' => $sku,
                        'conc' => trim((string) ($data['concentration'] ?? 'Eau de Parfum')),
                        'gender' => $gender,
                        'sd' => trim((string) ($data['short_description'] ?? '')),
                        'tn' => trim((string) ($data['top_notes'] ?? '')),
                        'hn' => trim((string) ($data['heart_notes'] ?? '')),
                        'bn' => trim((string) ($data['base_notes'] ?? '')),
                        'rp' => $price,
                        'sp' => $salePrice,
                        'stock' => $stock,
                        'ref' => trim((string) ($data['source_reference'] ?? 'authorized_csv')),
                    ]);
                    $productId = (int) $pdo->lastInsertId();
                    $imported++;
                }

                // Only map local authorized /uploads/ paths; reject unverified external hotlinks
                $imgPath = trim((string) ($data['image_path'] ?? ''));
                if ($imgPath !== '' && str_starts_with($imgPath, '/uploads/')) {
                    $pdo->prepare(
                        'INSERT IGNORE INTO product_images (product_id, image_path, alt_text, is_primary)
                         VALUES (:pid, :path, :alt, 1)'
                    )->execute(['pid' => $productId, 'path' => $imgPath, 'alt' => $name]);
                }

                $pdo->prepare(
                    'INSERT INTO inventory_movements (product_id, admin_id, movement_type, quantity_delta, stock_before, stock_after, notes)
                     VALUES (:pid, :aid, "import", :delta, :before, :after, "Authorized catalogue CSV import")'
                )->execute([
                    'pid' => $productId,
                    'aid' => $adminId,
                    'delta' => $stock - (int) ($found['stock_quantity'] ?? 0),
                    'before' => (int) ($found['stock_quantity'] ?? 0),
                    'after' => $stock,
                ]);
            }
        });

        fclose($handle);
        return compact('imported', 'updated', 'skipped', 'errors');
    }

    private function resolveOrCreateBrand(PDO $pdo, string $brandName): int
    {
        $slug = Validator::slug($brandName);
        $stmt = $pdo->prepare('SELECT id FROM brands WHERE slug = :slug LIMIT 1');
        $stmt->execute(['slug' => $slug]);
        $id = $stmt->fetchColumn();
        if ($id) {
            return (int) $id;
        }
        $pdo->prepare('INSERT INTO brands (name, slug, origin_country, is_active) VALUES (:name, :slug, "UAE", 1)')
            ->execute(['name' => $brandName, 'slug' => $slug]);
        return (int) $pdo->lastInsertId();
    }
}
