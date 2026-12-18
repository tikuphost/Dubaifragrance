<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>
<section class="container py-5">
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
            <h1 class="h1 mb-1">Luxury Fragrance Catalogue</h1>
            <p class="text-muted mb-0">Showing <?= count($catalog['items']) ?> of <?= (int) $catalog['total'] ?> authentic Arabian perfumes</p>
        </div>
        <form method="get" action="/shop" class="d-flex flex-wrap gap-2">
            <input type="text" name="q" value="<?= Response::escape((string) ($filters['q'] ?? '')) ?>" class="form-control form-control-sm" placeholder="Search perfume or notes..." style="width:220px;">
            <select name="sort" class="form-select form-select-sm" style="width:170px;" onchange="this.form.submit()">
                <option value="featured" <?= ($filters['sort'] ?? '') === 'featured' ? 'selected' : '' ?>>Featured</option>
                <option value="bestsellers" <?= ($filters['sort'] ?? '') === 'bestsellers' ? 'selected' : '' ?>>Bestsellers</option>
                <option value="newest" <?= ($filters['sort'] ?? '') === 'newest' ? 'selected' : '' ?>>New Arrivals</option>
                <option value="price_asc" <?= ($filters['sort'] ?? '') === 'price_asc' ? 'selected' : '' ?>>Price: Low to High</option>
                <option value="price_desc" <?= ($filters['sort'] ?? '') === 'price_desc' ? 'selected' : '' ?>>Price: High to Low</option>
            </select>
            <button type="submit" class="btn df-btn-primary btn-sm px-3">Filter</button>
        </form>
    </div>

    <div class="row g-4">
        <?php foreach ($catalog['items'] as $p): ?>
            <div class="col-md-6 col-lg-3">
                <div class="card border-0 shadow-sm h-100 bg-white">
                    <div class="card-body d-flex flex-column p-4">
                        <div class="small text-muted text-uppercase mb-1"><?= Response::escape($p['brand_name']) ?> · <?= Response::escape($p['concentration']) ?></div>
                        <h2 class="h5 mb-3"><a href="/product/<?= Response::escape($p['slug']) ?>" class="text-decoration-none text-dark"><?= Response::escape($p['name']) ?></a></h2>
                        <div class="mt-auto pt-3 border-top">
                            <div class="fw-semibold mb-2" style="color:#4B111B;"><?= Product::formatMyr(Product::effectivePrice($p)) ?></div>
                            <form method="post" action="/cart/add">
                                <?= Csrf::field() ?>
                                <input type="hidden" name="product_id" value="<?= (int) $p['id'] ?>">
                                <button class="btn df-btn-primary btn-sm w-100" <?= (int) $p['stock_quantity'] <= 0 ? 'disabled' : '' ?>>
                                    <?= (int) $p['stock_quantity'] > 0 ? 'Add to Bag' : 'Out of Stock' ?>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</section>
