/* ==========================================================
   Coffee Mood landing page
   Menu tabs, order builder (WhatsApp), theme, mobile nav
   ========================================================== */

(function () {
  "use strict";

  /* Change this to the shop's WhatsApp number (country code, no + or spaces) */
  var WHATSAPP = "201070464458";

  var MENU = [
    { id: "hot", label: "Hot coffee", items: [
      ["Espresso", 2.5], ["Americano", 3], ["Cappuccino", 4],
      ["Latte", 4.5], ["Flat White", 4.5], ["Mocha", 5]
    ]},
    { id: "cold", label: "Cold drinks", items: [
      ["Iced Latte", 4.5], ["Cold Brew", 4.5], ["Iced Mocha", 5],
      ["Frappuccino", 5.5], ["Lemonade", 3.5], ["Fresh Orange Juice", 4]
    ]},
    { id: "desserts", label: "Desserts", items: [
      ["Croissant", 3], ["Chocolate Cake", 5.5], ["Cheesecake", 6],
      ["Brownie", 4], ["Muffin", 3.5], ["Cookies", 2.5]
    ]},
    { id: "snacks", label: "Snacks", items: [
      ["Club Sandwich", 7.5], ["Chicken Wrap", 6.5], ["Grilled Cheese", 5.5],
      ["French Fries", 3.5], ["Garlic Bread", 4], ["Chicken Nuggets", 6]
    ]}
  ];

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return "$" + n.toFixed(2); };

  var order = {};           /* key -> { name, price, qty } */
  var activeTab = MENU[0].id;

  var tabsEl = $("tabs");
  var listEl = $("menuList");
  var barEl = $("orderBar");

  /* ---------- Menu rendering ---------- */
  function renderTabs() {
    tabsEl.textContent = "";
    MENU.forEach(function (cat) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.id = "tab-" + cat.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(cat.id === activeTab));
      b.setAttribute("aria-controls", "menuList");
      b.tabIndex = cat.id === activeTab ? 0 : -1;
      b.textContent = cat.label;
      b.addEventListener("click", function () { selectTab(cat.id); });
      b.addEventListener("keydown", function (e) {
        var i = MENU.findIndex(function (c) { return c.id === activeTab; });
        if (e.key === "ArrowRight") i = (i + 1) % MENU.length;
        else if (e.key === "ArrowLeft") i = (i - 1 + MENU.length) % MENU.length;
        else return;
        e.preventDefault();
        selectTab(MENU[i].id);
        $("tab-" + MENU[i].id).focus();
      });
      tabsEl.appendChild(b);
    });
  }

  function selectTab(id) {
    activeTab = id;
    renderTabs();
    renderList();
  }

  function stepBtn(label, text, handler) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "add";
    b.setAttribute("aria-label", label);
    b.textContent = text;
    b.addEventListener("click", handler);
    return b;
  }

  function renderList() {
    var cat = MENU.find(function (c) { return c.id === activeTab; });
    listEl.setAttribute("aria-labelledby", "tab-" + cat.id);
    listEl.textContent = "";

    cat.items.forEach(function (it) {
      var name = it[0], price = it[1];
      var qty = order[name] ? order[name].qty : 0;

      var li = document.createElement("li");
      li.className = "menu-item";

      var n = document.createElement("span");
      n.className = "item-name";
      n.textContent = name;

      var lead = document.createElement("span");
      lead.className = "leader";
      lead.setAttribute("aria-hidden", "true");

      var p = document.createElement("span");
      p.className = "item-price";
      p.textContent = money(price);

      li.append(n, lead, p);

      if (qty === 0) {
        li.appendChild(stepBtn("Add " + name + " to your order", "+", function () {
          change(name, price, 1, name);
        }));
      } else {
        var q = document.createElement("span");
        q.className = "qty";
        var out = document.createElement("output");
        out.textContent = qty;
        q.append(
          stepBtn("Remove one " + name, "\u2212", function () { change(name, price, -1, name); }),
          out,
          stepBtn("Add one more " + name, "+", function () { change(name, price, 1, name); })
        );
        li.appendChild(q);
      }
      listEl.appendChild(li);
    });
  }

  /* ---------- Order ---------- */
  function change(name, price, delta, focusName) {
    var row = order[name] || (order[name] = { name: name, price: price, qty: 0 });
    row.qty += delta;
    if (row.qty <= 0) delete order[name];
    renderList();
    updateBar();
    /* keep keyboard focus on the same item after re-render */
    if (focusName) {
      var items = listEl.querySelectorAll(".menu-item");
      items.forEach(function (li) {
        if (li.querySelector(".item-name").textContent === focusName) {
          var target = li.querySelector(".qty .add:last-child") || li.querySelector(".add");
          if (target) target.focus({ preventScroll: true });
        }
      });
    }
  }

  function updateBar() {
    var rows = Object.keys(order).map(function (k) { return order[k]; });
    var count = rows.reduce(function (s, r) { return s + r.qty; }, 0);
    var total = rows.reduce(function (s, r) { return s + r.qty * r.price; }, 0);

    barEl.hidden = count === 0;
    document.body.classList.toggle("has-order", count > 0);
    $("orderCount").textContent = count + (count === 1 ? " item" : " items");
    $("orderTotal").textContent = money(total);

    var lines = rows.map(function (r) {
      return r.qty + " x " + r.name + " (" + money(r.qty * r.price) + ")";
    });
    var msg = "Hello Coffee Mood, I'd like to order:\n" + lines.join("\n") + "\nTotal: " + money(total);
    $("sendOrder").href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  }

  $("clearOrder").addEventListener("click", function () {
    order = {};
    renderList();
    updateBar();
  });

  /* ---------- Contact link ---------- */
  $("waContact").href = "https://wa.me/" + WHATSAPP + "?text=" +
    encodeURIComponent("Hello Coffee Mood, I have a question.");

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  var themeBtn = $("themeBtn");

  function syncThemeLabel() {
    var dark = root.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#17100d" : "#f6efe4");
  }
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("cm-theme", next); } catch (e) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  /* ---------- Mobile nav ---------- */
  var toggle = $("menuToggle"), nav = $("nav");
  function closeNav() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
  }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav.addEventListener("click", function (e) { if (e.target.tagName === "A") closeNav(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });

  /* ---------- Back to top ---------- */
  var topBtn = $("toTop");
  window.addEventListener("scroll", function () {
    topBtn.hidden = window.scrollY < 600;
  }, { passive: true });
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Footer year ---------- */
  $("year").textContent = new Date().getFullYear();

  /* ---------- Init ---------- */
  renderTabs();
  renderList();
  updateBar();
})();
