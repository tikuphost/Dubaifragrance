<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Database;
use App\Core\Session;
use PDO;

/**
 * Shopping cart, MYR pricing, coupon validation, and Malaysia shipping zone engine.
 */
final class CartService
{
    public function getOrCreateCartId(): int
    {
        $token = Session::get('cart_token');
        if (!is_string($token) || strlen($token) !== 64) {
            $token = bin2hex(random_bytes(32));
            Session::set('cart_token', $token);
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id FROM carts WHERE session_token = :token LIMIT 1');
        $stmt->execute(['token' => $token]);
        $existing = $stmt->fetchColumn();
        if ($existing) {
            return (int) $existing;
        }

        $userId = Session::get('user_id');
        $ins = $pdo->prepare('INSERT INTO carts (user_id, session_token, currency) VALUES (:uid, :token, "MYR")');
        $ins->execute([
            'uid' => $userId ? (int) $userId : null,
            'token' => $token,
        ]);

        return (int) $pdo->lastInsertId();
    }

    public function addItem(int $productId, ?int $variantId, int $quantity): array
    {
        $quantity = max(1, min(20, $quantity));
        $cartId = $this->getOrCreateCartId();
        $pdo = Database::connection();

        if ($variantId !== null) {
            $v = $pdo->prepare(
                'SELECT pv.id, pv.stock_quantity, COALESCE(pv.sale_price, pv.regular_price) AS price
                 FROM product_variants pv
                 JOIN products p ON p.id = pv.product_id
                 WHERE pv.id = :vid AND pv.product_id = :pid AND pv.is_active = 1 AND p.status = "active"'
            );
            $v->execute(['vid' => $variantId, 'pid' => $productId]);
            $row = $v->fetch();
        } else {
            $p = $pdo->prepare(
                'SELECT id, stock_quantity, COALESCE(sale_price, regular_price) AS price
                 FROM products WHERE id = :pid AND status = "active"'
            );
            $p->execute(['pid' => $productId]);
            $row = $p->fetch();
        }

        if (!$row) {
            return ['ok' => false, 'message' => 'Product is no longer available.'];
        }
        if ((int) $row['stock_quantity'] < $quantity) {
            return ['ok' => false, 'message' => 'Requested quantity exceeds available stock.'];
        }

        $check = $pdo->prepare(
            'SELECT id, quantity FROM cart_items
             WHERE cart_id = :cid AND product_id = :pid AND ((variant_id IS NULL AND :vid IS NULL) OR variant_id = :vid2)
             LIMIT 1'
        );
        $check->execute(['cid' => $cartId, 'pid' => $productId, 'vid' => $variantId, 'vid2' => $variantId]);
        $existing = $check->fetch();

        if ($existing) {
            $newQty = min((int) $row['stock_quantity'], (int) $existing['quantity'] + $quantity);
            $pdo->prepare('UPDATE cart_items SET quantity = :qty, unit_price = :price WHERE id = :id')
                ->execute(['qty' => $newQty, 'price' => $row['price'], 'id' => (int) $existing['id']]);
        } else {
            $pdo->prepare(
                'INSERT INTO cart_items (cart_id, product_id, variant_id, quantity, unit_price)
                 VALUES (:cid, :pid, :vid, :qty, :price)'
            )->execute([
                'cid' => $cartId,
                'pid' => $productId,
                'vid' => $variantId,
                'qty' => $quantity,
                'price' => $row['price'],
            ]);
        }

        return ['ok' => true, 'summary' => $this->getSummary()];
    }

    public function getSummary(?string $malaysiaState = null, ?int $shippingMethodId = null): array
    {
        $cartId = $this->getOrCreateCartId();
        $pdo = Database::connection();

        $stmt = $pdo->prepare(
            'SELECT ci.id, ci.product_id, ci.variant_id, ci.quantity, ci.unit_price,
                    p.name AS product_name, p.slug, p.sku AS product_sku, b.name AS brand_name,
                    pv.size_label, pv.sku AS variant_sku,
                    (SELECT image_path FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS image_path
             FROM cart_items ci
             JOIN products p ON p.id = ci.product_id
             JOIN brands b ON b.id = p.brand_id
             LEFT JOIN product_variants pv ON pv.id = ci.variant_id
             WHERE ci.cart_id = :cid'
        );
        $stmt->execute(['cid' => $cartId]);
        $items = $stmt->fetchAll();

        $subtotal = 0.0;
        $itemCount = 0;
        foreach ($items as &$item) {
            $line = round((float) $item['unit_price'] * (int) $item['quantity'], 2);
            $item['line_total'] = $line;
            $subtotal += $line;
            $itemCount += (int) $item['quantity'];
        }
        unset($item);

        $couponData = $this->evaluateAppliedCoupon($pdo, $cartId, $subtotal);
        $discount = (float) $couponData['discount'];
        $shipping = $this->calculateShipping($pdo, $malaysiaState, $shippingMethodId, $subtotal - $discount, (bool) $couponData['free_shipping']);
        $grandTotal = max(0.0, round($subtotal - $discount + $shipping['fee'], 2));

        return [
            'cart_id' => $cartId,
            'items' => $items,
            'item_count' => $itemCount,
            'subtotal' => round($subtotal, 2),
            'coupon' => $couponData['coupon'],
            'discount_total' => round($discount, 2),
            'shipping' => $shipping,
            'grand_total' => $grandTotal,
            'currency' => 'MYR',
        ];
    }

    private function evaluateAppliedCoupon(PDO $pdo, int $cartId, float $subtotal): array
    {
        $stmt = $pdo->prepare(
            'SELECT c.* FROM carts ct JOIN coupons c ON c.id = ct.coupon_id WHERE ct.id = :cid AND c.is_active = 1 LIMIT 1'
        );
        $stmt->execute(['cid' => $cartId]);
        $coupon = $stmt->fetch();
        if (!$coupon || $subtotal < (float) $coupon['min_order_amount']) {
            return ['coupon' => null, 'discount' => 0.0, 'free_shipping' => false];
        }

        $now = time();
        if (($coupon['starts_at'] && strtotime((string) $coupon['starts_at']) > $now) ||
            ($coupon['expires_at'] && strtotime((string) $coupon['expires_at']) < $now)) {
            return ['coupon' => null, 'discount' => 0.0, 'free_shipping' => false];
        }
        if ($coupon['usage_limit'] !== null && (int) $coupon['times_used'] >= (int) $coupon['usage_limit']) {
            return ['coupon' => null, 'discount' => 0.0, 'free_shipping' => false];
        }

        $discount = 0.0;
        $freeShipping = false;
        if ($coupon['discount_type'] === 'percentage') {
            $discount = round($subtotal * ((float) $coupon['discount_value'] / 100), 2);
            if ($coupon['max_discount_amount'] !== null) {
                $discount = min($discount, (float) $coupon['max_discount_amount']);
            }
        } elseif ($coupon['discount_type'] === 'fixed_myr') {
            $discount = min($subtotal, (float) $coupon['discount_value']);
        } elseif ($coupon['discount_type'] === 'free_shipping') {
            $freeShipping = true;
        }

        return ['coupon' => $coupon, 'discount' => $discount, 'free_shipping' => $freeShipping];
    }

    private function calculateShipping(PDO $pdo, ?string $state, ?int $methodId, float $netSubtotal, bool $couponFreeShipping): array
    {
        $methods = $pdo->query(
            'SELECT sm.*, sz.name AS zone_name, sz.states_json
             FROM shipping_methods sm
             JOIN shipping_zones sz ON sz.id = sm.zone_id
             WHERE sm.is_active = 1 AND sz.is_active = 1
             ORDER BY sm.sort_order ASC'
        )->fetchAll();

        $selected = null;
        foreach ($methods as $m) {
            if ($methodId !== null && (int) $m['id'] === $methodId) {
                $selected = $m;
                break;
            }
            if ($state !== null) {
                $states = json_decode((string) $m['states_json'], true) ?: [];
                if (in_array($state, $states, true)) {
                    $selected = $m;
                    break;
                }
            }
        }

        $selected ??= $methods[0] ?? [
            'id' => null,
            'name' => 'Standard Courier (Peninsular MY)',
            'flat_rate' => 9.00,
            'free_shipping_threshold' => 250.00,
            'estimated_days' => '1–3 business days',
        ];

        $threshold = $selected['free_shipping_threshold'] !== null ? (float) $selected['free_shipping_threshold'] : null;
        $isFree = $couponFreeShipping || ($threshold !== null && $netSubtotal >= $threshold);
        $fee = $isFree ? 0.00 : (float) $selected['flat_rate'];

        return [
            'method_id' => $selected['id'] ? (int) $selected['id'] : null,
            'method_name' => (string) $selected['name'],
            'estimated_days' => (string) $selected['estimated_days'],
            'fee' => round($fee, 2),
            'is_free' => $isFree,
            'free_threshold' => $threshold,
        ];
    }
}
