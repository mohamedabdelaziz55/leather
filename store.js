(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  let P, CATS, COLORS, STITCH, SOLES, MATS, OFFERS;
  const load = () => {
    P = DB.all("products"); CATS = DB.all("categories"); COLORS = DB.all("colors").filter((c) => c.on);
    STITCH = DB.all("stitches"); SOLES = DB.all("soles"); MATS = DB.all("materials"); OFFERS = DB.all("offers");
  };
  load();
  let cart = (() => { try { return JSON.parse(localStorage.getItem("mofed_cart")) || []; } catch { return []; } })();
  let cust = (() => { try { return JSON.parse(localStorage.getItem("mofed_cust")) || {}; } catch { return {}; } })();
  let tab = "all";

  const byId = (id) => P.find((p) => p.id === id);
  const col = (id) => COLORS.find((c) => c.id === id) || DB.all("colors").find((c) => c.id === id);
  const mat = (id) => MATS.find((m) => m.id === id);

  /* ---------- offers ---------- */
  const liveOffers = () => OFFERS.filter((o) => o.on && o.ends > Date.now());
  const targetName = (t) => (t === "all" ? "كل المنتجات" : CATS.find((c) => c.id === t)?.name || byId(t)?.name || "");
  function cdHTML(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    const p = (n) => String(n).padStart(2, "0");
    return (d ? `<span>${d}<small>يوم</small></span>` : "") + `<span>${p(h)}<small>ساعة</small></span><span>${p(m)}<small>دقيقة</small></span><span>${p(x)}<small>ثانية</small></span>`;
  }
  function renderOffers() {
    const live = liveOffers();
    $("#offersSec").hidden = !live.length;
    $("#offers").innerHTML = live.map((o) => `<button class="offer" data-offer="${o.target}">
      <div class="pct">-${o.percent}%</div><b>${esc(o.title)}</b><small style="opacity:.75">على: ${esc(targetName(o.target))}</small>
      <div class="cd" data-ends="${o.ends}">${cdHTML(o.ends - Date.now())}</div></button>`).join("");
    const top = live.sort((a, b) => a.ends - b.ends)[0];
    $("#offerStrip").hidden = !top;
    if (top) $("#offerStrip").innerHTML = `🔥 ${esc(top.title)} — خصم ${top.percent}% • ينتهي بعد <b data-strip="${top.ends}"></b>`;
    tick();
  }
  function tick() {
    const now = Date.now();
    let expired = false;
    $$(".cd[data-ends]").forEach((el) => { const left = +el.dataset.ends - now; if (left <= 0) expired = true; el.innerHTML = cdHTML(left); });
    const st = $("[data-strip]");
    if (st) { const s = Math.max(0, Math.floor((+st.dataset.strip - now) / 1000)); st.textContent = `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
    if (expired) { renderOffers(); renderGrid(); }
  }
  setInterval(tick, 1000);

  /* ---------- hero ---------- */
  const heroCombos = [["cognac", "cream", "white"], ["black", "red", "black"], ["olive", "gold", "gum"], ["burgundy", "cream", "white"], ["navy", "white", "white"]];
  let hi = 0;
  function hero() {
    const [c, s, so] = heroCombos[hi++ % heroCombos.length];
    $("#heroArt").innerHTML = preview("shoe", { leather: col(c)?.hex, stitch: STITCH.find((x) => x.id === s)?.hex, sole: SOLES.find((x) => x.id === so)?.hex, initials: "MA", material: "smooth" });
  }
  hero(); setInterval(hero, 2600);

  /* ---------- catalog ---------- */
  function renderTabs() {
    $("#tabs").innerHTML = [{ id: "all", name: "الكل", icon: "✨" }, ...CATS].map((c) => `<button class="tab ${tab === c.id ? "on" : ""}" data-tab="${c.id}">${c.icon} ${esc(c.name)}</button>`).join("");
  }
  function renderGrid() {
    const items = P.filter((p) => tab === "all" || p.cat === tab);
    $("#grid").innerHTML = items.map((p, n) => {
      const o = activeOffer(p, OFFERS), price = salePrice(p.price, o);
      return `<button class="card" data-open="${p.id}">
        <div class="ph"><div class="tagz">${o ? `<span class="tag sale">-${o.percent}%</span>` : ""}${p.best ? `<span class="tag best">الأكثر طلباً</span>` : ""}</div>
          ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.display='none'">` : ""}
          <div class="alt${p.img ? "" : " show"}">${preview(p.shape, { leather: COLORS[p.img ? 1 : n % COLORS.length]?.hex, stitch: "#eadcc0", sole: "#f2efe9" })}</div></div>
        <div class="card-b"><h3>${esc(p.name)}</h3>
          <div class="swatches-mini">${COLORS.slice(0, 6).map((c) => `<i style="background:${c.hex}"></i>`).join("")}</div>
          <div class="row"><span class="price">${o ? `<span class="was">${fmt(p.price)}</span>` : ""}${fmt(price)}</span><span class="custom-hint">🎨 فصّلها</span></div>
        </div></button>`;
    }).join("");
  }

  /* ---------- customizer ---------- */
  let cz = null;
  function openProduct(id) {
    const p = byId(id); if (!p) return;
    cz = { p, leather: COLORS[0].id, material: MATS[0].id, stitch: "cream", sole: "white", size: null, initials: "", note: "", ref: null, qty: 1, view: "live" };
    const sh = $("#sheet"); sh.className = "sheet";
    sh.innerHTML = `<button class="x" data-close>✕</button>
      <div class="scroll"><div class="cz">
        <div class="cz-stage">
          <span class="live">معاينة حية</span>
          <div id="czArt"></div>
          <div class="view-toggle" ${p.img ? "" : "hidden"}><button data-view="live" class="on">🎨 تصميمك</button><button data-view="photo">📷 صورة حقيقية</button></div>
          <div class="summary-line" id="czSum"></div>
        </div>
        <div class="cz-body">
          <h2>${esc(p.name)}</h2>
          <p class="cz-desc">${esc(p.desc)}</p>
          <div class="cz-price" id="czPrice"></div>

          <div class="grp"><h4>لون الجلد <small id="lblLeather"></small></h4>
            <div class="sw">${COLORS.map((c) => `<button data-set="leather" data-v="${c.id}" style="background:${c.hex}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`).join("")}</div></div>

          <div class="grp"><h4>الخامة</h4>
            <div class="chips">${MATS.map((m) => `<button data-set="material" data-v="${m.id}">${esc(m.name)}${m.add ? `<em>+${m.add}</em>` : ""}</button>`).join("")}</div></div>

          <div class="grp"><h4>لون الخياطة <small id="lblStitch"></small></h4>
            <div class="sw">${STITCH.map((s) => `<button data-set="stitch" data-v="${s.id}" ${s.hex ? `style="background:${s.hex}"` : `class="match"`} title="${esc(s.name)}" aria-label="${esc(s.name)}"></button>`).join("")}</div></div>

          ${p.shape === "shoe" ? `<div class="grp"><h4>لون النعل <small id="lblSole"></small></h4>
            <div class="sw">${SOLES.map((s) => `<button data-set="sole" data-v="${s.id}" style="background:${s.hex}" title="${esc(s.name)}" aria-label="${esc(s.name)}"></button>`).join("")}</div></div>` : ""}

          ${p.sizes ? `<div class="grp"><h4>المقاس <small>مطلوب</small></h4>
            <div class="chips size">${p.sizes.map((s) => `<button data-set="size" data-v="${s}">${s}</button>`).join("")}</div></div>` : ""}

          <div class="grp"><h4>حفر حروف اسمك <small>+${SHOP.engravePrice} ج • اختياري</small></h4>
            <div class="ini"><input id="czIni" maxlength="3" placeholder="M A" dir="ltr" autocomplete="off"></div></div>

          <div class="grp"><h4>عندك تصميم خاص؟ <small>اختياري</small></h4>
            <label class="upload" id="czUpLbl"><input type="file" id="czUp" accept="image/*" hidden><span>📎 ارفع صورة للفكرة اللي في دماغك</span></label></div>

          <div class="grp"><h4>ملاحظات للصنايعي <small>اختياري</small></h4>
            <textarea class="field" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:10px;min-height:64px" id="czNote" placeholder="مثلاً: عايز جيب زيادة، الحزام أطول…"></textarea></div>
        </div>
      </div></div>
      <div class="sheet-foot">
        <div class="qty"><button data-cq="1">+</button><span id="czQty">1</span><button data-cq="-1">−</button></div>
        <button class="btn block" id="czAdd"></button>
      </div>`;
    $("#czIni").addEventListener("input", (e) => { cz.initials = e.target.value.replace(/[^a-z]/gi, "").slice(0, 3); e.target.value = cz.initials.toUpperCase(); czUpdate(); });
    $("#czUp").addEventListener("change", (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader(); r.onload = () => { cz.ref = f.name; $("#czUpLbl").innerHTML = `<img src="${r.result}" alt=""><span>✓ ${esc(f.name)} — هتبعتها على الواتساب مع الطلب</span>`; }; r.readAsDataURL(f);
    });
    czUpdate(); openSheet();
  }
  function czUnit() {
    const o = activeOffer(cz.p, OFFERS);
    return salePrice(cz.p.price + (mat(cz.material)?.add || 0), o) + (cz.initials ? SHOP.engravePrice : 0);
  }
  function czUpdate() {
    const p = cz.p, o = activeOffer(p, OFFERS);
    const L = col(cz.leather), S = STITCH.find((s) => s.id === cz.stitch), So = SOLES.find((s) => s.id === cz.sole);
    $("#czArt").innerHTML = cz.view === "photo" ? `<img class="cz-photo" src="${esc(p.img)}" alt="">` :
      preview(p.shape, { leather: L.hex, stitch: S.hex || L.hex, sole: So.hex, initials: cz.initials, material: cz.material });
    $$("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === cz.view));
    $$("[data-set]").forEach((b) => b.classList.toggle("on", String(cz[b.dataset.set]) === b.dataset.v));
    $("#lblLeather").textContent = L.name; $("#lblStitch").textContent = S.name; if ($("#lblSole")) $("#lblSole").textContent = So.name;
    const full = p.price + (mat(cz.material)?.add || 0) + (cz.initials ? SHOP.engravePrice : 0);
    const unit = czUnit();
    $("#czPrice").innerHTML = `${fmt(unit)}${o ? ` <span class="was">${fmt(full)}</span><span class="off">-${o.percent}% لفترة محدودة</span>` : ""}`;
    $("#czSum").textContent = optsText(cz);
    $("#czQty").textContent = cz.qty;
    $("#czAdd").innerHTML = `أضف للسلة • ${fmt(unit * cz.qty)}`;
  }
  function optsText(o) {
    const p = o.p || byId(o.pid);
    return [col(o.leather)?.name, mat(o.material)?.name, "خياطة " + (STITCH.find((s) => s.id === o.stitch)?.name || ""),
      p.shape === "shoe" ? "نعل " + SOLES.find((s) => s.id === o.sole)?.name : "", o.size ? "مقاس " + o.size : "", o.initials ? "حروف: " + o.initials.toUpperCase() : ""].filter(Boolean).join(" • ");
  }
  function czAdd() {
    if (cz.p.sizes && !cz.size) { toast("اختار المقاس الأول"); $(".chips.size").scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    cz.note = $("#czNote").value.trim();
    const item = { pid: cz.p.id, leather: cz.leather, material: cz.material, stitch: cz.stitch, sole: cz.sole, size: cz.size, initials: cz.initials, note: cz.note, ref: cz.ref, qty: cz.qty };
    item.key = JSON.stringify({ ...item, qty: 0 });
    const ex = cart.find((i) => i.key === item.key);
    ex ? (ex.qty += item.qty) : cart.push(item);
    saveCart(); closeSheet(); toast("اتضاف للسلة ✓");
  }

  /* ---------- cart ---------- */
  const unitOf = (i) => { const p = byId(i.pid); if (!p) return 0; return salePrice(p.price + (mat(i.material)?.add || 0), activeOffer(p, OFFERS)) + (i.initials ? SHOP.engravePrice : 0); };
  const subtotal = () => cart.reduce((a, i) => a + unitOf(i) * i.qty, 0);
  function saveCart() {
    cart = cart.filter((i) => i.qty > 0 && byId(i.pid));
    try { localStorage.setItem("mofed_cart", JSON.stringify(cart)); } catch {}
    const n = cart.reduce((a, i) => a + i.qty, 0);
    $("#cartCount").hidden = !n; $("#cartCount").textContent = n;
  }
  function openCart() {
    const sh = $("#sheet"); sh.className = "sheet narrow";
    if (!cart.length) {
      sh.innerHTML = `<div class="head"><h2>السلة</h2><button class="x" data-close>✕</button></div>
        <div class="empty"><div>🛍️</div><h3>السلة فاضية</h3><p>اختار قطعة وفصّلها على مزاجك</p><br><button class="btn" data-close>تصفّح المنتجات</button></div>`;
      return openSheet();
    }
    const sub = subtotal(), ship = SHOP.shipping;
    sh.innerHTML = `<div class="head"><h2>السلة</h2><button class="x" data-close>✕</button></div>
      <div class="scroll">
        ${cart.map((i, idx) => { const p = byId(i.pid), L = col(i.leather), S = STITCH.find((s) => s.id === i.stitch), So = SOLES.find((s) => s.id === i.sole);
          return `<div class="ci"><div class="thumb">${preview(p.shape, { leather: L.hex, stitch: S.hex || L.hex, sole: So.hex, initials: i.initials, material: i.material })}</div>
            <div class="ci-info"><b>${esc(p.name)}</b><small>${esc(optsText(i))}</small>${i.note ? `<small>📝 ${esc(i.note)}</small>` : ""}${i.ref ? `<small>📎 فيه صورة تصميم</small>` : ""}<span class="price">${fmt(unitOf(i) * i.qty)}</span></div>
            <div class="qty"><button data-ci="${idx}" data-d="1">+</button><span>${i.qty}</span><button data-ci="${idx}" data-d="-1">${i.qty === 1 ? "🗑" : "−"}</button></div></div>`; }).join("")}
        <div class="sec"><h4>بيانات الشحن</h4>
          <div class="row2">
            <label class="field" data-req><span>الاسم *</span><input id="fName" value="${esc(cust.name)}" autocomplete="name"></label>
            <label class="field" data-req="phone"><span>الموبايل *</span><input id="fPhone" type="tel" dir="ltr" value="${esc(cust.phone)}" autocomplete="tel"></label>
          </div>
          <label class="field" data-req><span>المحافظة *</span><input id="fCity" value="${esc(cust.city)}" placeholder="القاهرة، الجيزة، إسكندرية…"></label>
          <label class="field" data-req><span>العنوان بالتفصيل *</span><textarea id="fAddr">${esc(cust.addr)}</textarea></label>
          <label class="field"><span>طريقة الدفع</span><select id="fPay">
            <option>كاش عند الاستلام</option><option>فودافون كاش (عربون 50%)</option><option>إنستاباي (عربون 50%)</option></select></label>
        </div>
        <div class="sum"><div><span>المنتجات</span><span>${fmt(sub)}</span></div><div><span>الشحن</span><span>${fmt(ship)}</span></div><div class="tot"><span>الإجمالي</span><span>${fmt(sub + ship)}</span></div></div>
        <p style="font-size:12.5px;color:var(--muted);padding:0 16px 14px">💬 الطلب هيتسجل برقم تقدر تتابعه، والواتساب هيفتح بالتفاصيل كاملة.</p>
      </div>
      <div class="sheet-foot"><button class="btn wa block" id="sendBtn">ابعت الطلب على واتساب • ${fmt(sub + ship)}</button></div>`;
    openSheet();
  }
  function readCust() {
    ["Name", "Phone", "City", "Addr"].forEach((k) => { const el = $("#f" + k); if (el) cust[k.toLowerCase()] = el.value.trim(); });
    try { localStorage.setItem("mofed_cust", JSON.stringify(cust)); } catch {}
  }
  function send() {
    readCust();
    let ok = true;
    $$("#sheet .field[data-req]").forEach((f) => { const v = $("input,textarea", f).value.trim(); const bad = f.dataset.req === "phone" ? v.replace(/\D/g, "").length < 10 : !v; f.classList.toggle("err", bad); if (bad) ok = false; });
    if (!ok) return toast("كمّل البيانات المطلوبة");
    const pay = $("#fPay").value, sub = subtotal();
    const order = {
      id: "MF" + Date.now().toString().slice(-6), createdAt: Date.now(), status: "new",
      customer: { ...cust }, pay, shipping: SHOP.shipping, total: sub + SHOP.shipping,
      items: cart.map((i) => ({ ...i, name: byId(i.pid).name, shape: byId(i.pid).shape, desc: optsText(i), unit: unitOf(i) }))
    };
    DB.save("orders", order);
    const lines = [`🧵 *طلب جديد — ${SHOP.name}*`, `رقم الطلب: *#${order.id}*`, "━━━━━━━━━━"];
    order.items.forEach((i) => { lines.push(`▪️ *${i.qty}×* ${i.name} — ${fmt(i.unit * i.qty)}`, `   ${i.desc}`); if (i.note) lines.push(`   📝 ${i.note}`); if (i.ref) lines.push(`   📎 هبعت صورة التصميم دلوقتي`); });
    lines.push("━━━━━━━━━━", `الشحن: ${fmt(order.shipping)}`, `💰 *الإجمالي: ${fmt(order.total)}*`, `💳 الدفع: ${pay}`, "━━━━━━━━━━",
      `👤 ${cust.name}`, `📞 ${cust.phone}`, `📍 ${cust.city} — ${cust.addr}`, "", `تتبع الطلب: ${location.origin + location.pathname}?track=${order.id}`);
    const url = `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    cart = []; saveCart();
    lastWa = url;
    window.open(url, "_blank");
    openTrack(order.id, true);
  }

  /* ---------- tracking ---------- */
  let lastWa = "";
  function openTrack(id, fresh) {
    const sh = $("#sheet"); sh.className = "sheet narrow";
    const o = id ? DB.all("orders").find((x) => x.id === String(id).replace(/^#/, "").toUpperCase()) : null;
    const idx = o ? STATUSES.findIndex((s) => s.id === o.status) : -1;
    sh.innerHTML = `<div class="head"><h2>${fresh ? "تم استلام طلبك 🎉" : "تتبع طلبك"}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><div class="track-body">
        <label class="field"><span>رقم الطلب</span><div class="ini"><input id="tId" value="${esc(id || "")}" placeholder="MF123456" dir="ltr" style="letter-spacing:2px"><button class="btn" id="tGo" style="height:46px">بحث</button></div></label>
        ${id && !o ? `<p style="color:var(--red);font-weight:700">مفيش طلب بالرقم ده.</p>` : ""}
        ${o ? `<p><b>${esc(o.customer.name)}</b> • ${new Date(o.createdAt).toLocaleDateString("ar-EG")} • ${fmt(o.total)}</p>
          ${fresh ? `<p style="color:var(--muted);font-size:14px">احفظ رقم الطلب <b style="color:var(--cognac)">#${o.id}</b> عشان تتابع شغلك وهو بيتعمل.</p>
            <a class="btn wa block" style="margin-top:10px" href="${esc(lastWa)}" target="_blank">💬 الواتساب ما فتحش؟ اضغط هنا</a>` : ""}
          <ul class="timeline">${STATUSES.map((s, i) => `<li class="${i <= idx ? "done" : ""} ${i === idx ? "cur" : ""}"><i>${i <= idx ? s.icon : i + 1}</i><b>${s.name}</b></li>`).join("")}</ul>` : ""}
      </div></div>`;
    $("#tGo").onclick = () => openTrack($("#tId").value.trim());
    if (!$("#sheet").classList.contains("show")) openSheet();
  }

  /* ---------- ui ---------- */
  function openSheet() { $("#overlay").classList.add("show"); $("#sheet").classList.add("show"); document.body.classList.add("lock"); }
  function closeSheet() { if ($("#fName")) readCust(); $("#overlay").classList.remove("show"); $("#sheet").classList.remove("show"); document.body.classList.remove("lock"); cz = null; }
  let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 1900); }

  document.addEventListener("click", (e) => {
    const g = (s) => e.target.closest(s);
    if (g("[data-close]") || e.target.id === "overlay") return closeSheet();
    if (g("[data-open]")) return openProduct(g("[data-open]").dataset.open);
    if (g("[data-tab]")) { tab = g("[data-tab]").dataset.tab; renderTabs(); renderGrid(); return; }
    if (g("[data-offer]")) { const t = g("[data-offer]").dataset.offer; if (byId(t)) return openProduct(t); tab = CATS.some((c) => c.id === t) ? t : "all"; renderTabs(); renderGrid(); $("#shop").scrollIntoView({ behavior: "smooth" }); return; }
    if (cz && g("[data-set]")) { const b = g("[data-set]"); cz[b.dataset.set] = b.dataset.set === "size" ? +b.dataset.v : b.dataset.v; cz.view = "live"; return czUpdate(); }
    if (cz && g("[data-view]")) { cz.view = g("[data-view]").dataset.view; return czUpdate(); }
    if (cz && g("[data-cq]")) { cz.qty = Math.max(1, cz.qty + +g("[data-cq]").dataset.cq); return czUpdate(); }
    if (g("#czAdd")) return czAdd();
    if (g("[data-ci]")) { readCust(); const b = g("[data-ci]"); cart[+b.dataset.ci].qty += +b.dataset.d; saveCart(); return openCart(); }
    if (g("#cartBtn")) return openCart();
    if (g("#trackBtn")) return openTrack();
    if (g("#sendBtn")) return send();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeSheet());
  window.addEventListener("storage", () => { load(); renderOffers(); renderTabs(); renderGrid(); });

  renderOffers(); renderTabs(); renderGrid(); saveCart();
  const tr = new URLSearchParams(location.search).get("track");
  if (tr) openTrack(tr);
})();

/* ---------- أيقونات السوشيال في الفوتر ---------- */
(() => {
  const ICONS = {
    facebook: ["فيسبوك", '<path fill="currentColor" d="M14 22v-8h3l.5-3.500H14V8.300c0-1 .5-2 2-2h1.600V3.200S16.200 3 14.800 3C12 3 10.200 4.700 10.200 7.800v2.700H7V14h3.200v8z"/>'],
    instagram: ["إنستجرام", '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.300" cy="6.700" r="1.300" fill="currentColor"/>'],
    tiktok: ["تيك توك", '<path fill="none" stroke="currentColor" stroke-width="3" d="M13.500 2.500V16a4 4 0 1 1-4-4M13.500 2.500c.2 3.300 2.500 5.500 6 5.600"/>'],
    whatsapp: ["واتساب", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 21l1.400-4.800A9 9 0 1 1 7.900 19.600z"/><path fill="currentColor" d="M8.700 7.300c.5-.4 1-.3 1.300.2l.8 1.500c.2.400.1.700-.2 1l-.6.700c.7 1.400 1.700 2.400 3.200 3.100l.8-.8c.3-.3.600-.3 1-.1l1.400.8c.5.300.6.800.2 1.300-.7.900-1.700 1.300-2.800 1-3-.8-5.200-3-6-5.800-.3-1.100 0-2.200.9-2.900z"/>']
  };
  const links = { ...SHOP.social, whatsapp: `https://wa.me/${SHOP.whatsapp}` };
  document.getElementById("social").innerHTML = Object.entries(ICONS).filter(([k]) => links[k])
    .map(([k, [name, svg]]) => `<a href="${esc(links[k])}" target="_blank" rel="noopener" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg></a>`).join("");
})();
