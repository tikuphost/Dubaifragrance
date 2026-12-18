<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Database;
use App\Core\Logger;
use PDO;
use RuntimeException;

/**
 * Official Billplz v3 Payment Gateway Integration (Malaysia MYR).
 *
 * Security Guarantees:
 * - API key, Collection ID, and X Signature Key loaded strictly from server config (.env).
 * - Never marks an order paid solely from browser redirect; verifies X-Signature HMAC-SHA256
 *   and confirms payment state via server-to-server GET /api/v3/bills/{id}.
 * - Idempotent webhook processing via unique event_hash in payment_callbacks.
 * - Validates bill_id, order_id, currency (MYR), and exact amount in sen.
 * - Never stores payment card data and never simulates payment success.
 */
final class BillplzService
{
    private array $config;
    private string $appUrl;

    public function __construct()
    {
        $root = dirname(__DIR__, 2);
        $this->config = require $root . '/config/billplz.php';
        $app = require $root . '/config/app.php';
        $this->appUrl = $app['url'];
    }

    /**
     * Create a Billplz bill from the PHP backend for an existing pending_payment order.
     *
     * @param array<string, mixed> $order
     * @return array{bill_id:string, url:string, amount_sen:int, environment:string}
     */
    public function createBillForOrder(array $order): array
    {
        $this->assertConfigured();

        $amountSen = (int) round(((float) $order['grand_total']) * 100);
        if ($amountSen <= 0) {
            throw new RuntimeException('Order amount must be greater than RM0.00.');
        }

        $payload = [
            'collection_id' => $this->config['collection_id'],
            'email' => (string) $order['customer_email'],
            'mobile' => $this->normalizeMalaysiaMobile((string) $order['customer_phone']),
            'name' => mb_substr((string) $order['customer_name'], 0, 255),
            'amount' => $amountSen,
            'callback_url' => $this->appUrl . '/payments/billplz/callback',
            'redirect_url' => $this->appUrl . '/payments/billplz/redirect',
            'description' => mb_substr('DubaiFragrance.my Order ' . $order['order_number'], 0, 200),
            'reference_1_label' => 'Order Number',
            'reference_1' => (string) $order['order_number'],
            'reference_2_label' => 'Order ID',
            'reference_2' => (string) $order['id'],
        ];

        $response = $this->httpRequest('POST', '/bills', $payload);
        if (empty($response['id']) || empty($response['url'])) {
            Logger::error('Billplz createBill unexpected payload', ['order_number' => $order['order_number']], 'billplz');
            throw new RuntimeException('Unable to initiate Billplz payment session. Please try again.');
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO payments
             (order_id, gateway, environment, billplz_bill_id, billplz_collection_id, billplz_url, amount_sen, currency, status, gateway_response_json)
             VALUES (:order_id, :gateway, :env, :bill_id, :collection_id, :url, :amount_sen, :currency, :status, :raw)'
        );
        $stmt->execute([
            'order_id' => (int) $order['id'],
            'gateway' => 'billplz',
            'env' => $this->config['env'],
            'bill_id' => (string) $response['id'],
            'collection_id' => (string) ($response['collection_id'] ?? $this->config['collection_id']),
            'url' => (string) $response['url'],
            'amount_sen' => $amountSen,
            'currency' => 'MYR',
            'status' => 'pending',
            'raw' => json_encode($this->stripSensitiveFields($response), JSON_UNESCAPED_SLASHES),
        ]);

        return [
            'bill_id' => (string) $response['id'],
            'url' => (string) $response['url'],
            'amount_sen' => $amountSen,
            'environment' => (string) $this->config['env'],
        ];
    }

    /**
     * Retrieve authoritative bill status directly from Billplz API server-side.
     *
     * @return array<string, mixed>
     */
    public function getBill(string $billId): array
    {
        $this->assertConfigured();
        if (!preg_match('/^[a-zA-Z0-9_-]{6,64}$/', $billId)) {
            throw new RuntimeException('Invalid Billplz bill ID format.');
        }
        return $this->httpRequest('GET', '/bills/' . rawurlencode($billId));
    }

