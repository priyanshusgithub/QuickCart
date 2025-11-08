// Get cart items and display them in the checkout page
function displayCheckoutItems() {
    const cart = getCart();
    const checkoutItems = document.getElementById("checkout-items");
    const checkoutTotal = document.getElementById("checkout-total");
    
    if (!checkoutItems || !cart.length) {
        window.location.href = "cart.html";
        return;
    }

    checkoutItems.innerHTML = cart.map(item => `
        <div class="checkout-item">
            <img src="${item.image}" alt="${item.name}" class="checkout-item-image">
            <div class="checkout-item-details">
                <h4>${item.name}</h4>
                <p>Quantity: ${item.qty}</p>
                <p>Price: ₹${item.price} × ${item.qty}</p>
                <p><strong>Subtotal: ₹${item.price * item.qty}</strong></p>
            </div>
        </div>
    `).join("");

    const total = cart.reduce((t, i) => t + i.price * i.qty, 0);
    checkoutTotal.textContent = total;
}

// Handle form submission
document.getElementById("checkout-form")?.addEventListener("submit", function(e) {
    e.preventDefault();

    // Before placing an order, ensure the user is logged in.
    fetch('auth.php')
        .then(r => r.json())
        .then(auth => {
            if (!auth.logged_in) {
                // Redirect to login and return here after login
                const returnUrl = encodeURIComponent('checkout.html');
                window.location.href = `login.html?return=${returnUrl}`;
                return;
            }

            // User is logged in — collect form and submit order
            const formData = {
                name: document.getElementById("name").value,
                email: document.getElementById("email").value,
                phone: document.getElementById("phone").value,
                address: document.getElementById("address").value,
                city: document.getElementById("city").value,
                pincode: document.getElementById("pincode").value
            };

            const cart = getCart();
            const total = cart.reduce((t, i) => t + i.price * i.qty, 0);

            // Create order object
            const order = {
                items: cart,
                total: total,
                customer: formData
            };

            // Send order to server
            return fetch('place_order.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(order)
            });
        })
        .then(response => response ? response.json() : null)
        .then(data => {
            if (!data) return; // redirected to login
            if (data.success) {
                // Clear cart
                localStorage.removeItem("cart");
                
                // Show success message and redirect
                alert("Order placed successfully! Your order ID is: #" + data.orderId);
                window.location.href = "index.html";
            } else {
                throw new Error(data.message || 'Failed to place order');
            }
        })
        .catch(error => {
            if (error && error.message) alert("Error placing order: " + error.message);
        });
});

// Initialize checkout page
if (document.getElementById("checkout-items")) {
    displayCheckoutItems();
}
