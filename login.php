<?php
session_start();
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: login.html');
    exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$returnTo = trim($_POST['return_to'] ?? '');

if (!$email || !$password) {
    echo 'Email and password are required.';
    exit;
}

try {
    $stmt = $pdo->prepare('SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($user && password_verify($password, $user['password_hash'])) {
        // Successful login
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_email'] = $user['email'];

        if ($returnTo) {
            // Basic safety: only allow internal redirects
            $allowed = ['index.html', 'checkout.html', 'cart.html', 'orders.html'];
            $u = basename($returnTo);
            if (in_array($u, $allowed)) {
                header('Location: ' . $u);
                exit;
            }
        }

        header('Location: index.html');
        exit;
    } else {
        echo 'Invalid credentials.';
        exit;
    }
} catch (Exception $e) {
    echo 'Login error: ' . htmlspecialchars($e->getMessage());
    exit;
}
?>
