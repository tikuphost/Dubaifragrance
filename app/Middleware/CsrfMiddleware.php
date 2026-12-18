<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Csrf;
use App\Core\Request;
use App\Core\Response;

final class CsrfMiddleware
{
    public function handle(Request $request): void
    {
        if (!in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            return;
        }
        $token = (string) ($request->input('_csrf') ?? $request->header('X-CSRF-Token') ?? '');
        if (!Csrf::verify($token)) {
            if ($request->isAjax()) {
                Response::json(['error' => 'Invalid or expired security token. Please refresh and try again.'], 419);
            }
            http_response_code(419);
            echo '419 Page Expired — Invalid CSRF token.';
            exit;
        }
    }
}
