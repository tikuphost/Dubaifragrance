<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>
<section class="container py-5" style="max-width: 960px;">
    <h1 class="h1 mb-4">Your Fragrance Bag</h1>
    <?php if (empty($cart['items'])): ?>
        <div class="bg-white p-5 text-center rounded shadow-sm">
            <p class="mb-3">Your bag is currently empty.</p>
            <a href="/shop" class="btn df-btn-primary">Browse Collection</a>
        </div>
    <?php else: ?>
        <div class="bg-white rounded shadow-sm p-4 mb-4">
            <?php foreach ($cart['items'] as $item): ?>
                <div class="d-flex justify-content-between align-items-center py-3 border-bottom">
                    <div>
                        <div class="small text-muted"><?= Response::escape($item['brand_name']) ?></div>
                        <div class="fw-semibold"><?= Response::escape($item['product_name']) ?> <?= $item['size_label'] ? '(' . Response::escape($item['size_label']) . ')' : '' ?></div>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                        <form method="post" action="/cart/update" class="d-flex gap-2">
                            <?= Csrf::field() ?>
                            <input type="hidden" name="item_id" value="<?= (int) $item['id'] ?>">
                            <input type="number" name="quantity" value="<?= (int) $item['quantity'] ?>" min="0" max="20" class="form-control form-control-sm" style="width:70px;">
                            <button class="btn btn-outline-dark btn-sm">Update</button>
                        </form>
                        <div class="fw-semibold"><?= Product::formatMyr((float) $item['line_total']) ?></div>
                    </div>
                </div>
            <?php endforeach; ?>
            <div class="d-flex justify-content-between pt-4 align-items-center">
                <div class="h4 mb-0">Subtotal: <?= Product::formatMyr((float) $cart['subtotal']) ?></div>
                <a href="/checkout" class="btn df-btn-primary px-4 py-2">Proceed to Checkout</a>
            </div>
        </div>
    <?php endif; ?>
</section>
