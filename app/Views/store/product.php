<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
$price = Product::effectivePrice($product);
?>
<section class="container py-5">
    <script type="application/ld+json">
    <?= json_encode([
        '@context' => 'https://schema.org',
        '@type' => 'Product',
        'name' => $product['name'],
        'sku' => $product['sku'],
        'brand' => ['@type' => 'Brand', 'name' => $product['brand_name']],
        'description' => $product['short_description'],
        'offers' => [
            '@type' => 'Offer',
            'priceCurrency' => 'MYR',
            'price' => number_format($price, 2, '.', ''),
            'availability' => (int) $product['stock_quantity'] > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        ],
    ], JSON_UNESCAPED_SLASHES) ?>
    </script>
    <div class="row g-5">
        <div class="col-lg-6">
            <div class="bg-white rounded p-4 shadow-sm text-center">
                <?php if (!empty($product['images'][0]['image_path'])): ?>
                    <img src="<?= Response::escape($product['images'][0]['image_path']) ?>" alt="<?= Response::escape($product['name']) ?>" class="img-fluid rounded">
                <?php else: ?>
                    <div class="py-5 text-muted"><?= Response::escape($product['brand_name']) ?> · <?= Response::escape($product['name']) ?></div>
                <?php endif; ?>
            </div>
        </div>
        <div class="col-lg-6">
            <p class="small text-muted mb-1"><?= Response::escape($product['brand_name']) ?> · <?= Response::escape($product['concentration']) ?> · SKU <?= Response::escape($product['sku']) ?></p>
            <h1 class="display-5 mb-2"><?= Response::escape($product['name']) ?></h1>
            <div class="h3 fw-semibold mb-3" style="color:#4B111B;"><?= Product::formatMyr($price) ?></div>
            <p class="mb-4"><?= Response::escape((string) $product['description']) ?></p>

            <div class="border-top border-bottom py-3 mb-4 small">
                <div><strong>Top Notes:</strong> <?= Response::escape((string) $product['top_notes']) ?></div>
                <div><strong>Heart Notes:</strong> <?= Response::escape((string) $product['heart_notes']) ?></div>
                <div><strong>Base Notes:</strong> <?= Response::escape((string) $product['base_notes']) ?></div>
            </div>

            <form method="post" action="/cart/add">
                <?= Csrf::field() ?>
                <input type="hidden" name="product_id" value="<?= (int) $product['id'] ?>">
                <?php if (!empty($product['variants'])): ?>
                    <div class="mb-3">
                        <label class="form-label small fw-semibold">Select Size</label>
                        <select name="variant_id" class="form-select">
                            <?php foreach ($product['variants'] as $v): ?>
                                <option value="<?= (int) $v['id'] ?>">
                                    <?= Response::escape($v['size_label']) ?> — <?= Product::formatMyr(Product::effectivePrice($v)) ?> (<?= (int) $v['stock_quantity'] ?> in stock)
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                <?php endif; ?>
                <div class="d-flex gap-3">
                    <input type="number" name="quantity" value="1" min="1" max="10" class="form-control" style="width:90px;">
                    <button type="submit" class="btn df-btn-primary px-5 flex-grow-1">Add to Bag</button>
                </div>
            </form>
        </div>
    </div>
</section>
