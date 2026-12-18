<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>
<section class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h2 mb-0">Welcome, <?= Response::escape((string) ($user['full_name'] ?? 'Client')) ?></h1>
        <form method="post" action="/account/logout"><?= Csrf::field() ?><button class="btn btn-outline-dark btn-sm">Sign Out</button></form>
    </div>
    <div class="bg-white p-4 rounded shadow-sm">
        <h2 class="h4 mb-3">Order History</h2>
        <?php if (empty($orders)): ?>
            <p class="text-muted mb-0">No orders placed yet.</p>
        <?php else: ?>
            <?php foreach ($orders as $o): ?>
                <div class="d-flex justify-content-between border-bottom py-2">
                    <span><strong><?= Response::escape($o['order_number']) ?></strong> · <?= Response::escape($o['order_status']) ?></span>
                    <span><?= Product::formatMyr((float) $o['grand_total']) ?></span>
                </div>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</section>
