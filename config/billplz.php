<?php
declare(strict_types=1);

$env = strtolower(\App\Core\Env::get('BILLPLZ_ENV', 'sandbox'));
$isProduction = $env === 'production';

return [
    'env' => $isProduction ? 'production' : 'sandbox',
    'base_url' => $isProduction
        ? 'https://www.billplz.com/api/v3'
        : 'https://www.billplz-sandbox.com/api/v3',
    'api_key' => \App\Core\Env::get('BILLPLZ_API_KEY', ''),
    'collection_id' => \App\Core\Env::get('BILLPLZ_COLLECTION_ID', ''),
    'x_signature_key' => \App\Core\Env::get('BILLPLZ_X_SIGNATURE_KEY', ''),
    'timeout_seconds' => 25,
];
