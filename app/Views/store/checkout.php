<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>
<section class="container py-5">
    <h1 class="h1 mb-4">Secure Malaysia Checkout</h1>
    <div class="row g-4">
        <div class="col-lg-7">
            <form method="post" action="/checkout/place-order" class="bg-white p-4 rounded shadow-sm">
                <?= Csrf::field() ?>
                <h2 class="h4 mb-3">Contact &amp; Malaysia Delivery Address</h2>
                <div class="row g-3">
                    <div class="col-md-6"><label class="form-label small">Full Name</label><input name="customer_name" class="form-control" required></div>
                    <div class="col-md-6"><label class="form-label small">Email Address</label><input type="email" name="customer_email" class="form-control" required></div>
                    <div class="col-md-6"><label class="form-label small">Malaysia Mobile (+60 / 01x)</label><input name="customer_phone" class="form-control" placeholder="0123456789" required></div>
                    <div class="col-md-6">
                        <label class="form-label small">State</label>
                        <select name="state" class="form-select" required>
                            <?php foreach ($malaysiaStates as $st): ?>
                                <option value="<?= Response::escape($st) ?>" <?= $st === $selectedState ? 'selected' : '' ?>><?= Response::escape($st) ?></option>
                            <?php endforeach; ?>
                        </select>
                    </div>
                    <div class="col-12"><label class="form-label small">Address Line 1</label><input name="address_line_1" class="form-control" required></div>
                    <div class="col-12"><label class="form-label small">Address Line 2 (Optional)</label><input name="address_line_2" class="form-control"></div>
                    <div class="col-md-6"><label class="form-label small">City</label><input name="city" class="form-control" required></div>
                    <div class="col-md-6"><label class="form-label small">Postcode (5 digits)</label><input name="postcode" pattern="\d{5}" maxlength="5" class="form-control" required></div>
                </div>
                <button type="submit" class="btn df-btn-primary w-100 py-3 mt-4">
                    Pay <?= Product::formatMyr((float) $cart['grand_total']) ?> Securely via Billplz FPX
                </button>
            </form>
        </div>
        <div class="col-lg-5">
            <div class="bg-white p-4 rounded shadow-sm">
                <h2 class="h4 mb-3">Order Summary (MYR)</h2>
                <div class="d-flex justify-content-between mb-2"><span>Subtotal</span><span><?= Product::formatMyr((float) $cart['subtotal']) ?></span></div>
                <div class="d-flex justify-content-between mb-2"><span>Discount</span><span>-<?= Product::formatMyr((float) $cart['discount_total']) ?></span></div>
                <div class="d-flex justify-content-between mb-3"><span>Shipping (<?= Response::escape($cart['shipping']['method_name']) ?>)</span><span><?= $cart['shipping']['is_free'] ? 'FREE' : Product::formatMyr((float) $cart['shipping']['fee']) ?></span></div>
                <div class="d-flex justify-content-between border-top pt-3 h4"><span>Total</span><span><?= Product::formatMyr((float) $cart['grand_total']) ?></span></div>
            </div>
        </div>
    </div>
</section>
