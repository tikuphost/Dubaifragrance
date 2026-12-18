<?php
declare(strict_types=1);

namespace App\Core;

/**
 * Input validation helper for Malaysian addresses, MYR pricing, SKUs, and user data.
 */
final class Validator
{
    public const MALAYSIA_STATES = [
        'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang',
        'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor',
        'Terengganu', 'W.P. Kuala Lumpur', 'W.P. Labuan', 'W.P. Putrajaya',
    ];

    public static function email(string $value): bool
    {
        return filter_var(trim($value), FILTER_VALIDATE_EMAIL) !== false;
    }

    public static function malaysiaPostcode(string $value): bool
    {
        return (bool) preg_match('/^\d{5}$/', trim($value));
    }

    public static function malaysiaPhone(string $value): bool
    {
        $clean = preg_replace('/[\s\-()]/', '', trim($value));
        return (bool) preg_match('/^(\+?60|0)[1-9]\d{7,9}$/', (string) $clean);
    }

    public static function malaysiaState(string $value): bool
    {
        return in_array(trim($value), self::MALAYSIA_STATES, true);
    }

    public static function isEastMalaysia(string $state): bool
    {
        return in_array(trim($state), ['Sabah', 'Sarawak', 'W.P. Labuan'], true);
    }

    public static function money(mixed $value): bool
    {
        return is_numeric($value) && (float) $value >= 0 && (float) $value <= 999999.99;
    }

    public static function strongPassword(string $password): bool
    {
        return strlen($password) >= 10
            && preg_match('/[A-Z]/', $password)
            && preg_match('/[a-z]/', $password)
            && preg_match('/[0-9]/', $password);
    }

    public static function slug(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = (string) preg_replace('/[^a-z0-9]+/', '-', $slug);
        return trim($slug, '-');
    }
}