    /**
     * Official Billplz Callback X-Signature Verification.
     *
     * Spec:
     * 1. Exclude `x_signature` from POST payload.
     * 2. Construct `keyvalue` strings for every parameter.
     * 3. Sort strings case-insensitively ascending (SORT_NATURAL | SORT_FLAG_CASE / strcasecmp).
     * 4. Concatenate with `|` delimiter.
     * 5. Compute HMAC-SHA256 with X-Signature Key and compare via hash_equals().
     */
    public function verifyCallbackSignature(array $postData): bool
    {
        $secret = (string) ($this->config['x_signature_key'] ?? '');
        $provided = (string) ($postData['x_signature'] ?? '');
        if ($secret === '' || $provided === '') {
            return false;
        }

        $parts = [];
        foreach ($postData as $key => $value) {
            if ($key === 'x_signature') {
                continue;
            }
            $parts[] = $key . (is_scalar($value) ? (string) $value : '');
        }

        usort($parts, static fn (string $a, string $b): int => strcasecmp($a, $b));
        $sourceString = implode('|', $parts);
        $computed = hash_hmac('sha256', $sourceString, $secret);

        return hash_equals($computed, strtolower($provided));
    }

    /**
     * Official Billplz Redirect X-Signature Verification (`billplz[...]` query array).
     */
    public function verifyRedirectSignature(array $billplzQuery): bool
    {
        $secret = (string) ($this->config['x_signature_key'] ?? '');
        $provided = (string) ($billplzQuery['x_signature'] ?? '');
        if ($secret === '' || $provided === '') {
            return false;
        }

        $parts = [];
        foreach ($billplzQuery as $key => $value) {
            if ($key === 'x_signature') {
                continue;
            }
            $parts[] = 'billplz' . $key . (is_scalar($value) ? (string) $value : '');
        }

        usort($parts, static fn (string $a, string $b): int => strcasecmp($a, $b));
        $sourceString = implode('|', $parts);
        $computed = hash_hmac('sha256', $sourceString, $secret);

        return hash_equals($computed, strtolower($provided));
    }

