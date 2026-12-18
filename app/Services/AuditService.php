<?php
declare(strict_types=1);

namespace App\Services;

use App\Core\Database;
use App\Core\Request;
use App\Core\Session;

final class AuditService
{
    public static function record(
        string $action,
        string $entityType,
        ?string $entityId = null,
        ?array $before = null,
        ?array $after = null
    ): void {
        $req = new Request();
        $adminId = Session::get('admin_id');

        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, before_json, after_json, ip_address, user_agent)
             VALUES (:aid, :action, :etype, :eid, :before, :after, :ip, :ua)'
        );
        $stmt->execute([
            'aid' => $adminId ? (int) $adminId : null,
            'action' => $action,
            'etype' => $entityType,
            'eid' => $entityId,
            'before' => $before !== null ? json_encode($before, JSON_UNESCAPED_SLASHES) : null,
            'after' => $after !== null ? json_encode($after, JSON_UNESCAPED_SLASHES) : null,
            'ip' => $req->ip(),
            'ua' => $req->userAgent(),
        ]);
    }
}
