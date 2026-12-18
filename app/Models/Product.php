<?php
declare(strict_types=1);

namespace App\Models;

final class Product
{
    public static function effectivePrice(array $row): float
    {
        return isset($row['sale_price']) && $row['sale_price'] !== null && (float) $row['sale_price'] > 0
            ? (float) $row['sale_price']
            : (float) ($row['regular_price'] ?? 0);
    }

    public static function formatMyr(float $amount): string
    {
        return 'RM' . number_format($amount, 2);
    }
}