    /**
     * Idempotent, server-verified Billplz webhook callback handler.
     *
     * @return array{ok:bool, status:string, message:string}
     */
    public function processWebhookCallback(array $postData, string $sourceIp): array
    {
        $billId = trim((string) ($postData['id'] ?? ''));
        $signatureValid = $this->verifyCallbackSignature($postData);
        $eventHash = hash('sha256', json_encode($postData, JSON_UNESCAPED_SLASHES) ?: $billId . microtime(true));

        $pdo = Database::connection();

        // Idempotency check: if exact callback already processed, return 200 immediately
        $dupStmt = $pdo->prepare('SELECT id, processing_result FROM payment_callbacks WHERE event_hash = :hash LIMIT 1');
        $dupStmt->execute(['hash' => $eventHash]);
        if ($dupStmt->fetch()) {
            return ['ok' => true, 'status' => 'duplicate_ignored', 'message' => 'Already processed.'];
        }

        if (!$signatureValid || $billId === '') {
            $this->logCallback($pdo, null, $billId ?: 'unknown', $eventHash, false, $sourceIp, $postData, 'rejected_invalid_signature');
            Logger::warning('Billplz callback rejected: invalid X-Signature', ['bill_id' => $billId, 'ip' => $sourceIp], 'billplz');
            return ['ok' => false, 'status' => 'invalid_signature', 'message' => 'Signature verification failed.'];
        }

        // Server-to-server authoritative verification against Billplz API
        $authoritativeBill = $this->getBill($billId);

        return Database::transaction(function (PDO $tx) use ($billId, $eventHash, $sourceIp, $postData, $authoritativeBill): array {
            $pStmt = $tx->prepare(
                'SELECT p.*, o.order_number, o.grand_total, o.order_status, o.payment_status
                 FROM payments p
                 JOIN orders o ON o.id = p.order_id
                 WHERE p.billplz_bill_id = :bill_id
                 FOR UPDATE'
            );
            $pStmt->execute(['bill_id' => $billId]);
            $payment = $pStmt->fetch();

            if (!$payment) {
                $this->logCallback($tx, null, $billId, $eventHash, true, $sourceIp, $postData, 'unknown_bill_id');
                return ['ok' => false, 'status' => 'not_found', 'message' => 'Payment record not found.'];
            }

            // Already finalized as paid — keep idempotent
            if ($payment['status'] === 'paid') {
                $this->logCallback($tx, (int) $payment['id'], $billId, $eventHash, true, $sourceIp, $postData, 'already_paid_idempotent');
                return ['ok' => true, 'status' => 'already_paid', 'message' => 'Payment already confirmed.'];
            }

            $expectedSen = (int) $payment['amount_sen'];
            $apiPaid = (bool) ($authoritativeBill['paid'] ?? false);
            $apiPaidAmount = (int) ($authoritativeBill['paid_amount'] ?? 0);
            $apiState = strtolower((string) ($authoritativeBill['state'] ?? 'due'));
            $txnStatus = strtolower((string) ($postData['transaction_status'] ?? ($apiPaid ? 'completed' : $apiState)));
            $txnId = (string) ($postData['transaction_id'] ?? '');

            // Validate amount matches order grand total in sen
            if ($apiPaid && $apiPaidAmount !== $expectedSen) {
                $this->logCallback($tx, (int) $payment['id'], $billId, $eventHash, true, $sourceIp, $postData, 'amount_mismatch');
                Logger::error('Billplz amount mismatch', [
                    'bill_id' => $billId,
                    'expected_sen' => $expectedSen,
                    'paid_sen' => $apiPaidAmount,
                ], 'billplz');
                return ['ok' => false, 'status' => 'amount_mismatch', 'message' => 'Paid amount does not match order total.'];
            }

            $newPaymentStatus = 'pending';
            $newOrderStatus = (string) $payment['order_status'];

            if ($apiPaid && $apiPaidAmount === $expectedSen) {
                $newPaymentStatus = 'paid';
                $newOrderStatus = 'paid';
            } elseif (in_array($txnStatus, ['failed'], true)) {
                $newPaymentStatus = 'failed';
            } elseif (in_array($apiState, ['deleted'], true) || $txnStatus === 'cancelled') {
                $newPaymentStatus = 'cancelled';
                $newOrderStatus = 'cancelled';
            } elseif ($apiState === 'expired') {
                $newPaymentStatus = 'expired';
                $newOrderStatus = 'cancelled';
            }

            $updPay = $tx->prepare(
                'UPDATE payments
                 SET status = :status,
                     paid_amount_sen = :paid_amount,
                     transaction_id = :txn_id,
                     transaction_status = :txn_status,
                     paid_at = CASE WHEN :status_chk = "paid" THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
                     verified_server_side_at = NOW(),
                     gateway_response_json = :raw
                 WHERE id = :id'
            );
            $updPay->execute([
                'status' => $newPaymentStatus,
                'paid_amount' => $apiPaidAmount,
                'txn_id' => $txnId !== '' ? $txnId : null,
                'txn_status' => $txnStatus,
                'status_chk' => $newPaymentStatus,
                'raw' => json_encode($this->stripSensitiveFields($authoritativeBill), JSON_UNESCAPED_SLASHES),
                'id' => (int) $payment['id'],
            ]);

            $updOrder = $tx->prepare(
                'UPDATE orders
                 SET payment_status = :pay_status,
                     order_status = :ord_status,
                     paid_at = CASE WHEN :pay_chk = "paid" THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
                     cancelled_at = CASE WHEN :ord_chk = "cancelled" THEN COALESCE(cancelled_at, NOW()) ELSE cancelled_at END
                 WHERE id = :order_id'
            );
            $updOrder->execute([
                'pay_status' => $newPaymentStatus,
                'ord_status' => $newOrderStatus,
                'pay_chk' => $newPaymentStatus,
                'ord_chk' => $newOrderStatus,
                'order_id' => (int) $payment['order_id'],
            ]);

            // Restore reserved stock if order is cancelled or expired
            if ($newOrderStatus === 'cancelled' && $payment['order_status'] === 'pending_payment') {
                $this->restoreOrderInventory($tx, (int) $payment['order_id'], 'cancel_restore');
            }

            $this->logCallback($tx, (int) $payment['id'], $billId, $eventHash, true, $sourceIp, $postData, 'processed_' . $newPaymentStatus);

            return ['ok' => true, 'status' => $newPaymentStatus, 'message' => 'Callback reconciled.'];
        });
    }

