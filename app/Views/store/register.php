<?php
declare(strict_types=1);
use App\Core\Csrf;
?>
<section class="container py-5" style="max-width:480px;">
    <form method="post" action="/account/register" class="bg-white p-4 rounded shadow-sm">
        <?= Csrf::field() ?>
        <h1 class="h2 mb-3">Create Client Account</h1>
        <div class="mb-3"><label class="form-label small">Full Name</label><input name="full_name" class="form-control" required></div>
        <div class="mb-3"><label class="form-label small">Email</label><input type="email" name="email" class="form-control" required></div>
        <div class="mb-3"><label class="form-label small">Malaysia Phone</label><input name="phone" class="form-control"></div>
        <div class="mb-3"><label class="form-label small">Password (10+ chars, upper/lower/number)</label><input type="password" name="password" minlength="10" class="form-control" required></div>
        <button class="btn df-btn-primary w-100 py-2">Register</button>
    </form>
</section>
