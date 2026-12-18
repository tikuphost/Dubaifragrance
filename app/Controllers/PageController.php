<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;

/**
 * Informational Storefront Pages: Our Stores, About Us, Blog, and Contact.
 */
final class PageController
{
    public function stores(): void
    {
        Response::view('store/home', [
            'pageTitle' => 'Our Stores — DubaiFragrance.my Malaysia',
            'bestsellers' => [],
            'newArrivals' => [],
            'categories' => [],
            'brands' => [],
            'banners' => [],
        ]);
    }

    public function about(): void
    {
        Response::view('store/home', [
            'pageTitle' => 'About Us — DubaiFragrance.my',
            'bestsellers' => [],
            'newArrivals' => [],
            'categories' => [],
            'brands' => [],
            'banners' => [],
        ]);
    }

    public function blog(): void
    {
        Response::view('store/home', [
            'pageTitle' => 'Fragrance Journal & Blog — DubaiFragrance.my',
            'bestsellers' => [],
            'newArrivals' => [],
            'categories' => [],
            'brands' => [],
            'banners' => [],
        ]);
    }

    public function contact(): void
    {
        Response::view('store/home', [
            'pageTitle' => 'Contact Us — DubaiFragrance.my Malaysia',
            'bestsellers' => [],
            'newArrivals' => [],
            'categories' => [],
            'brands' => [],
            'banners' => [],
        ]);
    }

    public function submitContact(Request $request): void
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        if (!Validator::email($email)) {
            Session::flash('error', 'Please enter a valid email address.');
            Response::redirect('/contact');
        }
        Session::flash('success', 'Thank you for contacting DubaiFragrance.my. Our Kuala Lumpur concierge will reply shortly.');
        Response::redirect('/contact');
    }
}
