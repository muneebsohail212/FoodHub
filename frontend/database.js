renderLayout("database");

function cell(v) {
  if (v === null || v === undefined) return "NULL";
  return String(v);
}

(async function init() {
  const root = document.getElementById("db-root");
  try {
    const tables = await api("/api/db/tables");
    root.innerHTML = "";
    tables.forEach((t) => {
      const sec = document.createElement("section");
      sec.className = "db-table";
      const h = document.createElement("h2");
      h.textContent = t.name + " ";
      const small = document.createElement("small");
      small.className = "muted";
      small.textContent = t.count + (t.count === 1 ? " row" : " rows");
      h.appendChild(small);
      const wrap = document.createElement("div");
      wrap.className = "db-scroll";
      const table = document.createElement("table");
      const thead = table.createTHead().insertRow();
      t.columns.forEach((c) => (thead.insertCell().outerHTML = "<th></th>", thead.lastChild.textContent = c));
      const tbody = table.createTBody();
      t.rows.forEach((r) => {
        const tr = tbody.insertRow();
        t.columns.forEach((c) => (tr.insertCell().textContent = cell(r[c])));
      });
      wrap.appendChild(table);
      sec.append(h, wrap);
      root.appendChild(sec);
    });
  } catch (err) {
    root.innerHTML = '<p class="muted">Could not load the database tables.</p>';
  }
})();
