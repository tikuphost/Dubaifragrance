<?php
declare(strict_types=1);

/**
 * DubaiFragrance.my — Hostinger Business Shared Hosting Installation Wizard
 * Safe & Non-Destructive:
 * - Checks PHP 8.2+ & required extensions
 * - Runs SQL migrations idempotently (never drops existing production tables)
 * - Creates the first Super Admin with strong password_hash()
 * - Writes .env outside public webroot (or root protected by .htaccess)
 * - Locks itself permanently via /storage/installed.lock
 */

$baseDir = dirname(__DIR__);
$lockFile = $baseDir . '/storage/installed.lock';

if (is_file($lockFile)) {
    http_response_code(403);
    exit('DubaiFragrance.my is already installed. Delete /storage/installed.lock via Hostinger File Manager only if intentionally re-configuring.');
}

session_start();
if (empty($_SESSION['install_csrf'])) {
    $_SESSION['install_csrf'] = bin2hex(random_bytes(32));
}

$requirements = [
    'PHP 8.2+' => version_compare(PHP_VERSION, '8.2.0', '>='),
    'PDO MySQL (pdo_mysql)' => extension_loaded('pdo_mysql'),
    'cURL (Billplz API)' => extension_loaded('curl'),
    'OpenSSL (HMAC-SHA256)' => extension_loaded('openssl'),
    'Mbstring' => extension_loaded('mbstring'),
    'Fileinfo (Secure Uploads)' => extension_loaded('fileinfo'),
    'JSON' => extension_loaded('json'),
    'Writable /storage' => is_writable($baseDir . '/storage') || @mkdir($baseDir . '/storage/logs', 0750, true),
    'Writable /public/uploads' => is_writable($baseDir . '/public/uploads') || @mkdir($baseDir . '/public/uploads', 0755, true),
];
$allRequirementsMet = !in_array(false, $requirements, true);

