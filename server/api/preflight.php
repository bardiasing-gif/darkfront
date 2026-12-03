<?php
// DARK FRONT Phase 19: hosting capability check. Does not expose paths or secrets.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

$checks = [
    'php_version' => [
        'required' => true,
        'ok' => version_compare(PHP_VERSION, '8.1.0', '>='),
        'message' => 'PHP 8.1 یا بالاتر'
    ],
    'json' => [
        'required' => true,
        'ok' => extension_loaded('json'),
        'message' => 'افزونه JSON'
    ],
    'openssl' => [
        'required' => true,
        'ok' => extension_loaded('openssl'),
        'message' => 'افزونه OpenSSL برای ارتباط امن'
    ],
    'pdo' => [
        'required' => true,
        'ok' => extension_loaded('pdo'),
        'message' => 'افزونه PDO'
    ],
    'pdo_mysql' => [
        'required' => false,
        'ok' => extension_loaded('pdo_mysql'),
        'message' => 'درایور MySQL برای فاز بک‌اند'
    ],
    'mbstring' => [
        'required' => false,
        'ok' => extension_loaded('mbstring'),
        'message' => 'افزونه MBstring برای متن فارسی'
    ],
    'curl' => [
        'required' => false,
        'ok' => extension_loaded('curl'),
        'message' => 'افزونه cURL برای درخواست‌های خروجی'
    ]
];

$ready = true;
foreach ($checks as $check) {
    if ($check['required'] && !$check['ok']) {
        $ready = false;
        break;
    }
}

http_response_code($ready ? 200 : 503);
echo json_encode([
    'ok' => $ready,
    'stage' => 'phase-19-server-readiness',
    'php' => PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION,
    'checks' => $checks,
    'note' => 'این بررسی فقط قابلیت‌های پایه هاست را می‌سنجد؛ دیتابیس، ورود امن سمت سرور و چندنفره هنوز راه‌اندازی نشده‌اند.'
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
