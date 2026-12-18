<?php
declare(strict_types=1);
use App\Core\Csrf;
use App\Core\Response;
use App\Models\Product;
?>

<!-- 1. Full-Width Hero Banner -->
<section class="py-5 w-100" style="background: linear-gradient(125deg, #2B080D 0%, #4B111B 65%, #2B080D 100%); color: #FFF7EF;">
    <div class="container py-lg-5">
        <div class="row align-items-center py-4">
            <div class="col-lg-7">
                <p class="small text-champagne mb-2">Curated Dubai Perfumery · Malaysia (MYR)</p>
                <h1 class="display-3 fw-semibold mb-3">Desert Rose Amber &amp; Spice</h1>
                <p class="lead opacity-75 mb-4">Authentic UAE Eau de Parfum, Extrait de Parfum, and royal oud flacons delivered nationwide across Malaysia with verified Billplz FPX checkout.</p>
                <a href="/shop" class="btn df-btn-gold px-4 py-2 me-2">Explore Collection</a>
                <a href="/category/oud-attar" class="btn btn-outline-light px-4 py-2">Shop Oud</a>
            </div>
        </div>
    </div>
</section>

<!-- 2. Best Sellers (4-column premium product cards) -->
<section class="container py-5">
    <div class="d-flex justify-content-between align-items-end mb-4">
        <div>
            <p class="small text-muted mb-1">Most Coveted Signatures</p>
            <h2 class="h1 mb-0">Best Sellers</h2>
        </div>
        <a href="/shop?sort=bestsellers" class="df-nav-link">View All &rarr;</a>
    </div>
    <div class="row g-4">
        <?php foreach (array_slice($bestsellers, 0, 4) as $p): ?>
            <div class="col-sm-6 col-lg-3">
                <div class="card border-0 h-100 bg-white shadow-sm">
                    <div class="card-body d-flex flex-column p-4">
                        <div class="small text-muted mb-1"><?= Response::escape($p['brand_name']) ?> · <?= Response::escape($p['concentration']) ?></div>
                        <h3 class="h5 mb-2"><a href="/product/<?= Response::escape($p['slug']) ?>" class="text-decoration-none text-dark"><?= Response::escape($p['name']) ?></a></h3>
                        <p class="fw-semibold mb-3" style="color:#4B111B;"><?= Product::formatMyr(Product::effectivePrice($p)) ?></p>
                        <form method="post" action="/cart/add" class="mt-auto">
                            <?= Csrf::field() ?>
                            <input type="hidden" name="product_id" value="<?= (int) $p['id'] ?>">
                            <button type="submit" class="btn df-btn-primary btn-sm w-100">Add to Bag</button>
                        </form>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</section>

<!-- 3. New Arrivals (Product Carousel) -->
<section class="bg-white border-top border-bottom py-5">
    <div class="container">
        <div class="d-flex justify-content-between align-items-end mb-4">
            <div>
                <p class="small text-muted mb-1">Fresh from Dubai Ateliers</p>
                <h2 class="h1 mb-0">New Arrivals</h2>
            </div>
            <a href="/shop?sort=newest" class="df-nav-link">Discover All &rarr;</a>
        </div>
        <div class="d-flex gap-4 overflow-auto pb-2">
            <?php foreach ($newArrivals as $p): ?>
                <div class="card border shadow-sm flex-shrink-0" style="width: 280px;">
                    <div class="card-body d-flex flex-column p-4">
                        <div class="small text-muted mb-1"><?= Response::escape($p['brand_name']) ?></div>
                        <h3 class="h5 mb-2"><a href="/product/<?= Response::escape($p['slug']) ?>" class="text-decoration-none text-dark"><?= Response::escape($p['name']) ?></a></h3>
                        <p class="fw-semibold mb-3" style="color:#4B111B;"><?= Product::formatMyr(Product::effectivePrice($p)) ?></p>
                        <form method="post" action="/cart/add" class="mt-auto">
                            <?= Csrf::field() ?>
                            <input type="hidden" name="product_id" value="<?= (int) $p['id'] ?>">
                            <button type="submit" class="btn df-btn-primary btn-sm w-100">Add to Bag</button>
                        </form>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<!-- 4. Shop by Category (Men's, Women's, Unisex, Oud) -->
