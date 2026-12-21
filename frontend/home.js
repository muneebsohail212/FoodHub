renderLayout("home");

const CATEGORY_INFO = {
  Main: { icon: "🍛", text: "Biryani, karahi and curries" },
  "Fast Food": { icon: "🍔", text: "Burgers, pizza and rolls" },
  Dessert: { icon: "🍮", text: "Sweet treats" },
  Drinks: { icon: "🥤", text: "Cool and refreshing" },
};

(async function init() {
  try {
    const menu = await api("/api/menu");

    // Categories
    const grid = document.getElementById("cat-grid");
    Object.keys(CATEGORY_INFO).forEach((cat) => {
      const count = menu.filter((m) => m.category === cat).length;
      const a = document.createElement("a");
      a.className = "cat-card";
      a.href = "/menu.html?cat=" + encodeURIComponent(cat);
      a.innerHTML = `<span class="ico"></span><h3></h3><p></p><small></small>`;
      a.querySelector(".ico").textContent = CATEGORY_INFO[cat].icon;
      a.querySelector("h3").textContent = cat;
      a.querySelector("p").textContent = CATEGORY_INFO[cat].text;
      a.querySelector("small").textContent = count + (count === 1 ? " item" : " items");
      grid.appendChild(a);
    });

    // Featured: top 4 by rating
    const featured = [...menu].sort((a, b) => b.rating - a.rating).slice(0, 4);
    const list = document.getElementById("featured-list");
    featured.forEach((m) => list.appendChild(menuCard(m)));
  } catch (err) {
    document.getElementById("featured-list").innerHTML =
      '<p class="muted">Could not load the menu. Please refresh.</p>';
  }
})();
