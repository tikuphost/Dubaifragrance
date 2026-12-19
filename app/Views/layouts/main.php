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
    <title><?= Response::escape($pageTitle ?? 'DubaiFragrance.my') ?></title>
    <meta name="description" content="<?= Response::escape($metaDescription ?? 'Authentic luxury Arabian & Dubai perfumes in Malaysia (MYR).') ?>">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="/assets/css/theme.css" rel="stylesheet">
</head>
<body class="df-body">
<div class="df-announcement text-center py-2 px-3 small">
    Complimentary Insured Peninsular Delivery on Orders Above RM250 · 100% Authentic UAE Imports
</div>
<header class="df-navbar border-bottom sticky-top">
    <div class="container py-3 d-flex align-items-center justify-content-between gap-2 gap-md-4">
        <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-outline-secondary d-lg-none" type="button" data-bs-toggle="collapse" data-bs-target="#dfMobileMenu" aria-controls="dfMobileMenu" aria-expanded="false" aria-label="Toggle navigation">
                &#9776;
            </button>
            <a href="/" class="df-brand text-decoration-none">DubaiFragrance.my</a>
        </div>
        <nav class="d-none d-lg-flex align-items-center gap-4">
            <a href="/" class="df-nav-link">Home</a>
            <div class="dropdown">
                <a href="/shop" class="df-nav-link dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Collections</a>
                <ul class="dropdown-menu border-0 shadow-sm mt-2">
                    <li><a class="dropdown-item small py-2" href="/shop">All products</a></li>
                    <li><a class="dropdown-item small py-2" href="/#our-brands">Our Brands</a></li>
                    <li><a class="dropdown-item small py-2" href="/category/for-him">Men</a></li>
                    <li><a class="dropdown-item small py-2" href="/category/for-her">Women</a></li>
                    <li><a class="dropdown-item small py-2" href="/category/bukhoor">Bukhoor</a></li>
                    <li><a class="dropdown-item small py-2" href="/category/air-freshener">Air Freshener</a></li>
                </ul>
            </div>
            <a href="/stores" class="df-nav-link">Our Stores</a>
            <a href="/about" class="df-nav-link">About Us</a>
            <div class="dropdown">
                <a href="/blog" class="df-nav-link dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Blog</a>
                <ul class="dropdown-menu border-0 shadow-sm mt-2">
                    <li><a class="dropdown-item small py-2" href="/blog">Fragrance Stories</a></li>
                    <li><a class="dropdown-item small py-2" href="/blog?topic=layering">Oud Layering Guide</a></li>
                    <li><a class="dropdown-item small py-2" href="/blog?topic=gifting">Gifting &amp; Hantaran</a></li>
                </ul>
            </div>
            <a href="/contact" class="df-nav-link">Contact</a>
        </nav>
        <div class="d-flex align-items-center gap-2 gap-sm-3">
            <?php if (Session::get('user_id')): ?>
                <a href="/account" class="df-nav-link">My Account</a>
            <?php else: ?>
                <a href="/account/login" class="df-nav-link">Sign In</a>
                <a href="/account/register" class="df-nav-link d-none d-sm-inline">Register</a>
            <?php endif; ?>
            <a href="/cart" class="btn df-btn-primary btn-sm px-3">Bag</a>
        </div>
    </div>
    <div class="collapse d-lg-none border-top bg-white" id="dfMobileMenu">
        <div class="container py-3 d-flex flex-column gap-2 small">
            <a href="/" class="df-nav-link py-1">Home</a>
            <div class="fw-semibold text-muted pt-1">Collections</div>
            <div class="ps-3 d-flex flex-column gap-1">
                <a href="/shop" class="df-nav-link py-1">All products</a>
                <a href="/#our-brands" class="df-nav-link py-1">Our Brands</a>
                <a href="/category/for-him" class="df-nav-link py-1">Men</a>
                <a href="/category/for-her" class="df-nav-link py-1">Women</a>
                <a href="/category/bukhoor" class="df-nav-link py-1">Bukhoor</a>
                <a href="/category/air-freshener" class="df-nav-link py-1">Air Freshener</a>
            </div>
            <a href="/stores" class="df-nav-link py-1">Our Stores</a>
            <a href="/about" class="df-nav-link py-1">About Us</a>
            <a href="/blog" class="df-nav-link py-1">Blog</a>
            <a href="/contact" class="df-nav-link py-1">Contact</a>
            <?php if (!Session::get('user_id')): ?>
                <div class="pt-2 border-top d-flex gap-2">
                    <a href="/account/login" class="btn btn-outline-dark btn-sm flex-fill">Sign In</a>
                    <a href="/account/register" class="btn df-btn-primary btn-sm flex-fill">Register</a>
                </div>
            <?php endif; ?>
        </div>
    </div>