<section class="container py-5">
    <div class="text-center mb-4">
        <p class="small text-muted mb-1">Curated Olfactory Families</p>
        <h2 class="h1">Shop by Category</h2>
    </div>
    <div class="row g-4">
        <?php
        $catCards = [
            ['slug' => 'for-him', 'title' => "Men's", 'desc' => 'Smoked oud, saffron & cedar'],
            ['slug' => 'for-her', 'title' => "Women's", 'desc' => 'Damascus rose, peony & musk'],
            ['slug' => 'unisex', 'title' => 'Unisex', 'desc' => 'Golden amber, praline & spice'],
            ['slug' => 'oud-attar', 'title' => 'Oud', 'desc' => 'Royal balsam & pure Gulf attars'],
        ];
        foreach ($catCards as $card): ?>
            <div class="col-sm-6 col-lg-3">
                <a href="/category/<?= Response::escape($card['slug']) ?>" class="card border-0 text-decoration-none h-100 p-4 text-white" style="background:#2B080D;">
                    <h3 class="h3 text-champagne mb-2"><?= Response::escape($card['title']) ?></h3>
                    <p class="small opacity-75 mb-0"><?= Response::escape($card['desc']) ?></p>
                </a>
            </div>
        <?php endforeach; ?>
    </div>
</section>

<!-- 5. Our Brands (Centered Borderless Monochrome Logo Carousel) -->
<section id="our-brands" class="bg-white border-top border-bottom py-5">
    <div class="container">
        <h2 class="h1 text-center mb-5">Our Brands</h2>
        <div class="d-flex align-items-center justify-content-start justify-content-lg-center gap-5 overflow-auto pb-2 px-3">
            <?php foreach ($brands as $b): ?>
                <a href="/brand/<?= Response::escape($b['slug']) ?>" class="text-decoration-none text-center flex-shrink-0 px-3 py-2 text-secondary" style="min-width:140px; opacity:0.75;">
                    <div class="df-serif h4 mb-0 text-uppercase" style="letter-spacing:0.14em;"><?= Response::escape($b['name']) ?></div>
                    <div class="text-uppercase" style="font-size:0.62rem; letter-spacing:0.25em;"><?= Response::escape($b['origin_country']) ?></div>
                </a>
            <?php endforeach; ?>
        </div>
    </div>
</section>

<!-- 6. Fragrance Stories -->
<section class="container py-5">
    <h2 class="h1 mb-4">Fragrance Stories</h2>
    <div class="row g-4">
        <div class="col-md-4"><div class="card border-0 shadow-sm h-100 p-4"><div class="small text-muted mb-1">Layering Ritual</div><h3 class="h4">Wearing Oud &amp; Saffron in Malaysia’s Warmth</h3><p class="small text-muted mb-0">How slow-macerated Arabian extraits anchor effortlessly on warm skin from morning to night.</p></div></div>
        <div class="col-md-4"><div class="card border-0 shadow-sm h-100 p-4"><div class="small text-muted mb-1">House Spotlight</div><h3 class="h4">Dubai’s Modern Gourmand &amp; Rose Renaissance</h3><p class="small text-muted mb-0">Ceylon cinnamon, Taif rosewater, and caramelized amber shaping contemporary Gulf perfumery.</p></div></div>
        <div class="col-md-4"><div class="card border-0 shadow-sm h-100 p-4"><div class="small text-muted mb-1">Gifting Edit</div><h3 class="h4">Sculptural Flacons for Festive &amp; Hantaran Gifting</h3><p class="small text-muted mb-0">Curated crystal presentation flacons delivered nationwide with complimentary ribbon wrapping.</p></div></div>
    </div>
</section>

