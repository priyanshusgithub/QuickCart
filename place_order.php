<?php
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $data = json_decode(file_get_contents('php://input'), true);
        
        if (!$data) {
            throw new Exception('Invalid data received');
        }

        // Begin transaction
        $pdo->beginTransaction();

        // Insert order
        $stmt = $pdo->prepare("INSERT INTO orders (
            customer_name, customer_email, customer_phone, 
            shipping_address, city, pincode, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?)");

        $stmt->execute([
            $data['customer']['name'],
            $data['customer']['email'],
            $data['customer']['phone'],
            $data['customer']['address'],
            $data['customer']['city'],
            $data['customer']['pincode'],
            $data['total']
        ]);

        $orderId = $pdo->lastInsertId();

        // Insert order items
        $stmt = $pdo->prepare("INSERT INTO order_items (
            order_id, product_name, quantity, price
        ) VALUES (?, ?, ?, ?)");

        foreach ($data['items'] as $item) {
            $stmt->execute([
                $orderId,
                $item['name'],
                $item['qty'],
                $item['price']
            ]);
        }

        // Commit transaction
        $pdo->commit();

        echo json_encode([
            'success' => true,
            'message' => 'Order placed successfully',
            'orderId' => $orderId
        ]);

    } catch (Exception $e) {
        // Rollback transaction on error
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error processing order: ' . $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed'
    ]);
}
?>