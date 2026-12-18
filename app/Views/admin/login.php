<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Core\Session;
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Admin Sign In — DubaiFragrance.my</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="d-flex align-items-center justify-content-center min-vh-100" style="background:#2B080D;">
<form method="post" action="/admin/login" class="bg-white p-4 p-md-5 rounded shadow" style="width:100%; max-width:420px;">
    <?= Csrf::field() ?>
    <h1 class="h3 mb-1" style="color:#4B111B;">DubaiFragrance.my</h1>
    <p class="small text-muted mb-4">Protected Administrative Console</p>
    <?php if ($err = Session::pullFlash('error')): ?>
        <div class="alert alert-danger py-2 small"><?= Response::escape((string) $err) ?></div>
    <?php endif; ?>
    <div class="mb-3"><label class="form-label small">Admin Email</label><input type="email" name="email" class="form-control" required></div>
    <div class="mb-4"><label class="form-label small">Password</label><input type="password" name="password" class="form-control" required></div>
    <button class="btn w-100 py-2 text-white" style="background:#4B111B;">Sign In</button>
</form>
</body>
</html>
