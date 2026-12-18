<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use PDO;
use RuntimeException;

/**
 * Transactional Order Repository with row-level inventory locking (SELECT ... FOR UPDATE).
 */
final class OrderRepository
{
    /**
     * Create an order atomically from validated cart summary and reserve inventory.
     *
     * @return array<string, mixed>
     */
    public function createFromCart(array $cartSummary, array $checkoutData, ?int $userId): array
    {
        if (empty($cartSummary['items'])) {
            throw new RuntimeException('Cannot create order from an empty cart.');
        }

        return Database::transaction(function (PDO $pdo) use ($cartSummary, $checkoutData, $userId): array {
            $orderNumber = 'DF-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));

            $stmt = $pdo->prepare(
                'INSERT INTO orders
                 (order_number, user_id, customer_email, customer_name, customer_phone,
                  shipping_address_json, billing_address_json, shipping_method_id, shipping_method_name,
                  coupon_id, coupon_code, currency, subtotal, discount_total, shipping_fee, grand_total,
                  order_status, payment_status, customer_notes)
                 VALUES
                 (:order_number, :user_id, :email, :name, :phone,
                  :ship_json, :bill_json, :sm_id, :sm_name,
                  :coupon_id, :coupon_code, "MYR", :subtotal, :discount, :ship_fee, :grand_total,
                  "pending_payment", "pending", :notes)'
            );
            $stmt->execute([
                'order_number' => $orderNumber,
                'user_id' => $userId,
                'email' => $checkoutData['email'],
                'name' => $checkoutData['name'],
                'phone' => $checkoutData['phone'],
                'ship_json' => json_encode($checkoutData['shipping_address'], JSON_UNESCAPED_UNICODE),
                'bill_json' => json_encode($checkoutData['billing_address'], JSON_UNESCAPED_UNICODE),
                'sm_id' => $cartSummary['shipping']['method_id'],
                'sm_name' => $cartSummary['shipping']['method_name'],
                'coupon_id' => $cartSummary['coupon']['id'] ?? null,
                'coupon_code' => $cartSummary['coupon']['code'] ?? null,
                'subtotal' => $cartSummary['subtotal'],
                'discount' => $cartSummary['discount_total'],
                'ship_fee' => $cartSummary['shipping']['fee'],
                'grand_total' => $cartSummary['grand_total'],
                'notes' => $checkoutData['notes'] ?? null,
            ]);
            $orderId = (int) $pdo->lastInsertId();

            foreach ($cartSummary['items'] as $item) {
                $qty = (int) $item['quantity'];
                $pid = (int) $item['product_id'];
                $vid = $item['variant_id'] ? (int) $item['variant_id'] : null;

                // Lock product row to prevent overselling under concurrent checkouts
                $pLock = $pdo->prepare('SELECT stock_quantity FROM products WHERE id = :pid FOR UPDATE');
                $pLock->execute(['pid' => $pid]);
                $stockBefore = (int) $pLock->fetchColumn();
                if ($stockBefore < $qty) {
                    throw new RuntimeException('Insufficient stock for ' . $item['product_name']);
                }

                $stockAfter = $stockBefore - $qty;
                $pdo->prepare('UPDATE products SET stock_quantity = :after WHERE id = :pid')
                    ->execute(['after' => $stockAfter, 'pid' => $pid]);

                if ($vid !== null) {
                    $vLock = $pdo->prepare('SELECT stock_quantity FROM product_variants WHERE id = :vid FOR UPDATE');
                    $vLock->execute(['vid' => $vid]);
                    $vBefore = (int) $vLock->fetchColumn();
                    if ($vBefore < $qty) {
                        throw new RuntimeException('Insufficient variant stock for ' . $item['product_name']);
                    }
                    $pdo->prepare('UPDATE product_variants SET stock_quantity = :after WHERE id = :vid')
                        ->execute(['after' => $vBefore - $qty, 'vid' => $vid]);
                }

                $pdo->prepare(
                    'INSERT INTO order_items (order_id, product_id, variant_id, sku, product_name, variant_label, unit_price, quantity, line_total)
                     VALUES (:oid, :pid, :vid, :sku, :pname, :vlabel, :uprice, :qty, :ltotal)'
                )->execute([
                    'oid' => $orderId,
                    'pid' => $pid,
                    'vid' => $vid,
                    'sku' => (string) ($item['variant_sku'] ?: $item['product_sku']),
                    'pname' => (string) $item['product_name'],
                    'vlabel' => $item['size_label'],
                    'uprice' => (float) $item['unit_price'],
                    'qty' => $qty,
                    'ltotal' => (float) $item['line_total'],
                ]);

                $pdo->prepare(
                    'INSERT INTO inventory_movements (product_id, variant_id, order_id, movement_type, quantity_delta, stock_before, stock_after, notes)
                     VALUES (:pid, :vid, :oid, "sale", :delta, :before, :after, :notes)'
                )->execute([
                    'pid' => $pid,
                    'vid' => $vid,
                    'oid' => $orderId,
                    'delta' => -$qty,
                    'before' => $stockBefore,
                    'after' => $stockAfter,
                    'notes' => 'Order ' . $orderNumber,
                ]);
            }

            if (!empty($cartSummary['coupon']['id'])) {
                $pdo->prepare('UPDATE coupons SET times_used = times_used + 1 WHERE id = :cid')
                    ->execute(['cid' => (int) $cartSummary['coupon']['id']]);
                $pdo->prepare(
                    'INSERT INTO coupon_redemptions (coupon_id, order_id, user_id, customer_email, discount_applied)
                     VALUES (:cid, :oid, :uid, :email, :disc)'
                )->execute([
                    'cid' => (int) $cartSummary['coupon']['id'],
                    'oid' => $orderId,
                    'uid' => $userId,
                    'email' => $checkoutData['email'],
                    'disc' => (float) $cartSummary['discount_total'],
                ]);
            }

            // Clear cart items after successful order reservation
            $pdo->prepare('DELETE FROM cart_items WHERE cart_id = :cid')->execute(['cid' => (int) $cartSummary['cart_id']]);
            $pdo->prepare('UPDATE carts SET coupon_id = NULL WHERE id = :cid')->execute(['cid' => (int) $cartSummary['cart_id']]);

            $out = $pdo->prepare('SELECT * FROM orders WHERE id = :id LIMIT 1');
            $out->execute(['id' => $orderId]);
            return (array) $out->fetch();
        });
    }
}
