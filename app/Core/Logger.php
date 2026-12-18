<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Structured file logger with automatic secret redaction.
 */
final class Logger
{
    private const REDACT_KEYS = ['password', 'api_key', 'x_signature_key', 'token', 'secret', 'authorization'];

    public static function info(string $message, array $context = [], string $channel = 'app'): void
    {
        self::write('INFO', $message, $context, $channel);
    }

    public static function warning(string $message, array $context = [], string $channel = 'app'): void
    {
        self::write('WARNING', $message, $context, $channel);
    }

    public static function error(string $message, array $context = [], string $channel = 'app'): void
    {
        self::write('ERROR', $message, $context, $channel);
    }

    private static function write(string $level, string $message, array $context, string $channel): void
    {
        $logDir = dirname(__DIR__, 2) . '/storage/logs';
        if (!is_dir($logDir)) {
            @mkdir($logDir, 0750, true);
        }
        $safeChannel = preg_replace('/[^a-z0-9_-]/i', '', $channel) ?: 'app';
        $file = $logDir . '/' . $safeChannel . '-' . date('Y-m-d') . '.log';
        $sanitized = self::sanitize($context);
        $line = sprintf(
            "[%s] %s: %s %s\n",
            date('c'),
            $level,
            $message,
            $sanitized !== [] ? json_encode($sanitized, JSON_UNESCAPED_SLASHES) : ''
        );
        @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
    }

    private static function sanitize(array $data): array
    {
        $out = [];
        foreach ($data as $k => $v) {
            $lk = strtolower((string) $k);
            $redact = false;
            foreach (self::REDACT_KEYS as $needle) {
                if (str_contains($lk, $needle)) {
                    $redact = true;
                    break;
                }
            }
            if ($redact) {
                $out[$k] = '[REDACTED]';
            } elseif (is_array($v)) {
                $out[$k] = self::sanitize($v);
            } else {
                $out[$k] = $v;
            }
        }
        return $out;
    }
}
