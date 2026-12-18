<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Minimal .env loader that reads configuration outside the public web root.
 */
final class Env
{
    /** @var array<string, string> */
    private static array $values = [];
    private static bool $loaded = false;

    public static function load(string $envPath): void
    {
        if (self::$loaded || !is_file($envPath) || !is_readable($envPath)) {
            return;
        }
        $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines === false) {
            return;
        }
        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || str_starts_with($trimmed, '#')) {
                continue;
            }
            $pos = strpos($trimmed, '=');
            if ($pos === false) {
                continue;
            }
            $key = trim(substr($trimmed, 0, $pos));
            $raw = trim(substr($trimmed, $pos + 1));
            if (
                (str_starts_with($raw, '"') && str_ends_with($raw, '"')) ||
                (str_starts_with($raw, "'") && str_ends_with($raw, "'"))
            ) {
                $raw = substr($raw, 1, -1);
            }
            self::$values[$key] = $raw;
            if (getenv($key) === false) {
                $_ENV[$key] = $raw;
            }
        }
        self::$loaded = true;
    }

    public static function get(string $key, string $default = ''): string
    {
        $sys = getenv($key);
        if ($sys !== false && $sys !== '') {
            return (string) $sys;
        }
        return self::$values[$key] ?? $_ENV[$key] ?? $default;
    }

    public static function bool(string $key, bool $default = false): bool
    {
        $val = strtolower(self::get($key, $default ? 'true' : 'false'));
        return in_array($val, ['1', 'true', 'yes', 'on'], true);
    }
}
