<?php
declare(strict_types=1);

namespace App\Middleware;

use App\Core\Request;

final class SecurityHeadersMiddleware
{
    public function handle(Request $request): void
    {
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
        header(
            "Content-Security-Policy: default-src 'self'; " .
            "img-src 'self' data: https:; " .
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com; " .
            "font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net; " .
            "script-src 'self' https://cdn.jsdelivr.net; " .
            "form-action 'self' https://www.billplz.com https://www.billplz-sandbox.com;"
        );
    }
}
