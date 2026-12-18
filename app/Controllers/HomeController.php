<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;

final class HomeController
{
    public function index(Request $request): void
    {
        $pdo = Database::connection();

        $bestsellers = $pdo->query(
            'SELECT p.*, b.name AS brand_name,
                    (SELECT image_path FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC LIMIT 1) AS primary_image
             FROM products p JOIN brands b ON b.id = p.brand_id
             WHERE p.status = "active" AND p.is_bestseller = 1
             ORDER BY p.created_at DESC LIMIT 8'
        )->fetchAll();

        $newArrivals = $pdo->query(
            'SELECT p.*, b.name AS brand_name,
                    (SELECT image_path FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC LIMIT 1) AS primary_image
             FROM products p JOIN brands b ON b.id = p.brand_id
             WHERE p.status = "active" AND p.is_new_arrival = 1
             ORDER BY p.created_at DESC LIMIT 8'
        )->fetchAll();

        $categories = $pdo->query('SELECT * FROM categories WHERE is_active = 1 AND is_featured = 1 ORDER BY sort_order ASC LIMIT 4')->fetchAll();
        $brands = $pdo->query('SELECT * FROM brands WHERE is_active = 1 AND is_featured = 1 ORDER BY sort_order ASC LIMIT 8')->fetchAll();
        $banners = $pdo->query('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC')->fetchAll();

        Response::view('store/home', [
            'pageTitle' => 'DubaiFragrance.my — Authentic Luxury Arabian Perfumes Malaysia',
            'metaDescription' => 'Shop authentic Dubai and Middle Eastern Eau de Parfum, Extrait de Parfum, and Oud collections in Malaysia (MYR) with Billplz FPX checkout.',
            'bestsellers' => $bestsellers,
            'newArrivals' => $newArrivals,
            'categories' => $categories,
            'brands' => $brands,
            'banners' => $banners,
        ]);
    }

    public function subscribeNewsletter(Request $request): void
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        if (!Validator::email($email)) {
            Session::flash('error', 'Please enter a valid email address.');
            Response::redirect('/#newsletter');
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO newsletter_subscribers (email, status, source) VALUES (:email, "subscribed", "footer")
             ON DUPLICATE KEY UPDATE status = "subscribed", unsubscribed_at = NULL'
        );
        $stmt->execute(['email' => $email]);
        Session::flash('success', 'Welcome to DubaiFragrance.my Private List. Your first-order code is WELCOME10.');
        Response::redirect('/#newsletter');
    }
}
