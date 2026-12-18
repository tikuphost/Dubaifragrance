<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= Response::escape($pageTitle ?? 'Admin — DubaiFragrance.my') ?></title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body style="background:#FFF7EF; color:#28201F;">
<div class="d-flex min-vh-100">
    <aside class="p-4 text-white" style="width:260px; background:#2B080D;">
        <h1 class="h4 mb-4" style="color:#E5C18A;">DubaiFragrance.my</h1>
        <nav class="nav flex-column gap-2 small">
            <a class="nav-link text-white" href="/admin">Dashboard Overview</a>
            <a class="nav-link text-white-50" href="/admin/products">Products &amp; Inventory</a>
            <a class="nav-link text-white-50" href="/admin/orders">Orders &amp; Fulfillment</a>
            <a class="nav-link text-white-50" href="/admin/payments">Billplz Transactions</a>
            <a class="nav-link text-white-50" href="/admin/audit-logs">Audit &amp; Security Logs</a>
        </nav>
        <form method="post" action="/admin/logout" class="mt-5">
            <?= Csrf::field() ?>
            <button class="btn btn-outline-light btn-sm w-100">Sign Out</button>
        </form>
    </aside>
    <main class="flex-grow-1 p-4 p-lg-5">
        <h2 class="h3 mb-4">Executive Store Summary (MYR)</h2>
        <div class="row g-3 mb-4">
            <div class="col-md-3"><div class="card border-0 shadow-sm p-3"><div class="small text-muted">Confirmed Revenue</div><div class="h4 mb-0"><?= Product::formatMyr((float) $kpis['revenue_myr']) ?></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm p-3"><div class="small text-muted">Total Orders</div><div class="h4 mb-0"><?= (int) $kpis['orders_count'] ?></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm p-3"><div class="small text-muted">Registered Customers</div><div class="h4 mb-0"><?= (int) $kpis['customers_count'] ?></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm p-3"><div class="small text-muted">Low-Stock Alerts</div><div class="h4 mb-0 text-danger"><?= (int) $kpis['low_stock_count'] ?></div></div></div>
        </div>
        <div class="card border-0 shadow-sm p-4 mb-4">
            <h3 class="h5 mb-3">Authorized Catalogue CSV Import</h3>
            <form method="post" action="/admin/catalogue/import" enctype="multipart/form-data" class="d-flex gap-3 align-items-center">
                <?= Csrf::field() ?>
                <input type="file" name="catalogue_csv" accept=".csv" class="form-control" required>
                <button type="submit" class="btn btn-dark text-nowrap">Import CSV</button>
            </form>
        </div>
    </main>
</div>
</body>
</html>
