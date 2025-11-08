<?php
require_once 'db.php';
header('Content-Type: application/json');

if (!isset($_GET['email'])) {
    echo json_encode([
        'success' => false,
        'message' => 'Email is required'
    ]);
    exit;
}

$email = $_GET['email'];

try {
    // Get all orders for the email
    $stmt = $pdo->prepare("
        SELECT o.*, oi.product_name, oi.quantity, oi.price,
        CASE 
            WHEN oi.product_name = 'T-Shirt' THEN 'images/tshirt.jpg'
            WHEN oi.product_name = 'Shoes' THEN 'images/shoes.jpg'
            WHEN oi.product_name = 'Watch' THEN 'images/watch.jpg'
            WHEN oi.product_name = 'Backpack' THEN 'images/backpack.jpg'
            ELSE 'images/placeholder.jpg'
        END as image_path
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        WHERE o.customer_email = ?
        ORDER BY o.order_date DESC
    ");
    $stmt->execute([$email]);
    
    $orders = [];
    $currentOrder = null;
    
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        if (!$currentOrder || $currentOrder['id'] !== $row['id']) {
            if ($currentOrder) {
                $orders[] = $currentOrder;
            }
            
            $currentOrder = [
                'id' => $row['id'],
                'customer_name' => $row['customer_name'],
                'customer_email' => $row['customer_email'],
                'customer_phone' => $row['customer_phone'],
                'shipping_address' => $row['shipping_address'],
                'city' => $row['city'],
                'pincode' => $row['pincode'],
                'total_amount' => $row['total_amount'],
                'order_date' => $row['order_date'],
                'status' => $row['status'],
                'items' => []
            ];
        }
        
        if ($row['product_name']) {
            $currentOrder['items'][] = [
                'product_name' => $row['product_name'],
                'quantity' => $row['quantity'],
                'price' => $row['price'],
                'image' => $row['image_path']
            ];
        }
    }
    
    if ($currentOrder) {
        $orders[] = $currentOrder;
    }

    echo json_encode([
        'success' => true,
        'orders' => $orders
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error fetching orders: ' . $e->getMessage()
    ]);
}