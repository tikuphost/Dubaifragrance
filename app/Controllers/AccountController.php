<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;

final class AccountController
{
    public function loginForm(): void
    {
        Response::view('store/login', ['pageTitle' => 'Sign In — DubaiFragrance.my']);
    }

    public function registerForm(): void
    {
        Response::view('store/register', ['pageTitle' => 'Create Account — DubaiFragrance.my']);
    }

    public function register(Request $request): void
    {
        $name = trim((string) $request->input('full_name', ''));
        $email = strtolower(trim((string) $request->input('email', '')));
        $phone = trim((string) $request->input('phone', ''));
        $password = (string) $request->input('password', '');

        if ($name === '' || !Validator::email($email) || !Validator::strongPassword($password)) {
            Session::flash('error', 'Enter a valid name, email, and strong password (10+ characters with upper, lower, and number).');
            Response::redirect('/account/register');
        }

        $pdo = Database::connection();
        $exists = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $exists->execute(['email' => $email]);
        if ($exists->fetchColumn()) {
            Session::flash('error', 'An account with this email already exists.');
            Response::redirect('/account/register');
        }

        $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
        $stmt = $pdo->prepare('INSERT INTO users (full_name, email, phone, password_hash) VALUES (:name, :email, :phone, :hash)');
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'hash' => password_hash($password, $algo),
        ]);

        Session::regenerate();
        Session::set('user_id', (int) $pdo->lastInsertId());
        Session::flash('success', 'Welcome to DubaiFragrance.my.');
        Response::redirect('/account');
    }

    public function login(Request $request): void
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $password = (string) $request->input('password', '');

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT id, password_hash, is_active FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || (int) $user['is_active'] !== 1 || !password_verify($password, (string) $user['password_hash'])) {
            Session::flash('error', 'Invalid email or password.');
            Response::redirect('/account/login');
        }

        $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = :id')->execute(['id' => (int) $user['id']]);
        Session::regenerate();
        Session::set('user_id', (int) $user['id']);
        $next = (string) (Session::pullFlash('redirect_after_login') ?: '/account');
        Response::redirect($next);
    }

    public function logout(): void
    {
        Session::remove('user_id');
        Session::regenerate();
        Response::redirect('/');
    }

    public function profile(): void
    {
        $uid = (int) Session::get('user_id');
        $pdo = Database::connection();
        $user = $pdo->prepare('SELECT id, full_name, email, phone, created_at FROM users WHERE id = :id');
        $user->execute(['id' => $uid]);

        $orders = $pdo->prepare('SELECT * FROM orders WHERE user_id = :id ORDER BY created_at DESC LIMIT 25');
        $orders->execute(['id' => $uid]);

        Response::view('store/account', [
            'pageTitle' => 'My Account — DubaiFragrance.my',
            'user' => $user->fetch(),
            'orders' => $orders->fetchAll(),
        ]);
    }

    public function toggleWishlist(Request $request): void
    {
        $uid = (int) Session::get('user_id');
        $pid = (int) $request->input('product_id', 0);
        $pdo = Database::connection();

        $pdo->prepare('INSERT IGNORE INTO wishlists (user_id) VALUES (:uid)')->execute(['uid' => $uid]);
        $wlIdStmt = $pdo->prepare('SELECT id FROM wishlists WHERE user_id = :uid');
        $wlIdStmt->execute(['uid' => $uid]);
        $wlId = (int) $wlIdStmt->fetchColumn();

        $exists = $pdo->prepare('SELECT id FROM wishlist_items WHERE wishlist_id = :wid AND product_id = :pid');
        $exists->execute(['wid' => $wlId, 'pid' => $pid]);
        if ($exists->fetchColumn()) {
            $pdo->prepare('DELETE FROM wishlist_items WHERE wishlist_id = :wid AND product_id = :pid')->execute(['wid' => $wlId, 'pid' => $pid]);
            $saved = false;
        } else {
            $pdo->prepare('INSERT IGNORE INTO wishlist_items (wishlist_id, product_id) VALUES (:wid, :pid)')->execute(['wid' => $wlId, 'pid' => $pid]);
            $saved = true;
        }

        Response::json(['ok' => true, 'saved' => $saved]);
    }
}
