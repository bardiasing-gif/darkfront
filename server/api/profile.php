<?php
declare(strict_types=1);
require_once __DIR__.'/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
if (!in_array($_SERVER['REQUEST_METHOD'], ['GET','PUT'], true)) df_json(405, ['ok'=>false,'error'=>'method_not_allowed']);
$user = df_firebase_user();
$db = df_db();
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $q=$db->prepare('SELECT profile_json, updated_at FROM player_profiles WHERE firebase_uid = ? LIMIT 1');
    $q->execute([$user['uid']]); $row=$q->fetch();
    if (!$row) df_json(200, ['ok'=>true,'exists'=>false,'profile'=>null]);
    $profile=json_decode((string)$row['profile_json'], true);
    if (!is_array($profile)) df_json(500, ['ok'=>false,'error'=>'stored_profile_invalid']);
    df_json(200, ['ok'=>true,'exists'=>true,'profile'=>$profile,'updatedAt'=>$row['updated_at']]);
}
$length=(int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($length > 65536) df_json(413, ['ok'=>false,'error'=>'payload_too_large']);
$body=file_get_contents('php://input');
$input=json_decode($body ?: '', true);
$profile=$input['profile'] ?? null;
if (!is_array($profile) || array_is_list($profile) || count($profile)>30) df_json(400, ['ok'=>false,'error'=>'invalid_profile']);
$name=trim((string)($profile['name'] ?? ''));
if (mb_strlen($name, 'UTF-8') < 2 || mb_strlen($name, 'UTF-8') > 18) df_json(400, ['ok'=>false,'error'=>'invalid_name']);
// This is account backup/sync only. Values remain client-originated and are NOT authoritative for PvP/economy.
$encoded=json_encode($profile, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if (!is_string($encoded) || strlen($encoded)>60000) df_json(413, ['ok'=>false,'error'=>'profile_too_large']);
$q=$db->prepare('INSERT INTO player_profiles (firebase_uid, email, display_name, profile_json, updated_at) VALUES (:uid,:email,:name,:profile,UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE email=VALUES(email), display_name=VALUES(display_name), profile_json=VALUES(profile_json), updated_at=UTC_TIMESTAMP()');
$q->execute([':uid'=>$user['uid'], ':email'=>$user['email'], ':name'=>$name, ':profile'=>$encoded]);
df_json(200, ['ok'=>true,'saved'=>true,'updatedAt'=>gmdate('Y-m-d H:i:s')]);
