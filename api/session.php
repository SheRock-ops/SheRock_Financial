
<?php
/* =========================================
   SHEROCK FINANCIAL 2.0
   Authentication Session API
========================================= */

// Start the existing PHP session.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Return a JSON response.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Only allow GET requests.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    header('Allow: GET');

    echo json_encode([
        'error' => 'Method not allowed'
    ]);

    exit;
}

// Check whether the user is authenticated.
$isLoggedIn = isset($_SESSION['user_id']);

// Return the current authentication status.
echo json_encode([
    'isLoggedIn' => $isLoggedIn,
    'firstName' => $isLoggedIn
        ? ($_SESSION['first_name'] ?? '')
        : null
]);
