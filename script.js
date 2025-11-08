// ---- PRODUCTS ---- //
const products = [
  { id: 1, name: "T-Shirt", price: 799, image: "images/tshirt.jpg" },
  { id: 2, name: "Shoes", price: 1499, image: "images/shoes.jpg" },
  { id: 3, name: "Watch", price: 999, image: "images/watch.jpg" },
  { id: 4, name: "Backpack", price: 1199, image: "images/backpack.jpg" },
  { id: 5, name: "Dumbbell", price: 1299, image: "images/dumbell.jpg" },
  { id: 6, name: "Headphones", price: 999, image: "images/headphone.jpg" },
  { id: 7, name: "PlayStation", price: 49999, image: "images/playstation.jpg" },
  { id: 8, name: "Wallet", price: 599, image: "images/wallet.jpg" },
  
];

// ---- RENDER PRODUCTS ---- //
const productList = document.getElementById("product-list");
if (productList) {
  productList.innerHTML = products.map(p => `
    <div class="card">
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">₹${p.price}</p>
      <button class="btn" onclick="addToCart(${p.id})">Add to Cart</button>
    </div>
  `).join("");
}

// ---- CART FUNCTIONS ---- //
function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id) {
  const cart = getCart();
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  alert(`${product.name} added to cart!`);
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== id);
  saveCart(cart);
  location.reload(); // Refresh cart page
}

function updateQuantity(id, change) {
  const cart = getCart();
  const item = cart.find(item => item.id === id);
  if (item) {
    item.qty += change;
    if (item.qty <= 0) {
      removeFromCart(id);
      return;
    }
    saveCart(cart);
    location.reload(); // Refresh cart page
  }
}

function clearCart() {
  if (confirm("Are you sure you want to clear your cart?")) {
    localStorage.removeItem("cart");
    location.reload();
  }
}

// ---- UPDATE CART COUNT ---- //
function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const countElem = document.getElementById("cart-count");
  if (countElem) countElem.textContent = count;
}

// ---- SHOW CART PAGE ---- //
const cartItemsContainer = document.getElementById("cart-items");
if (cartItemsContainer) {
  const cart = getCart();
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) checkoutBtn.disabled = true;
  } else {
    cartItemsContainer.innerHTML = cart.map(item => `
      <div class="card cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p class="price">₹${item.price}</p>
          <div class="qty-controls">
            <button class="btn-sm" onclick="updateQuantity(${item.id}, -1)">-</button>
            <span class="qty-display">${item.qty}</span>
            <button class="btn-sm" onclick="updateQuantity(${item.id}, 1)">+</button>
          </div>
          <p><strong>Subtotal: ₹${item.price * item.qty}</strong></p>
          <button class="btn-remove" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>
    `).join("");
    
    const total = cart.reduce((t, i) => t + i.price * i.qty, 0);
    document.getElementById("cart-total").textContent = total;
  }
}

// ---- CHECKOUT FUNCTIONALITY ---- //
const checkoutBtn = document.getElementById("checkout-btn");
if (checkoutBtn) {
  checkoutBtn.addEventListener("click", function() {
    const cart = getCart();
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    
    const total = cart.reduce((t, i) => t + i.price * i.qty, 0);
    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
    
    window.location.href = "checkout.html";
  });
}

// Initialize cart count on page load
updateCartCount();