$error = null;
$success = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST' && $allRequirementsMet) {
    $csrf = (string) ($_POST['_csrf'] ?? '');
    if (!hash_equals((string) $_SESSION['install_csrf'], $csrf)) {
        $error = 'Invalid security token. Please reload the page and submit again.';
    } else {
        $dbHost = trim((string) ($_POST['db_host'] ?? '127.0.0.1'));
        $dbPort = (int) ($_POST['db_port'] ?? 3306);
        $dbName = trim((string) ($_POST['db_database'] ?? ''));
        $dbUser = trim((string) ($_POST['db_username'] ?? ''));
        $dbPass = (string) ($_POST['db_password'] ?? '');
        $appUrl = rtrim(trim((string) ($_POST['app_url'] ?? '')), '/');

        $adminName = trim((string) ($_POST['admin_name'] ?? ''));
        $adminEmail = strtolower(trim((string) ($_POST['admin_email'] ?? '')));
        $adminPassword = (string) ($_POST['admin_password'] ?? '');

        $billplzEnv = ($_POST['billplz_env'] ?? 'sandbox') === 'production' ? 'production' : 'sandbox';
        $billplzApiKey = trim((string) ($_POST['billplz_api_key'] ?? ''));
        $billplzCollection = trim((string) ($_POST['billplz_collection_id'] ?? ''));
        $billplzXSig = trim((string) ($_POST['billplz_x_signature_key'] ?? ''));
        $runSeed = isset($_POST['seed_sample_data']);

        if ($dbName === '' || $dbUser === '' || $adminName === '' || !filter_var($adminEmail, FILTER_VALIDATE_EMAIL)) {
            $error = 'Please complete all required database and Super Admin fields.';
        } elseif (strlen($adminPassword) < 10) {
            $error = 'Admin password must be at least 10 characters long.';
        } else {
            try {
                $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $dbHost, $dbPort, $dbName);
                $pdo = new PDO($dsn, $dbUser, $dbPass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);

                // Non-destructive migration execution
                $migrationFile = $baseDir . '/database/migrations/001_initial_schema.sql';
                $sql = (string) file_get_contents($migrationFile);
                $pdo->exec($sql);

                $stmt = $pdo->prepare('INSERT IGNORE INTO migrations (migration) VALUES (:m)');
                $stmt->execute(['m' => '001_initial_schema.sql']);

                if ($runSeed) {
                    $seedSql = (string) file_get_contents($baseDir . '/database/seeds/001_initial_seed.sql');
                    $pdo->exec($seedSql);
                }

                // Create Super Admin safely without overwriting existing admin records
                $existingAdmin = $pdo->prepare('SELECT id FROM admins WHERE email = :email LIMIT 1');
                $existingAdmin->execute(['email' => $adminEmail]);
                if (!$existingAdmin->fetchColumn()) {
                    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
                    $hash = password_hash($adminPassword, $algo);
                    $ins = $pdo->prepare(
                        'INSERT INTO admins (role_id, full_name, email, password_hash, is_active)
                         VALUES (1, :name, :email, :hash, 1)'
                    );
                    $ins->execute([
                        'name' => $adminName,
                        'email' => $adminEmail,
                        'hash' => $hash,
                    ]);
                }

                $appKey = bin2hex(random_bytes(32));
                $envLines = [
                    'APP_NAME="DubaiFragrance.my"',
                    'APP_ENV=production',
                    'APP_DEBUG=false',
                    'APP_URL="' . addslashes($appUrl ?: 'https://dubaifragrance.my') . '"',
                    'APP_TIMEZONE="Asia/Kuala_Lumpur"',
                    'APP_CURRENCY="MYR"',
                    'APP_CURRENCY_SYMBOL="RM"',
                    'APP_KEY="' . $appKey . '"',
                    '',
                    'DB_HOST="' . addslashes($dbHost) . '"',
                    'DB_PORT="' . $dbPort . '"',
                    'DB_DATABASE="' . addslashes($dbName) . '"',
                    'DB_USERNAME="' . addslashes($dbUser) . '"',
                    'DB_PASSWORD="' . addslashes($dbPass) . '"',
                    'DB_CHARSET="utf8mb4"',
                    '',
                    'BILLPLZ_ENV="' . $billplzEnv . '"',
                    'BILLPLZ_API_KEY="' . addslashes($billplzApiKey) . '"',
                    'BILLPLZ_COLLECTION_ID="' . addslashes($billplzCollection) . '"',
                    'BILLPLZ_X_SIGNATURE_KEY="' . addslashes($billplzXSig) . '"',
                    '',
                    'SESSION_NAME="df_sid"',
                    'SESSION_LIFETIME="7200"',
                    'SESSION_SECURE="true"',
                ];

                file_put_contents($baseDir . '/.env', implode("\n", $envLines) . "\n", LOCK_EX);
                @chmod($baseDir . '/.env', 0600);
                file_put_contents($lockFile, 'Installed at ' . date('c') . "\n", LOCK_EX);

                $success = 'DubaiFragrance.my has been installed successfully. The installer is now locked. Delete the /install folder for maximum hardening.';
            } catch (\Throwable $e) {
                $error = 'Installation error: ' . $e->getMessage();
            }
        }
    }
}
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Install DubaiFragrance.my — Hostinger Setup Wizard</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
        body { background: #FFF7EF; color: #28201F; font-family: system-ui, -apple-system, sans-serif; }
        .df-header { background: #4B111B; color: #FFF7EF; border-bottom: 3px solid #E5C18A; }
        .btn-burgundy { background: #4B111B; color: #FFF7EF; border: none; }
        .btn-burgundy:hover { background: #2B080D; color: #E5C18A; }
    </style>
</head>
<body>
<header class="df-header py-4 mb-4">
    <div class="container">
        <h1 class="h3 mb-1">DubaiFragrance.my — Hostinger Installation Wizard</h1>
        <p class="mb-0 small opacity-75">PHP 8.2+ · MySQL 8+ · Non-Destructive Schema Setup · Billplz Malaysia</p>
    </div>
</header>
<main class="container pb-5" style="max-width: 820px;">
    <?php if ($error): ?>
        <div class="alert alert-danger"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
    <?php endif; ?>
    <?php if ($success): ?>
        <div class="alert alert-success">
            <p class="mb-2"><?= htmlspecialchars($success, ENT_QUOTES, 'UTF-8') ?></p>
            <a href="/" class="btn btn-burgundy btn-sm me-2">Open Storefront</a>
            <a href="/admin/login" class="btn btn-outline-dark btn-sm">Open Admin Panel</a>
        </div>
    <?php else: ?>
        <div class="card border-0 shadow-sm mb-4">
            <div class="card-body">
                <h2 class="h5 mb-3">1. Server Environment Verification</h2>
                <div class="row g-2">
                    <?php foreach ($requirements as $label => $passed): ?>
                        <div class="col-md-6">
                            <div class="d-flex justify-content-between border rounded px-3 py-2 bg-white">
                                <span><?= htmlspecialchars($label, ENT_QUOTES, 'UTF-8') ?></span>
                                <strong class="<?= $passed ? 'text-success' : 'text-danger' ?>"><?= $passed ? 'OK' : 'Missing' ?></strong>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>

        <form method="post" class="card border-0 shadow-sm">
            <div class="card-body p-4">
                <input type="hidden" name="_csrf" value="<?= htmlspecialchars((string) $_SESSION['install_csrf'], ENT_QUOTES, 'UTF-8') ?>">
                <h2 class="h5 mb-3">2. MySQL 8+ Database Connection (Hostinger hPanel)</h2>
                <div class="row g-3 mb-4">
                    <div class="col-md-8"><label class="form-label">Database Host</label><input class="form-control" name="db_host" value="127.0.0.1" required></div>
                    <div class="col-md-4"><label class="form-label">Port</label><input class="form-control" name="db_port" value="3306" required></div>
                    <div class="col-md-4"><label class="form-label">Database Name</label><input class="form-control" name="db_database" required></div>
                    <div class="col-md-4"><label class="form-label">Database User</label><input class="form-control" name="db_username" required></div>
                    <div class="col-md-4"><label class="form-label">Database Password</label><input type="password" class="form-control" name="db_password"></div>
                    <div class="col-12"><label class="form-label">Production Store URL</label><input class="form-control" name="app_url" value="https://dubaifragrance.my" required></div>
                </div>

                <h2 class="h5 mb-3">3. Initial Super Admin Account</h2>
                <div class="row g-3 mb-4">
                    <div class="col-md-4"><label class="form-label">Full Name</label><input class="form-control" name="admin_name" required></div>
                    <div class="col-md-4"><label class="form-label">Admin Email</label><input type="email" class="form-control" name="admin_email" required></div>
                    <div class="col-md-4"><label class="form-label">Strong Password (10+ chars)</label><input type="password" class="form-control" name="admin_password" minlength="10" required></div>
                </div>

                <h2 class="h5 mb-3">4. Billplz Gateway Configuration (Optional now, editable in .env)</h2>
                <div class="row g-3 mb-4">
                    <div class="col-md-3">
                        <label class="form-label">Environment</label>
                        <select class="form-select" name="billplz_env">
                            <option value="sandbox" selected>Sandbox (Recommended)</option>
                            <option value="production">Production (Live MYR)</option>
                        </select>
                    </div>
                    <div class="col-md-3"><label class="form-label">API Secret Key</label><input type="password" class="form-control" name="billplz_api_key"></div>
                    <div class="col-md-3"><label class="form-label">Collection ID</label><input class="form-control" name="billplz_collection_id"></div>
                    <div class="col-md-3"><label class="form-label">X Signature Key</label><input type="password" class="form-control" name="billplz_x_signature_key"></div>
                </div>

                <div class="form-check mb-4">
                    <input class="form-check-input" type="checkbox" name="seed_sample_data" id="seedCheck" checked>
                    <label class="form-check-label" for="seedCheck">Seed initial RBAC roles, Malaysian shipping zones, luxury Dubai perfume brands, and sample catalogue</label>
                </div>

                <button type="submit" class="btn btn-burgundy px-4 py-2" <?= $allRequirementsMet ? '' : 'disabled' ?>>
                    Run Safe Installation &amp; Lock Installer
                </button>
            </div>
        </form>
    <?php endif; ?>
</main>
</body>
</html>
