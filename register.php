<?php
require_once 'db.php';

// Simple registration handler
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: register.html');
    exit;
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$password2 = $_POST['password2'] ?? '';

// Basic validation
if (!$name || !$email || !$password) {
    echo 'All fields are required.';
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo 'Invalid email address.';
    exit;
}
if ($password !== $password2) {
    echo 'Passwords do not match.';
    exit;
}
if (strlen($password) < 6) {
    echo 'Password should be at least 6 characters.';
    exit;
}

try {
    // Check if email already exists
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo 'An account with this email already exists. <a href="login.html">Login</a>';
        exit;
    }

    // Insert user
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
    $stmt->execute([$name, $email, $hash]);

    // Redirect to login with indicator
    header('Location: login.html?registered=1');
    exit;
} catch (Exception $e) {
    echo 'Registration failed: ' . htmlspecialchars($e->getMessage());
    exit;
}
?>