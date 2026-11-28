// Change this to the restaurant's WhatsApp number, with country code and no + sign.
const WHATSAPP_NUMBER = "9779800000000";

const dishes = [
  { id: 1, name: "Thakali Khana Set", category: "Mains", price: 450, emoji: "🍛", description: "Dal, rice, seasonal tarkari, greens and tomato achar." },
  { id: 2, name: "Chicken Sekuwa", category: "Mains", price: 380, emoji: "🍢", description: "Smoky, spiced chicken grilled and served with achar." },
  { id: 3, name: "Veg Momo", category: "Snacks", price: 180, emoji: "🥟", description: "Steamed dumplings with fresh tomato sesame sauce." },
  { id: 4, name: "Chicken Momo", category: "Snacks", price: 220, emoji: "🥟", description: "Juicy chicken dumplings, steamed to order." },
  { id: 5, name: "Aloo Tama", category: "Mains", price: 260, emoji: "🥘", description: "Bamboo shoots and potato in a tangy Nepali curry." },
  { id: 6, name: "Sel Roti & Achar", category: "Snacks", price: 140, emoji: "🍩", description: "Golden rice bread with house-made potato achar." },
  { id: 7, name: "Masala Chiya", category: "Drinks", price: 70, emoji: "☕", description: "Slow-brewed black tea with milk and warm spices." },
  { id: 8, name: "Fresh Lemon Soda", category: "Drinks", price: 120, emoji: "🍋", description: "Fresh lemon, a little sweetness, and sparkling soda." },
  { id: 9, name: "Juju Dhau", category: "Desserts", price: 150, emoji: "🍮", description: "Rich, creamy king curd from Bhaktapur." }
];

let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("thakali-cart") || "{}") || {};
const grid = document.querySelector("#menu-grid");
const filters = document.querySelector("#filters");
const searchInput = document.querySelector("#search");
const overlay = document.querySelector("#overlay");
const toast = document.querySelector("#toast");

function categories() { return ["All", ...new Set(dishes.map(dish => dish.category))]; }
function renderFilters() {
  filters.innerHTML = categories().map(category => `<button class="filter ${category === activeCategory ? "active" : ""}" data-category="${category}">${category}</button>`).join("");
}
function renderMenu() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = dishes.filter(dish => (activeCategory === "All" || dish.category === activeCategory) && `${dish.name} ${dish.description}`.toLowerCase().includes(query));
  grid.innerHTML = visible.length ? visible.map(dish => `<article class="dish-card"><div class="dish-art"><span class="food-emoji" aria-hidden="true">${dish.emoji}</span></div><div class="dish-info"><div class="dish-top"><h3>${dish.name}</h3><span class="price">Rs ${dish.price}</span></div><p>${dish.description}</p><button class="add-button" data-add="${dish.id}">＋ Add to order</button></div></article>`).join("") : `<p class="empty-state">No dishes found. Try another search.</p>`;
}
function saveCart() { localStorage.setItem("thakali-cart", JSON.stringify(cart)); renderCart(); }
function quantityTotal() { return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0); }
function renderCart() {
  document.querySelector("#cart-count").textContent = quantityTotal();
  const items = dishes.filter(dish => cart[dish.id]);
  document.querySelector("#cart-items").innerHTML = items.length ? items.map(dish => `<div class="cart-row"><div><h3>${dish.name}</h3><small>Rs ${dish.price} each · Rs ${dish.price * cart[dish.id]}</small></div><div class="quantity"><button data-change="${dish.id}" data-by="-1" aria-label="Remove one ${dish.name}">−</button><span>${cart[dish.id]}</span><button data-change="${dish.id}" data-by="1" aria-label="Add one ${dish.name}">＋</button></div></div>`).join("") : `<p class="cart-empty">Your order is empty for now.<br>Pick a favourite from the menu to get started.</p>`;
  const total = items.reduce((sum, dish) => sum + dish.price * cart[dish.id], 0);
  document.querySelector("#cart-total").textContent = `Rs ${total.toLocaleString("en-IN")}`;
  document.querySelector("#checkout").disabled = !items.length;
  document.querySelector("#checkout").style.opacity = items.length ? "1" : ".5";
}
function showToast(message) { toast.textContent = message; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); }

filters.addEventListener("click", event => { const button = event.target.closest("[data-category]"); if (!button) return; activeCategory = button.dataset.category; renderFilters(); renderMenu(); });
searchInput.addEventListener("input", renderMenu);
grid.addEventListener("click", event => { const button = event.target.closest("[data-add]"); if (!button) return; const id = Number(button.dataset.add); cart[id] = (cart[id] || 0) + 1; saveCart(); showToast("Added to your order"); });
document.querySelector("#cart-items").addEventListener("click", event => { const button = event.target.closest("[data-change]"); if (!button) return; const id = Number(button.dataset.change); cart[id] = (cart[id] || 0) + Number(button.dataset.by); if (cart[id] <= 0) delete cart[id]; saveCart(); });
document.querySelector("#open-cart").addEventListener("click", () => { overlay.hidden = false; document.body.style.overflow = "hidden"; });
function closeCart() { overlay.hidden = true; document.body.style.overflow = ""; }
document.querySelector("#close-cart").addEventListener("click", closeCart);
overlay.addEventListener("click", event => { if (event.target === overlay) closeCart(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !overlay.hidden) closeCart(); });
document.querySelector("#clear-cart").addEventListener("click", () => { cart = {}; saveCart(); });
document.querySelector("#checkout").addEventListener("click", () => {
  const items = dishes.filter(dish => cart[dish.id]);
  if (!items.length) return;
  const lines = items.map(dish => `• ${cart[dish.id]} × ${dish.name} — Rs ${dish.price * cart[dish.id]}`);
  const total = items.reduce((sum, dish) => sum + dish.price * cart[dish.id], 0);
  const message = `Namaste! I'd like to place an order from Thakali House:\n\n${lines.join("\n")}\n\nSubtotal: Rs ${total}\n\nPlease confirm availability and delivery/pickup details.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
});

renderFilters(); renderMenu(); renderCart();
