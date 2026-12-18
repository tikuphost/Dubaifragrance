<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Zero-dependency PSR-4 autoloader for Hostinger Shared Hosting (no Composer runtime required).
 */
final class Autoloader
{
    public static function register(string $baseDir): void
    {
        spl_autoload_register(static function (string $class) use ($baseDir): void {
            $prefix = 'App\\';
            if (!str_starts_with($class, $prefix)) {
                return;
            }
            $relative = substr($class, strlen($prefix));
            $file = rtrim($baseDir, '/\\') . '/app/' . str_replace('\\', '/', $relative) . '.php';
            if (is_file($file)) {
                require_once $file;
            }
        });
    }
}
