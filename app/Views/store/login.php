<?php
declare(strict_types=1);
use App\Core\Csrf;
?>
<section class="container py-5" style="max-width:460px;">
    <form method="post" action="/account/login" class="bg-white p-4 rounded shadow-sm">
        <?= Csrf::field() ?>
        <h1 class="h2 mb-3">Client Sign In</h1>
        <div class="mb-3"><label class="form-label small">Email</label><input type="email" name="email" class="form-control" required></div>
        <div class="mb-3"><label class="form-label small">Password</label><input type="password" name="password" class="form-control" required></div>
        <button class="btn df-btn-primary w-100 py-2">Sign In</button>
        <p class="small text-center mt-3 mb-0">New client? <a href="/account/register">Create account</a></p>
    </form>
</section>
