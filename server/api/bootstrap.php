<?php
declare(strict_types=1);

function df_json(int $status, array $data): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function df_b64url_decode(string $value): string|false {
    $pad = strlen($value) % 4;
    if ($pad) $value .= str_repeat('=', 4 - $pad);
    return base64_decode(strtr($value, '-_', '+/'), true);
}
function df_firebase_user(): array {
    $project = getenv('FIREBASE_PROJECT_ID') ?: '';
    if ($project === '') df_json(503, ['ok'=>false,'error'=>'server_not_configured','message'=>'FIREBASE_PROJECT_ID تنظیم نشده است.']);
    $header = function_exists('getallheaders') ? getallheaders() : [];
    $authHeader = $header['Authorization'] ?? $header['authorization'] ?? ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if (!preg_match('/^Bearer\s+(.+)$/i', trim($authHeader), $m)) df_json(401, ['ok'=>false,'error'=>'missing_bearer_token']);
    $token = $m[1];
    $parts = explode('.', $token);
    if (count($parts) !== 3) df_json(401, ['ok'=>false,'error'=>'invalid_token']);
    $head = json_decode((string)df_b64url_decode($parts[0]), true);
    $claims = json_decode((string)df_b64url_decode($parts[1]), true);
    if (!is_array($head) || !is_array($claims) || ($head['alg'] ?? '') !== 'RS256' || empty($head['kid'])) df_json(401, ['ok'=>false,'error'=>'invalid_token']);
    $now = time();
    if (($claims['aud'] ?? '') !== $project || ($claims['iss'] ?? '') !== 'https://securetoken.google.com/'.$project || empty($claims['sub']) || strlen((string)$claims['sub']) > 128 || (int)($claims['exp'] ?? 0) <= $now || (int)($claims['iat'] ?? 0) > $now + 60 || (int)($claims['auth_time'] ?? 0) > $now + 60) df_json(401, ['ok'=>false,'error'=>'token_claims_invalid']);
    if (!function_exists('curl_init')) df_json(503, ['ok'=>false,'error'=>'curl_required']);
    $cache = sys_get_temp_dir().'/darkfront_firebase_certs.json';
    $certs = null;
    if (is_file($cache) && filemtime($cache) > $now - 1800) $certs = json_decode((string)file_get_contents($cache), true);
    if (!is_array($certs)) {
        $ch = curl_init('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>5, CURLOPT_CONNECTTIMEOUT=>3]);
        $body = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE); curl_close($ch);
        if (!is_string($body) || $code !== 200 || !is_array($certs = json_decode($body, true))) df_json(503, ['ok'=>false,'error'=>'certificate_service_unavailable']);
        @file_put_contents($cache, $body, LOCK_EX);
    }
    $cert = $certs[$head['kid']] ?? null;
    $key = is_string($cert) ? openssl_pkey_get_public($cert) : false;
    $signature = df_b64url_decode($parts[2]);
    if (!$key || $signature === false || openssl_verify($parts[0].'.'.$parts[1], $signature, $key, OPENSSL_ALGO_SHA256) !== 1) df_json(401, ['ok'=>false,'error'=>'token_signature_invalid']);
    return ['uid'=>(string)$claims['sub'], 'email'=>(string)($claims['email'] ?? ''), 'name'=>(string)($claims['name'] ?? '')];
}
function df_db(): PDO {
    $host=getenv('DB_HOST') ?: ''; $name=getenv('DB_NAME') ?: ''; $user=getenv('DB_USER') ?: ''; $pass=getenv('DB_PASS') ?: '';
    if (!$host || !$name || !$user) df_json(503, ['ok'=>false,'error'=>'database_not_configured','message'=>'تنظیمات دیتابیس روی سرور کامل نیست.']);
    try { return new PDO("mysql:host={$host};dbname={$name};charset=utf8mb4", $user, $pass, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES=>false, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]); }
    catch (Throwable $e) { error_log('DARK FRONT database connection failed: '.$e->getMessage()); df_json(503, ['ok'=>false,'error'=>'database_unavailable']); }
}
