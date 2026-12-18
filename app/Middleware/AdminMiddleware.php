<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Session;

/**
 * Verifies admin authentication and granular RBAC permissions from MySQL.
 */
final class AdminMiddleware
{
    public function __construct(private readonly ?string $requiredPermission = null)
    {
    }

    public function handle(Request $request): void
    {
        $adminId = Session::get('admin_id');
        if (!$adminId) {
            if ($request->isAjax()) {
                Response::json(['error' => 'Admin authentication required.'], 401);
            }
            Response::redirect('/admin/login');
        }

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT a.id, a.is_active, r.slug AS role_slug
             FROM admins a
             JOIN roles r ON r.id = a.role_id
             WHERE a.id = :id LIMIT 1'
        );
        $stmt->execute(['id' => (int) $adminId]);
        $admin = $stmt->fetch();

        if (!$admin || (int) $admin['is_active'] !== 1) {
            Session::remove('admin_id');
            Response::redirect('/admin/login');
        }

        if ($this->requiredPermission === null || $admin['role_slug'] === 'super_admin') {
            return;
        }

        $permStmt = $pdo->prepare(
            'SELECT 1
             FROM admins a
             JOIN role_permissions rp ON rp.role_id = a.role_id
             JOIN permissions p ON p.id = rp.permission_id
             WHERE a.id = :id AND p.slug = :perm
             LIMIT 1'
        );
        $permStmt->execute([
            'id' => (int) $adminId,
            'perm' => $this->requiredPermission,
        ]);

        if (!$permStmt->fetchColumn()) {
            http_response_code(403);
            if ($request->isAjax()) {
                Response::json(['error' => 'Insufficient permissions.'], 403);
            }
            echo '403 Forbidden — You do not have permission to access this module.';
            exit;
        }
    }
}
