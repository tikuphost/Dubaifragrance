<?php
declare(strict_types=1);

/**
 * DubaiFragrance.my — Public Front Controller (PHP 8.2+, Zero Composer Runtime)
 */

$baseDir = dirname(__DIR__);

require_once $baseDir . '/app/Core/Autoloader.php';
\App\Core\Autoloader::register($baseDir);

// Load .env from project root (or parent directory outside public_html on Hostinger)
$envCandidates = [
    dirname($baseDir) . '/.env.dubaifragrance',
    $baseDir . '/.env',
];
foreach ($envCandidates as $candidate) {
    if (is_file($candidate)) {
        \App\Core\Env::load($candidate);
        break;
    }
}

$appConfig = require $baseDir . '/config/app.php';
date_default_timezone_set($appConfig['timezone']);

if ($appConfig['debug']) {
    error_reporting(E_ALL);
    ini_set('display_errors', '1');
} else {
    error_reporting(E_ALL & ~E_DEPRECATED & ~E_STRICT);
    ini_set('display_errors', '0');
}

set_exception_handler(static function (\Throwable $e) use ($appConfig): void {
    \App\Core\Logger::error('Unhandled exception', [
        'message' => $e->getMessage(),
        'file' => $e->getFile(),
        'line' => $e->getLine(),
    ]);
    http_response_code(500);
    if ($appConfig['debug']) {
        header('Content-Type: text/plain; charset=utf-8');
        echo "Error: {$e->getMessage()} in {$e->getFile()}:{$e->getLine()}\n";
    } else {
        echo 'We encountered a temporary issue processing your request. Please try again shortly.';
    }
    exit;
});

// Redirect to installer if not yet installed
if (!is_file($baseDir . '/storage/installed.lock') && !str_starts_with($_SERVER['REQUEST_URI'] ?? '', '/install')) {
    header('Location: /install/');
    exit;
}

\App\Core\Session::start();

$request = new \App\Core\Request();
(new \App\Middleware\SecurityHeadersMiddleware())->handle($request);

$router = new \App\Core\Router();
require $baseDir . '/routes/web.php';

$router->dispatch($request);
