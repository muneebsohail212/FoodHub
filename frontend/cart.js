renderLayout("cart");

const cartList = document.getElementById("cart-list");
const cartEmpty = document.getElementById("cart-empty");
const subtotalEl = document.getElementById("cart-subtotal");
const deliveryEl = document.getElementById("cart-delivery");
const totalEl = document.getElementById("cart-total");
const hintEl = document.getElementById("free-hint");
const messageEl = document.getElementById("message");
const form = document.getElementById("checkout-form");
const ordersList = document.getElementById("orders-list");
const ordersEmpty = document.getElementById("orders-empty");

let menu = [];
let freeOver = 1500;
let fee = 100;

function say(text, ok) {
  messageEl.textContent = text;
  messageEl.className = "message " + (ok ? "ok" : "err");
}

function renderCart() {
  const cart = Cart.read();
  const ids = Object.keys(cart).filter((id) => menu.some((m) => m.id === Number(id)));
  cartList.innerHTML = "";
  cartEmpty.hidden = ids.length > 0;

  let subtotal = 0;
  ids.forEach((id) => {
    const m = menu.find((x) => x.id === Number(id));
    const qty = cart[id];
    subtotal += m.price * qty;

    const row = document.createElement("div");
    row.className = "cart-line";
    row.innerHTML = `
      <img alt="" />
      <div class="info"><h3></h3><span class="unit"></span></div>
      <div class="qty">
        <button type="button" class="qbtn dec" aria-label="Decrease">&minus;</button>
        <span class="q"></span>
        <button type="button" class="qbtn inc" aria-label="Increase">+</button>
      </div>
      <strong class="line-total"></strong>
      <button type="button" class="remove" aria-label="Remove">&times;</button>`;
    row.querySelector("img").src = "/images/" + m.image;
    row.querySelector("img").alt = m.name;
    row.querySelector("h3").textContent = m.name;
    row.querySelector(".unit").textContent = money(m.price) + " each";
    row.querySelector(".q").textContent = qty;
    row.querySelector(".line-total").textContent = money(m.price * qty);
    row.querySelector(".dec").addEventListener("click", () => { Cart.dec(id); renderCart(); });
    row.querySelector(".inc").addEventListener("click", () => { Cart.add(id); renderCart(); });
    row.querySelector(".remove").addEventListener("click", () => { Cart.remove(id); renderCart(); });
    cartList.appendChild(row);
  });

  const delivery = ids.length === 0 ? 0 : subtotal >= freeOver ? 0 : fee;
  subtotalEl.textContent = money(subtotal);
  deliveryEl.textContent = delivery === 0 && ids.length ? "FREE" : money(delivery);
  totalEl.textContent = money(subtotal + delivery);
  if (ids.length && subtotal < freeOver) {
    hintEl.textContent = "Add " + money(freeOver - subtotal) + " more for free delivery!";
  } else {
    hintEl.textContent = ids.length ? "You get free delivery on this order." : "";
  }
}

function timeAgo(s) {
  if (s < 60) return "Just now";
  const m = Math.floor(s / 60);
  if (m < 60) return m + " min ago";
  return Math.floor(m / 60) + " h ago";
}

async function loadOrders() {
  const orders = await api("/api/orders");
  ordersList.innerHTML = "";
  ordersEmpty.hidden = orders.length > 0;
  orders.forEach((o) => {
    const card = document.createElement("div");
    card.className = "order-card";
    card.innerHTML = `
      <div class="order-top">
        <strong class="order-title"></strong>
        <span class="status"></span>
      </div>
      <p class="order-summary"></p>
      <div class="order-bottom"><span class="order-total"></span><small class="order-time"></small></div>`;
    card.querySelector(".order-title").textContent = "#" + o.id + " · " + o.customer_name;
    const st = card.querySelector(".status");
    st.textContent = o.status;
    st.classList.add("st-" + o.status.toLowerCase().replace(/\s+/g, "-"));
    card.querySelector(".order-summary").textContent = o.summary;
    card.querySelector(".order-total").textContent = money(o.total);
    card.querySelector(".order-time").textContent = timeAgo(o.age_seconds);
    ordersList.appendChild(card);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const cart = Cart.read();
  const items = Object.keys(cart).map((id) => ({ id: Number(id), qty: cart[id] }));
  try {
    const order = await api("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: document.getElementById("customer-name").value,
        phone: document.getElementById("customer-phone").value,
        address: document.getElementById("customer-address").value,
        items,
      }),
    });
    Cart.clear();
    renderCart();
    form.reset();
    say("Order #" + order.id + " placed successfully! Total " + money(order.total) + ".", true);
    loadOrders();
  } catch (err) {
    say(err.message, false);
  }
});

(async function init() {
  try {
    const info = await api("/api/info");
    freeOver = info.freeDeliveryOver;
    fee = info.deliveryFee;
    menu = await api("/api/menu");
    renderCart();
    await loadOrders();
  } catch (err) {
    say("Could not load data. Please refresh the page.", false);
  }
})();
setInterval(() => loadOrders().catch(() => {}), 15000);