</header>

<?php if ($msg = Session::pullFlash('success')): ?>
    <div class="container mt-3"><div class="alert alert-success mb-0"><?= Response::escape((string) $msg) ?></div></div>
<?php endif; ?>
<?php if ($err = Session::pullFlash('error')): ?>
    <div class="container mt-3"><div class="alert alert-danger mb-0"><?= Response::escape((string) $err) ?></div></div>
<?php endif; ?>

<main><?= $content ?></main>

<footer class="df-footer pt-5 pb-4">
    <div class="container">
        <div class="row g-4 pb-4 border-bottom border-light border-opacity-10">
            <div class="col-sm-6 col-lg-3">
                <h3 class="df-serif h4 text-champagne">DubaiFragrance.my</h3>
                <p class="small opacity-75">Curated luxury Arabian and Dubai perfumery delivered across Peninsular Malaysia, Sabah, and Sarawak with verified Billplz FPX checkout.</p>
            </div>
            <div class="col-sm-6 col-lg-3">
                <h4 class="h6 text-champagne">Shop by Category</h4>
                <ul class="list-unstyled small">
                    <li><a href="/category/for-him" class="text-reset text-decoration-none opacity-75">Men's Fragrances</a></li>
                    <li><a href="/category/for-her" class="text-reset text-decoration-none opacity-75">Women's Fragrances</a></li>
                    <li><a href="/category/unisex" class="text-reset text-decoration-none opacity-75">Unisex Extraits</a></li>
                    <li><a href="/category/oud-attar" class="text-reset text-decoration-none opacity-75">Oud &amp; Attar Oils</a></li>
                </ul>
            </div>
            <div class="col-sm-6 col-lg-3">
                <h4 class="h6 text-champagne">Client Care</h4>
                <ul class="list-unstyled small">
                    <li><a href="/shop" class="text-reset text-decoration-none opacity-75">Full Fragrance Catalogue</a></li>
                    <li><a href="/account" class="text-reset text-decoration-none opacity-75">My Account</a></li>
                    <li><a href="/cart" class="text-reset text-decoration-none opacity-75">Shopping Bag</a></li>
                    <li><a href="/sitemap.xml" class="text-reset text-decoration-none opacity-75">Sitemap</a></li>
                </ul>
            </div>
            <div class="col-sm-6 col-lg-3">
                <h4 class="h6 text-champagne">Malaysia Concierge</h4>
                <ul class="list-unstyled small opacity-75">
                    <li>Suite 18-04, Menara Prestige, Jalan Pinang, 50450 Kuala Lumpur</li>
                    <li>concierge@dubaifragrance.my</li>
                    <li>+60 3-2789 4410</li>
                    <li>Mon–Sat, 10:00 AM – 8:00 PM MYT</li>
                </ul>
            </div>
        </div>
        <div class="d-flex flex-wrap justify-content-between pt-3 small opacity-75">
            <span>&copy; <?= date('Y') ?> DubaiFragrance.my · Malaysia (MYR)</span>
            <span>Secured by Billplz Malaysia · Independent Luxury Retailer</span>
        </div>
    </div>
</footer>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" defer></script>
</body>
</html>
