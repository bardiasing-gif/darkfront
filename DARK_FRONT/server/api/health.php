<?php
// DARK FRONT Phase 7: minimal API health check.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
http_response_code(200);
echo json_encode([
    'ok' => true,
    'game' => 'DARK FRONT',
    'apiVersion' => '0.1.0',
    'stage' => 'phase-7-foundation',
    'multiplayer' => 'not-enabled'
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
