(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  let view = "orders";
  let tt; const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 1800); };
  const authed = () => sessionStorage.getItem("mofed_admin") === "1";

  function login() {
    app.innerHTML = `<div class="login"><form id="lf">
      <img src="assets/mark.svg" alt="Mofed Store" width="84" height="84" style="margin:0 auto">
      <h1>لوحة التحكم</h1><p>ديمو: الباسورد <b dir="ltr">${SHOP.adminPass}</b><br>(في النسخة النهائية دخول بإيميل وباسورد من Firebase)</p>
      <label class="field"><input id="lp" type="password" placeholder="الباسورد" autofocus></label>
      <button class="btn block">دخول</button></form></div>`;
    $("#lf").onsubmit = (e) => { e.preventDefault(); if ($("#lp").value === SHOP.adminPass) { sessionStorage.setItem("mofed_admin", "1"); render(); } else toast("باسورد غلط"); };
  }

  function shell(inner) {
    const orders = DB.all("orders");
    const today = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());
    const nw = orders.filter((o) => o.status === "new").length;
    const tabs = [["orders", `📦 الطلبات${nw ? ` (${nw})` : ""}`], ["products", "👜 المنتجات"], ["offers", "🔥 العروض"], ["colors", "🎨 الألوان"]];
    app.innerHTML = `<div class="bar"><div class="wrap bar-in">
        <div class="logo light"><img src="assets/mark.svg" alt="" width="40" height="40"><span><b>لوحة التحكم</b><small>Mofed Store</small></span></div>
        <a href="index.html" target="_blank">↗ فتح المتجر</a></div></div>
      <div class="wrap">
        <div class="atabs">${tabs.map(([id, n]) => `<button data-v="${id}" class="${view === id ? "on" : ""}">${n}</button>`).join("")}</div>
        <div class="stats">
          <div class="stat"><small>طلبات النهارده</small><b>${today.length}</b></div>
          <div class="stat"><small>مبيعات النهارده</small><b>${fmt(today.reduce((a, o) => a + o.total, 0))}</b></div>
          <div class="stat"><small>طلبات جديدة</small><b>${nw}</b></div>
          <div class="stat"><small>تحت التشغيل</small><b>${orders.filter((o) => ["confirmed", "cutting", "sewing"].includes(o.status)).length}</b></div>
        </div>
        ${inner}
        <p style="text-align:center;margin:-20px 0 40px"><button class="btn sm danger" id="reset">↺ رجّع بيانات الديمو</button></p>
      </div>`;
  }

  /* ---------- orders ---------- */
  function orders() {
    const list = DB.all("orders");
    shell(`<div class="panel"><div class="panel-h"><h2>الطلبات</h2><small style="color:var(--muted)">غيّر الحالة والعميل يشوفها في صفحة التتبع</small></div>
      ${list.length ? list.map((o) => `<div class="rowi" style="align-items:flex-start">
        <div class="grow">
          <b>#${o.id} • ${esc(o.customer.name)} ${o.status === "new" ? `<span class="pill new">جديد</span>` : ""}</b>
          <small>${new Date(o.createdAt).toLocaleString("ar-EG")} • ${esc(o.customer.city)} • ${esc(o.pay)}</small>
          <small>📍 ${esc(o.customer.addr)}</small>
          <div class="order-items">${o.items.map((i) => `<div><b>${i.qty}× ${esc(i.name)}</b> — ${fmt(i.unit * i.qty)}<br><small>${esc(i.desc)}${i.note ? " • 📝 " + esc(i.note) : ""}</small></div>`).join("")}</div>
          <small style="margin-top:6px"><b style="display:inline;color:var(--cognac)">الإجمالي: ${fmt(o.total)}</b></small>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;align-items:stretch">
          <select class="st" data-status="${o.id}">${STATUSES.map((s) => `<option value="${s.id}" ${s.id === o.status ? "selected" : ""}>${s.icon} ${s.name}</option>`).join("")}</select>
          <a class="btn sm wa" target="_blank" href="https://wa.me/${String(o.customer.phone).replace(/\D/g, "").replace(/^0/, "20")}?text=${encodeURIComponent(`أهلاً ${o.customer.name} 👋\nطلبك #${o.id} عندنا في ${SHOP.name}.`)}">واتساب العميل</a>
        </div></div>`).join("") : `<div class="empty-s">لسه مفيش طلبات. افتح المتجر واعمل طلب تجريبي وهيظهر هنا على طول.</div>`}
    </div>`);
  }

  /* ---------- products ---------- */
  function products() {
    const list = DB.all("products"), cats = DB.all("categories");
    shell(`<div class="panel"><div class="panel-h"><h2>المنتجات (${list.length})</h2><button class="btn sm" data-edit="new">+ منتج جديد</button></div>
      ${list.map((p) => `<div class="rowi"><img class="th" src="${esc(p.img || "assets/mark.svg")}" alt="" onerror="this.style.visibility='hidden'">
        <div class="grow"><b>${esc(p.name)} ${p.best ? `<span class="pill">الأكثر طلباً</span>` : ""}</b>
          <small>${esc(cats.find((c) => c.id === p.cat)?.name)} • ${fmt(p.price)}${p.sizes ? " • مقاسات " + p.sizes[0] + "–" + p.sizes[p.sizes.length - 1] : ""}</small></div>
        <button class="btn sm ghost" data-edit="${p.id}">تعديل</button></div>`).join("")}
    </div>`);
  }
  function editProduct(id) {
    const cats = DB.all("categories");
    const p = id === "new" ? { id: uid("p"), cat: "shoes", shape: "shoe", name: "", price: 0, desc: "", img: "", sizes: null, best: false } : DB.all("products").find((x) => x.id === id);
    openSheet(`<div class="head"><h2>${id === "new" ? "منتج جديد" : "تعديل المنتج"}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><form class="form" id="pf">
        <label class="field"><span>اسم المنتج *</span><input name="name" value="${esc(p.name)}" required></label>
        <div class="row2">
          <label class="field"><span>القسم</span><select name="cat">${cats.map((c) => `<option value="${c.id}" ${c.id === p.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label class="field"><span>السعر (ج.م) *</span><input name="price" type="number" min="0" value="${p.price}" required></label>
        </div>
        <label class="field"><span>الوصف</span><textarea name="desc">${esc(p.desc)}</textarea></label>
        <label class="field"><span>رابط الصورة</span><input name="img" value="${esc(p.img)}" dir="ltr" placeholder="https://…"></label>
        <div class="note">📷 في النسخة النهائية هنا هيبقى زرار "ارفع صورة" يرفعها على Cloudinary لوحده.</div>
        <label class="field"><span>المقاسات (للأحذية بس، افصل بفاصلة)</span><input name="sizes" value="${p.sizes ? p.sizes.join(", ") : ""}" dir="ltr" placeholder="39, 40, 41, 42"></label>
        <label style="display:flex;gap:10px;align-items:center;font-weight:700;margin:8px 0 16px"><span class="switch"><input type="checkbox" name="best" ${p.best ? "checked" : ""}><span></span></span> يظهر في "الأكثر طلباً"</label>
        <button class="btn block">حفظ</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del="${p.id}">حذف المنتج</button>` : ""}
      </form></div>`);
    $("#pf").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const cat = f.get("cat");
      const sizes = String(f.get("sizes")).split(/[,،\s]+/).map(Number).filter(Boolean);
      DB.save("products", { ...p, name: f.get("name").trim(), cat, shape: cat === "shoes" ? "shoe" : cat === "bags" ? "bag" : "wallet",
        price: +f.get("price"), desc: f.get("desc").trim(), img: f.get("img").trim(), sizes: sizes.length ? sizes : null, best: !!f.get("best") });
      closeSheet(); toast("اتحفظ ✓ وظهر في المتجر"); render();
    };
  }

  /* ---------- offers ---------- */
  function offers() {
    const list = DB.all("offers"), now = Date.now();
    shell(`<div class="panel"><div class="panel-h"><h2>العروض</h2><button class="btn sm" data-offer="new">+ عرض جديد</button></div>
      ${list.length ? list.map((o) => { const live = o.on && o.ends > now; return `<div class="rowi">
        <div style="font-family:var(--en);font-size:28px;color:var(--brass);min-width:70px;text-align:center">-${o.percent}%</div>
        <div class="grow"><b>${esc(o.title)} <span class="pill ${live ? "" : "off"}">${live ? "شغال" : o.ends <= now ? "انتهى" : "متوقف"}</span></b>
          <small>على: ${esc(targetName(o.target))} • ينتهي ${new Date(o.ends).toLocaleString("ar-EG")}</small></div>
        <label class="switch" title="تشغيل/إيقاف"><input type="checkbox" data-toggle-offer="${o.id}" ${o.on ? "checked" : ""}><span></span></label>
        <button class="btn sm ghost" data-offer="${o.id}">تعديل</button></div>`; }).join("") : `<div class="empty-s">مفيش عروض.</div>`}
    </div>`);
  }
  function targetName(t) { return t === "all" ? "كل المنتجات" : DB.all("categories").find((c) => c.id === t)?.name || DB.all("products").find((p) => p.id === t)?.name || t; }
  function editOffer(id) {
    const o = id === "new" ? { id: uid("o"), title: "", target: "all", percent: 10, ends: Date.now() + 864e5 * 3, on: true } : DB.all("offers").find((x) => x.id === id);
    const local = new Date(o.ends - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    const opts = [["all", "كل المنتجات"], ...DB.all("categories").map((c) => [c.id, "قسم: " + c.name]), ...DB.all("products").map((p) => [p.id, "منتج: " + p.name])];
    openSheet(`<div class="head"><h2>${id === "new" ? "عرض جديد" : "تعديل العرض"}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><form class="form" id="of">
        <label class="field"><span>عنوان العرض *</span><input name="title" value="${esc(o.title)}" placeholder="مثلاً: خصم عيد الأم على الشنط" required></label>
        <label class="field"><span>العرض على</span><select name="target">${opts.map(([v, n]) => `<option value="${v}" ${v === o.target ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
        <div class="row2">
          <label class="field"><span>نسبة الخصم %</span><input name="percent" type="number" min="1" max="90" value="${o.percent}" required></label>
          <label class="field"><span>ينتهي في</span><input name="ends" type="datetime-local" value="${local}" required></label>
        </div>
        <div class="note">⏱️ العدّاد التنازلي بيظهر في المتجر لوحده، والسعر بيرجع طبيعي أول ما الوقت يخلص.</div>
        <button class="btn block">حفظ ونشر العرض</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del-offer="${o.id}">حذف العرض</button>` : ""}
      </form></div>`);
    $("#of").onsubmit = (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      DB.save("offers", { ...o, title: f.get("title").trim(), target: f.get("target"), percent: +f.get("percent"), ends: new Date(f.get("ends")).getTime(), on: true });
      closeSheet(); toast("العرض اتنشر ✓"); render();
    };
  }

  /* ---------- colors ---------- */
  function colors() {
    const list = DB.all("colors");
    shell(`<div class="panel"><div class="panel-h"><h2>ألوان الجلد</h2><small style="color:var(--muted)">اقفل أي لون خلص من المخزن وهيختفي من المتجر</small></div>
      <div class="colors">${list.map((c) => `<div class="colorc"><i style="background:${c.hex}"></i><span>${esc(c.name)}</span>
        <label class="switch"><input type="checkbox" data-toggle-color="${c.id}" ${c.on ? "checked" : ""}><span></span></label></div>`).join("")}</div>
      <form class="form" id="cf" style="border-top:1px solid var(--line)"><h3 style="font-size:18px">+ لون جديد</h3>
        <div class="row2"><label class="field"><span>اسم اللون</span><input name="name" required placeholder="مثلاً: عسلي"></label>
        <label class="field"><span>اللون</span><input name="hex" type="color" value="#7a4a2a" style="padding:4px"></label></div>
        <button class="btn sm">إضافة</button></form>
    </div>`);
    $("#cf").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); const rows = DB.all("colors"); rows.push({ id: uid("c"), name: f.get("name").trim(), hex: f.get("hex"), on: true }); DB.setAll("colors", rows); toast("اللون اتضاف ✓"); render(); };
  }

  /* ---------- sheet ---------- */
  function openSheet(html) { $("#sheet").innerHTML = html; $("#overlay").classList.add("show"); $("#sheet").classList.add("show"); document.body.classList.add("lock"); }
  function closeSheet() { $("#overlay").classList.remove("show"); $("#sheet").classList.remove("show"); document.body.classList.remove("lock"); }

  function render() { if (!authed()) return login(); ({ orders, products, offers, colors })[view](); }

  document.addEventListener("click", (e) => {
    const g = (s) => e.target.closest(s);
    if (g("[data-close]") || e.target.id === "overlay") return closeSheet();
    if (g(".atabs [data-v]")) { view = g("[data-v]").dataset.v; return render(); }
    if (g("[data-edit]")) return editProduct(g("[data-edit]").dataset.edit);
    if (g("[data-del]")) { if (confirm("حذف المنتج نهائياً؟")) { DB.remove("products", g("[data-del]").dataset.del); closeSheet(); toast("اتحذف"); render(); } return; }
    if (g("[data-offer]")) return editOffer(g("[data-offer]").dataset.offer);
    if (g("[data-del-offer]")) { if (confirm("حذف العرض؟")) { DB.remove("offers", g("[data-del-offer]").dataset.delOffer); closeSheet(); render(); } return; }
    if (g("#reset")) { if (confirm("هيمسح كل التعديلات والطلبات ويرجّع بيانات الديمو. متأكد؟")) { DB.reset(); toast("رجعت بيانات الديمو"); render(); } }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.status) { const o = DB.all("orders").find((x) => x.id === t.dataset.status); o.status = t.value; DB.save("orders", o); toast("الحالة اتحدثت ✓"); render(); }
    if (t.dataset.toggleOffer) { const o = DB.all("offers").find((x) => x.id === t.dataset.toggleOffer); o.on = t.checked; DB.save("offers", o); render(); }
    if (t.dataset.toggleColor) { const rows = DB.all("colors"); rows.find((c) => c.id === t.dataset.toggleColor).on = t.checked; DB.setAll("colors", rows); toast(t.checked ? "اللون رجع للمتجر" : "اللون اتقفل"); }
  });
  render();
})();