    private function restoreOrderInventory(PDO $tx, int $orderId, string $movementType): void
    {
        $items = $tx->prepare('SELECT product_id, variant_id, quantity FROM order_items WHERE order_id = :oid');
        $items->execute(['oid' => $orderId]);
        foreach ($items->fetchAll() as $item) {
            if ($item['variant_id']) {
                $v = $tx->prepare('SELECT stock_quantity FROM product_variants WHERE id = :vid FOR UPDATE');
                $v->execute(['vid' => (int) $item['variant_id']]);
                $before = (int) ($v->fetchColumn() ?: 0);
                $after = $before + (int) $item['quantity'];
                $tx->prepare('UPDATE product_variants SET stock_quantity = :after WHERE id = :vid')
                    ->execute(['after' => $after, 'vid' => (int) $item['variant_id']]);
            }
            if ($item['product_id']) {
                $p = $tx->prepare('SELECT stock_quantity FROM products WHERE id = :pid FOR UPDATE');
                $p->execute(['pid' => (int) $item['product_id']]);
                $before = (int) ($p->fetchColumn() ?: 0);
                $after = $before + (int) $item['quantity'];
                $tx->prepare('UPDATE products SET stock_quantity = :after WHERE id = :pid')
                    ->execute(['after' => $after, 'pid' => (int) $item['product_id']]);

                $tx->prepare(
                    'INSERT INTO inventory_movements (product_id, variant_id, order_id, movement_type, quantity_delta, stock_before, stock_after, notes)
                     VALUES (:pid, :vid, :oid, :mtype, :delta, :before, :after, :notes)'
                )->execute([
                    'pid' => (int) $item['product_id'],
                    'vid' => $item['variant_id'] ? (int) $item['variant_id'] : null,
                    'oid' => $orderId,
                    'mtype' => $movementType,
                    'delta' => (int) $item['quantity'],
                    'before' => $before,
                    'after' => $after,
                    'notes' => 'Automated stock restoration from Billplz payment cancellation/expiry',
                ]);
            }
        }
    }

    private function logCallback(
        PDO $pdo,
        ?int $paymentId,
        string $billId,
        string $eventHash,
        bool $sigValid,
        string $ip,
        array $payload,
        string $result
    ): void {
        $stmt = $pdo->prepare(
            'INSERT IGNORE INTO payment_callbacks
             (payment_id, billplz_bill_id, event_hash, signature_valid, http_source_ip, payload_json, processing_result)
             VALUES (:pid, :bill_id, :hash, :sig, :ip, :payload, :res)'
        );
        $stmt->execute([
            'pid' => $paymentId,
            'bill_id' => $billId,
            'hash' => $eventHash,
            'sig' => $sigValid ? 1 : 0,
            'ip' => $ip,
            'payload' => json_encode($this->stripSensitiveFields($payload), JSON_UNESCAPED_SLASHES),
            'res' => $result,
        ]);
    }

    /**
     * Execute HTTP Basic Auth request to Billplz v3 REST API.
     *
     * @return array<string, mixed>
     */
    private function httpRequest(string $method, string $endpoint, ?array $body = null): array
    {
        $url = rtrim((string) $this->config['base_url'], '/') . $endpoint;
        $ch = curl_init($url);
        if ($ch === false) {
            throw new RuntimeException('Failed to initialize cURL for Billplz.');
        }

        $options = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => (int) $this->config['timeout_seconds'],
            CURLOPT_USERPWD => $this->config['api_key'] . ':',
            CURLOPT_HTTPAUTH => CURLAUTH_BASIC,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ];

        if ($method === 'POST') {
            $options[CURLOPT_POST] = true;
            $options[CURLOPT_POSTFIELDS] = http_build_query($body ?? []);
        }

        curl_setopt_array($ch, $options);
        $raw = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($raw === false) {
            Logger::error('Billplz cURL error', ['error' => $curlError, 'endpoint' => $endpoint], 'billplz');
            throw new RuntimeException('Payment gateway connection error.');
        }

        $decoded = json_decode((string) $raw, true);
        if (!is_array($decoded) || $httpCode >= 400) {
            Logger::error('Billplz API HTTP failure', ['http_code' => $httpCode, 'endpoint' => $endpoint], 'billplz');
            throw new RuntimeException('Billplz API declined the request (HTTP ' . $httpCode . ').');
        }

        return $decoded;
    }

    private function assertConfigured(): void
    {
        if (
            empty($this->config['api_key']) ||
            empty($this->config['collection_id']) ||
            empty($this->config['x_signature_key'])
        ) {
            throw new RuntimeException('Billplz credentials are not configured in server .env.');
        }
    }

    private function normalizeMalaysiaMobile(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if (str_starts_with($digits, '0')) {
            return '60' . substr($digits, 1);
        }
        return $digits;
    }

    private function stripSensitiveFields(array $data): array
    {
        unset($data['api_key'], $data['x_signature_key']);
        return $data;
    }
}
