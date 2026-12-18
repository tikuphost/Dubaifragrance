<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Services\CartService;

final class CartController
{
    public function index(Request $request): void
    {
        $cart = (new CartService())->getSummary();
        Response::view('store/cart', [
            'pageTitle' => 'Your Fragrance Bag — DubaiFragrance.my',
            'cart' => $cart,
        ]);
    }

    public function add(Request $request): void
    {
        $productId = (int) $request->input('product_id', 0);
        $variantIdRaw = $request->input('variant_id');
        $variantId = ($variantIdRaw !== null && $variantIdRaw !== '') ? (int) $variantIdRaw : null;
        $qty = max(1, (int) $request->input('quantity', 1));

        $result = (new CartService())->addItem($productId, $variantId, $qty);
        if ($request->isAjax()) {
            Response::json($result, $result['ok'] ? 200 : 422);
        }
        Session::flash($result['ok'] ? 'success' : 'error', $result['ok'] ? 'Added to your fragrance bag.' : $result['message']);
        Response::redirect('/cart');
    }

    public function update(Request $request): void
    {
        $itemId = (int) $request->input('item_id', 0);
        $qty = max(0, min(20, (int) $request->input('quantity', 1)));
        $cartId = (new CartService())->getOrCreateCartId();
        $pdo = Database::connection();

        if ($qty === 0) {
            $pdo->prepare('DELETE FROM cart_items WHERE id = :id AND cart_id = :cid')
                ->execute(['id' => $itemId, 'cid' => $cartId]);
        } else {
            $pdo->prepare('UPDATE cart_items SET quantity = :qty WHERE id = :id AND cart_id = :cid')
                ->execute(['qty' => $qty, 'id' => $itemId, 'cid' => $cartId]);
        }

        Response::redirect('/cart');
    }

    public function remove(Request $request): void
    {
        $itemId = (int) $request->input('item_id', 0);
        $cartId = (new CartService())->getOrCreateCartId();
        Database::connection()
            ->prepare('DELETE FROM cart_items WHERE id = :id AND cart_id = :cid')
            ->execute(['id' => $itemId, 'cid' => $cartId]);

        Response::redirect('/cart');
    }

    public function applyCoupon(Request $request): void
    {
        $code = strtoupper(trim((string) $request->input('coupon_code', '')));
        $cartId = (new CartService())->getOrCreateCartId();
        $pdo = Database::connection();

        if ($code === '') {
            $pdo->prepare('UPDATE carts SET coupon_id = NULL WHERE id = :cid')->execute(['cid' => $cartId]);
            Response::redirect('/checkout');
        }

        $stmt = $pdo->prepare('SELECT id FROM coupons WHERE code = :code AND is_active = 1 LIMIT 1');
        $stmt->execute(['code' => $code]);
        $couponId = $stmt->fetchColumn();
        if (!$couponId) {
            Session::flash('error', 'Coupon code is invalid or expired.');
        } else {
            $pdo->prepare('UPDATE carts SET coupon_id = :coupon_id WHERE id = :cid')
                ->execute(['coupon_id' => (int) $couponId, 'cid' => $cartId]);
            Session::flash('success', 'Coupon ' . $code . ' applied.');
        }
        Response::redirect('/checkout');
    }
}
