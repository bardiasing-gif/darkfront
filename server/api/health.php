<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store, max-age=0'); header('X-Content-Type-Options: nosniff');
echo json_encode(['ok'=>true,'game'=>'DARK FRONT','apiVersion'=>'0.3.0','stage'=>'phase-20-account-backend-bootstrap','databaseConfigured'=>(bool)(getenv('DB_HOST') && getenv('DB_NAME') && getenv('DB_USER')),'firebaseConfigured'=>(bool)getenv('FIREBASE_PROJECT_ID'),'multiplayer'=>'not-enabled'], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
