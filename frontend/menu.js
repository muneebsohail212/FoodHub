renderLayout("menu");

const listEl = document.getElementById("menu-list");
const searchEl = document.getElementById("search");
const countEl = document.getElementById("result-count");
const noResults = document.getElementById("no-results");
const chips = document.querySelectorAll(".chip");

let menu = [];
let category = new URLSearchParams(location.search).get("cat") || "All";

function render() {
  const q = searchEl.value.trim().toLowerCase();
  const filtered = menu.filter(
    (m) =>
      (category === "All" || m.category === category) &&
      (m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
  );
  listEl.innerHTML = "";
  filtered.forEach((m) => listEl.appendChild(menuCard(m)));
  noResults.hidden = filtered.length > 0;
  countEl.textContent = filtered.length + (filtered.length === 1 ? " dish" : " dishes");
  chips.forEach((c) => c.classList.toggle("active", c.dataset.cat === category));
}

chips.forEach((c) =>
  c.addEventListener("click", () => {
    category = c.dataset.cat;
    render();
  })
);
searchEl.addEventListener("input", render);

(async function init() {
  try {
    menu = await api("/api/menu");
    render();
  } catch (err) {
    listEl.innerHTML = '<p class="muted">Could not load the menu. Please refresh.</p>';
  }
})();