<!-- 7. Customer Reviews -->
<section class="bg-white border-top border-bottom py-5">
    <div class="container">
        <h2 class="h1 text-center mb-4">Customer Reviews</h2>
        <div class="row g-4">
            <div class="col-md-4"><div class="p-4 rounded h-100" style="background:#FFF7EF;"><p class="small">“Delivered to KL within 24 hours in velvet packaging. Authentic projection that lasted all evening.”</p><strong class="small">Nurul Aisyah · Kuala Lumpur</strong></div></div>
            <div class="col-md-4"><div class="p-4 rounded h-100" style="background:#FFF7EF;"><p class="small">“Smooth Billplz FPX checkout and verified UAE batch codes. Genuine Cambodian oud quality.”</p><strong class="small">Daniel Tan · Penang</strong></div></div>
            <div class="col-md-4"><div class="p-4 rounded h-100" style="background:#FFF7EF;"><p class="small">“Arrived in Kota Kinabalu in three working days completely intact. Heirloom-grade bottle.”</p><strong class="small">Farah Nadia · Sabah</strong></div></div>
        </div>
    </div>
</section>

<!-- 8. Promotional Banners -->
<section class="container py-5">
    <div class="row g-4">
        <div class="col-lg-7">
            <div class="p-5 rounded text-white h-100" style="background:#4B111B;">
                <p class="small text-champagne mb-1">Exclusive Privilege · Code DUBAI25</p>
                <h2 class="h1 mb-2">RM25 Instant Rebate Above RM300</h2>
                <p class="small opacity-75 mb-4">Includes complimentary insured courier delivery across Peninsular Malaysia.</p>
                <a href="/shop" class="btn df-btn-gold btn-sm px-4">Shop Reserve Collection</a>
            </div>
        </div>
        <div class="col-lg-5">
            <div class="p-5 rounded h-100" style="background:#EBC3BB;">
                <p class="small mb-1" style="color:#4B111B;">Curated Discovery Coffrets</p>
                <h3 class="h2 mb-2" style="color:#2B080D;">Atelier 4 × 15ml Travel Set</h3>
                <p class="small mb-4">Experience four signature Dubai extraits in a luxury velvet case for RM169.00.</p>
                <a href="/category/travel-sets" class="btn df-btn-primary btn-sm px-4">Explore Travel Sets</a>
            </div>
        </div>
    </div>
</section>

<!-- 9. Brand Philosophy -->
<section class="container pb-5">
    <div class="bg-white rounded shadow-sm p-5">
        <h2 class="h1 mb-4">Quality, Authenticity &amp; Luxury</h2>
        <div class="row g-4">
            <div class="col-md-4"><h3 class="h4">01. Quality</h3><p class="small text-muted mb-0">High-oil-concentration extraits and attars selected for lasting presence in Malaysia’s climate.</p></div>
            <div class="col-md-4"><h3 class="h4">02. Authenticity</h3><p class="small text-muted mb-0">Authorized UAE imports with intact factory seals and verifiable batch codes.</p></div>
            <div class="col-md-4"><h3 class="h4">03. Luxury</h3><p class="small text-muted mb-0">Museum-grade crystal bottles, velvet presentation, and insured nationwide courier service.</p></div>
        </div>
    </div>
</section>

<!-- 10. Newsletter -->
<section id="newsletter" class="py-5 text-white text-center" style="background:#4B111B;">
    <div class="container" style="max-width:640px;">
        <p class="small text-champagne mb-1">DubaiFragrance.my Private List</p>
        <h2 class="h1 mb-2">Receive Early Access to Limited Dubai Releases</h2>
        <p class="small opacity-75 mb-4">Join Malaysian collectors for private batch alerts and 10% off your first order (WELCOME10).</p>
        <form method="post" action="/newsletter/subscribe" class="d-flex gap-2 justify-content-center">
            <?= Csrf::field() ?>
            <input type="email" name="email" class="form-control" placeholder="Your email address" required>
            <button type="submit" class="btn df-btn-gold px-4 text-nowrap">Join Private List</button>
        </form>
    </div>
</section>
