<?php
// DARK FRONT Phase 19: public, non-sensitive API health check.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

http_response_code(200);
echo json_encode([
    'ok' => true,
    'game' => 'DARK FRONT',
    'apiVersion' => '0.2.0',
    'stage' => 'phase-19-server-readiness',
    'multiplayer' => 'not-enabled',
    'database' => 'not-configured'
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
