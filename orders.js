function fetchOrders() {
    const email = document.getElementById('email').value;
    if (!email) {
        alert('Please enter your email address');
        return;
    }

    // Show loading state
    const ordersList = document.getElementById('orders-list');
    ordersList.innerHTML = '<div class="order-card">Loading...</div>';

    // Fetch orders from server
    fetch(`orders.php?email=${encodeURIComponent(email)}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                displayOrders(data.orders);
            } else {
                throw new Error(data.message || 'Failed to fetch orders');
            }
        })
        .catch(error => {
            ordersList.innerHTML = `
                <div class="no-orders">
                    <h3>Error</h3>
                    <p>${error.message}</p>
                </div>
            `;
        });
}

function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list');
    
    if (!orders || orders.length === 0) {
        ordersList.innerHTML = `
            <div class="no-orders">
                <h3>No Orders Found</h3>
                <p>We couldn't find any orders associated with this email address.</p>
            </div>
        `;
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <h3>Order #${order.id}</h3>
                    <p>Placed on: ${new Date(order.order_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</p>
                </div>
                <span class="status-badge status-${order.status.toLowerCase()}">
                    ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
            </div>
            
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <img src="${item.image}" alt="${item.product_name}" 
                             onerror="this.src='images/placeholder.jpg'"
                             style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px;">
                        <div class="order-item-details">
                            <h4 style="margin: 0 0 8px 0;">${item.product_name}</h4>
                            <p style="margin: 4px 0;">Quantity: ${item.quantity}</p>
                            <p style="margin: 4px 0;">Price: ₹${item.price}</p>
                            <p style="margin: 4px 0;"><strong>Subtotal: ₹${item.quantity * item.price}</strong></p>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee;">
                <p><strong>Shipping Address:</strong></p>
                <p>${order.shipping_address}</p>
                <p>${order.city} - ${order.pincode}</p>
            </div>
            
            <div style="margin-top: 15px; text-align: right;">
                <h3>Total: ₹${order.total_amount}</h3>
            </div>
        </div>
    `).join('');
}
