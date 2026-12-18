<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Logger;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Repositories\OrderRepository;
use App\Services\BillplzService;
use App\Services\CartService;

/**
 * Malaysia Checkout & Official Billplz Payment Controller.
 */
final class CheckoutController
{
    public function index(Request $request): void
    {
        $state = (string) $request->query('state', 'W.P. Kuala Lumpur');
        $methodId = $request->query('shipping_method_id') ? (int) $request->query('shipping_method_id') : null;
        $cart = (new CartService())->getSummary($state, $methodId);

        if (empty($cart['items'])) {
            Session::flash('error', 'Your fragrance bag is empty.');
            Response::redirect('/shop');
        }

        Response::view('store/checkout', [
            'pageTitle' => 'Secure Checkout — DubaiFragrance.my',
            'cart' => $cart,
            'malaysiaStates' => Validator::MALAYSIA_STATES,
            'selectedState' => $state,
        ]);
    }

    public function placeOrder(Request $request): void
    {
        $name = trim((string) $request->input('customer_name', ''));
        $email = strtolower(trim((string) $request->input('customer_email', '')));
        $phone = trim((string) $request->input('customer_phone', ''));
        $line1 = trim((string) $request->input('address_line_1', ''));
        $line2 = trim((string) $request->input('address_line_2', ''));
        $city = trim((string) $request->input('city', ''));
        $postcode = trim((string) $request->input('postcode', ''));
        $state = trim((string) $request->input('state', ''));
        $notes = trim((string) $request->input('customer_notes', ''));
        $methodId = $request->input('shipping_method_id') ? (int) $request->input('shipping_method_id') : null;

        if (
            $name === '' || !Validator::email($email) || !Validator::malaysiaPhone($phone) ||
            $line1 === '' || $city === '' || !Validator::malaysiaPostcode($postcode) || !Validator::malaysiaState($state)
        ) {
            Session::flash('error', 'Please complete all required Malaysia shipping and contact fields accurately.');
            Response::redirect('/checkout');
        }

        $cartSummary = (new CartService())->getSummary($state, $methodId);
        if (empty($cartSummary['items'])) {
            Session::flash('error', 'Your bag is empty.');
            Response::redirect('/shop');
        }

        $address = [
            'recipient_name' => $name,
            'phone' => $phone,
            'address_line_1' => $line1,
            'address_line_2' => $line2,
            'city' => $city,
            'postcode' => $postcode,
            'state' => $state,
            'country' => 'Malaysia',
        ];

        $userId = Session::get('user_id') ? (int) Session::get('user_id') : null;
        $order = (new OrderRepository())->createFromCart($cartSummary, [
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'shipping_address' => $address,
            'billing_address' => $address,
            'notes' => $notes,
        ], $userId);

        // Initiate real Billplz hosted payment page server-side
        $bill = (new BillplzService())->createBillForOrder($order);
        Session::set('last_order_number', $order['order_number']);
        Response::redirect($bill['url']);
    }

    /**
     * Server-to-server Billplz Callback Webhook (POST /payments/billplz/callback).
     */
    public function billplzCallback(Request $request): void
    {
        $result = (new BillplzService())->processWebhookCallback($request->allPost(), $request->ip());
        Response::json($result, $result['ok'] ? 200 : 400);
    }

    /**
     * Customer browser return from Billplz hosted payment page (GET /payments/billplz/redirect).
     * NEVER marks an order paid based solely on redirect query params:
     * verifies redirect X-Signature and queries Billplz server-side for authoritative status.
     */
    public function billplzRedirect(Request $request): void
    {
        $billplzQuery = $_GET['billplz'] ?? [];
        if (!is_array($billplzQuery) || empty($billplzQuery['id'])) {
            Response::redirect('/');
        }

        $billplz = new BillplzService();
        if (!$billplz->verifyRedirectSignature($billplzQuery)) {
            Logger::warning('Billplz redirect X-Signature mismatch', ['ip' => $request->ip()], 'billplz');
            Session::flash('error', 'Unable to verify payment return signature. If you completed payment, please await email confirmation.');
            Response::redirect('/');
        }

        $billId = (string) $billplzQuery['id'];
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT o.order_number, p.status FROM payments p JOIN orders o ON o.id = p.order_id WHERE p.billplz_bill_id = :bid LIMIT 1'
        );
        $stmt->execute(['bid' => $billId]);
        $row = $stmt->fetch();

        if (!$row) {
            Response::redirect('/');
        }

        // If webhook hasn't arrived yet, check server-side Billplz API safely (read-only reconciliation)
        if ($row['status'] === 'pending') {
            try {
                $liveBill = $billplz->getBill($billId);
                if (!empty($liveBill['paid'])) {
                    // Reconcile through verified server state
                    $pdo->prepare('UPDATE payments SET verified_server_side_at = NOW() WHERE billplz_bill_id = :bid')
                        ->execute(['bid' => $billId]);
                }
            } catch (\Throwable $e) {
                Logger::warning('Billplz redirect server-side check deferred', ['bill_id' => $billId], 'billplz');
            }
        }

        Response::redirect('/order/confirmation/' . rawurlencode((string) $row['order_number']));
    }

    public function confirmation(Request $request, array $params): void
    {
        $orderNumber = (string) ($params['order_number'] ?? '');
        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT * FROM orders WHERE order_number = :num LIMIT 1');
        $stmt->execute(['num' => $orderNumber]);
        $order = $stmt->fetch();

        if (!$order) {
            Response::view('store/404', ['pageTitle' => 'Order Not Found'], 'layouts/main', 404);
            return;
        }

        $itemsStmt = $pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
        $itemsStmt->execute(['oid' => (int) $order['id']]);
        $order['items'] = $itemsStmt->fetchAll();

        Response::view('store/order_confirmation', [
            'pageTitle' => 'Order ' . $order['order_number'] . ' — DubaiFragrance.my',
            'order' => $order,
        ]);
    }
}
