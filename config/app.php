<?php
declare(strict_types=1);

return [
    'name' => \App\Core\Env::get('APP_NAME', 'DubaiFragrance.my'),
    'env' => \App\Core\Env::get('APP_ENV', 'production'),
    'debug' => \App\Core\Env::bool('APP_DEBUG', false),
    'url' => rtrim(\App\Core\Env::get('APP_URL', 'https://dubaifragrance.my'), '/'),
    'timezone' => \App\Core\Env::get('APP_TIMEZONE', 'Asia/Kuala_Lumpur'),
    'currency' => \App\Core\Env::get('APP_CURRENCY', 'MYR'),
    'currency_symbol' => \App\Core\Env::get('APP_CURRENCY_SYMBOL', 'RM'),
    'key' => \App\Core\Env::get('APP_KEY', ''),
    'session' => [
        'name' => \App\Core\Env::get('SESSION_NAME', 'df_sid'),
        'lifetime' => (int) \App\Core\Env::get('SESSION_LIFETIME', '7200'),
        'secure' => \App\Core\Env::bool('SESSION_SECURE', true),
    ],
];
