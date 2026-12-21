/* Shared helpers: API calls, cart (localStorage), navbar/footer, toast, menu card */

const money = (n) => "Rs. " + Number(n).toLocaleString("en-US");

async function api(url, options) {
  const res = await fetch(url, options);
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error((data && data.error) || "Request failed");
  return data;
}

/* ---------- Cart (kept in localStorage, with an in-memory fallback) ---------- */
const Cart = {
  key: "foodhub_cart",
  mem: null,
  read() {
    if (this.mem === null) {
      try {
        this.mem = JSON.parse(localStorage.getItem(this.key)) || {};
      } catch (e) {
        this.mem = {};
      }
    }
    return this.mem;
  },
  write(c) {
    this.mem = c;
    try {
      localStorage.setItem(this.key, JSON.stringify(c));
    } catch (e) {}
    updateBadge();
  },
  add(id) {
    const c = { ...this.read() };
    c[id] = (c[id] || 0) + 1;
    this.write(c);
  },
  dec(id) {
    const c = { ...this.read() };
    if (!c[id]) return;
    c[id] -= 1;
    if (c[id] <= 0) delete c[id];
    this.write(c);
  },
  remove(id) {
    const c = { ...this.read() };
    delete c[id];
    this.write(c);
  },
  clear() {
    this.write({});
  },
  count() {
    return Object.values(this.read()).reduce((a, b) => a + b, 0);
  },
};

function updateBadge() {
  const el = document.getElementById("cart-count");
  if (!el) return;
  const n = Cart.count();
  el.textContent = n;
  el.classList.toggle("empty", n === 0);
}

/* ---------- Toast ---------- */
function toast(text) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 1800);
}

/* ---------- Navbar + footer ---------- */
function renderLayout(active) {
  const links = [
    ["home", "/index.html", "Home"],
    ["menu", "/menu.html", "Menu"],
    ["database", "/database.html", "Database"],
  ];
  const nav = document.getElementById("nav-root");
  nav.innerHTML = `
    <nav class="nav">
      <div class="container nav-inner">
        <a class="logo" href="/index.html"><span class="logo-dot"></span>Food<b>Hub</b></a>
        <div class="nav-links">
          ${links
            .map(([k, href, label]) => `<a href="${href}" class="${k === active ? "active" : ""}">${label}</a>`)
            .join("")}
          <a id="nav-cart" href="/cart.html" class="cart-link ${active === "cart" ? "active" : ""}">
            Cart <span id="cart-count" class="badge empty">0</span>
          </a>
        </div>
        <span class="host-chip" title="Container / instance that served this page">
          Served by <strong id="server-host">...</strong>
        </span>
      </div>
    </nav>`;

  document.getElementById("footer-root").innerHTML = `
    <footer class="footer">
      <div class="container footer-inner">
        <div>
          <a class="logo light" href="/index.html"><span class="logo-dot"></span>Food<b>Hub</b></a>
          <p>Fresh food, cooked with love and delivered hot to your door.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="/index.html">Home</a><a href="/menu.html">Menu</a><a href="/cart.html">Cart &amp; Orders</a>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Lahore, Pakistan<br />+92 300 0000000<br />hello@foodhub.example</p>
        </div>
      </div>
      <div class="copy">&copy; 2026 FoodHub &middot; DevOps for Cloud Computing project (Docker + AWS)</div>
    </footer>`;

  updateBadge();
  api("/api/info")
    .then((info) => (document.getElementById("server-host").textContent = info.host))
    .catch(() => {});
}

/* ---------- Menu card (used on Home and Menu pages) ---------- */
function stars(r) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function menuCard(m) {
  const card = document.createElement("article");
  card.className = "menu-item";
  card.innerHTML = `
    <div class="thumb">
      <img alt="" loading="lazy" />
      <span class="tag"></span>
      <span class="time"></span>
    </div>
    <div class="body">
      <div class="rating"><span class="stars"></span> <span class="num"></span></div>
      <h3 class="item-name"></h3>
      <p class="item-desc"></p>
      <div class="foot">
        <span class="price"></span>
        <button class="btn add-btn" type="button">Add to cart</button>
      </div>
    </div>`;
  const img = card.querySelector("img");
  img.src = "/images/" + m.image;
  img.alt = m.name;
  card.querySelector(".tag").textContent = m.category;
  card.querySelector(".time").textContent = m.prep_time + " min";
  card.querySelector(".stars").textContent = stars(m.rating);
  card.querySelector(".num").textContent = Number(m.rating).toFixed(1);
  card.querySelector(".item-name").textContent = m.name;
  card.querySelector(".item-desc").textContent = m.description;
  card.querySelector(".price").textContent = money(m.price);
  card.querySelector(".add-btn").addEventListener("click", () => {
    Cart.add(m.id);
    toast(m.name + " added to cart");
  });
  return card;
}
