<?php
declare(strict_types=1);
use App\Core\Response;
use App\Models\Product;
?>
<section class="container py-5" style="max-width:760px;">
    <div class="bg-white rounded shadow-sm p-5">
        <p class="small text-muted mb-1">Order Reference</p>
        <h1 class="h2 mb-3"><?= Response::escape($order['order_number']) ?></h1>
        <p class="mb-4">
            Order Status: <strong><?= Response::escape(strtoupper($order['order_status'])) ?></strong> ·
            Payment Status: <strong><?= Response::escape(strtoupper($order['payment_status'])) ?></strong>
        </p>
        <p class="small text-muted">Payments are confirmed exclusively upon verified Billplz server-to-server callback and signature verification.</p>
        <div class="border-top pt-3 mt-3 d-flex justify-content-between h5">
            <span>Total</span>
            <span><?= Product::formatMyr((float) $order['grand_total']) ?></span>
        </div>
    </div>
</section>
