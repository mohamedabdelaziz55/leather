/* =========================================================
   Mofed Store — لوحة التحكم
   كل اللي بيظهر في الموقع بيتعدّل من هنا.
   ========================================================= */
(async () => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const app = $("#app");
  /* ممنوع حد يفتح اللوحة جوه موقع تاني ويخدع الأدمن يدوس على زراير */
  if (window.top !== window.self) { app.textContent = "افتح لوحة التحكم من لينكها مباشرة."; return; }
  const fb = DB.mode === "firebase";
  let view = "orders", pCat = "all", oFilter = "all";
  let tt; const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); };
  const run = async (p, ok) => {
    try { await p; if (ok) toast(ok); return true; }
    catch (e) { console.error(e); toast(e?.code === "permission-denied" ? "الحساب ده مش مسموحله يعدّل" : "ما اتحفظش، اتأكد من النت وجرّب تاني"); render(); return false; }
  };

  /* =========================================================
     Cloudinary: رفع ومسح الصور
     المفاتيح محفوظة في Firestore (private/cloudinary) والأدمن بس يقدر يقراها
     ========================================================= */
  const CLD = {
    cfg: null,
    async load() { this.denied = false; try { this.cfg = await DB.getPrivate("cloudinary"); } catch (e) { this.denied = e?.code === "permission-denied"; if (!this.denied) console.error(e); } return this.cfg; },
    ready() { return !!(this.cfg?.cloud && this.cfg?.key && this.cfg?.secret); },
    async sign(params) {
      const str = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + this.cfg.secret;
      const buf = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(str));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    },
    async call(action, params, file) {
      const p = { ...params, timestamp: Math.floor(Date.now() / 1000) };
      const fd = new FormData();
      Object.entries(p).forEach(([k, v]) => fd.append(k, v));
      fd.append("api_key", this.cfg.key); fd.append("signature", await this.sign(p));
      if (file) fd.append("file", file);
      const r = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(this.cfg.cloud)}/image/${action}`, { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.error) throw new Error(j.error?.message || "cloudinary " + r.status);
      return j;
    },
    async upload(file) { return (await this.call("upload", { folder: "mofed-store" }, await shrink(file))).secure_url; },
    /* public_id من رابط الصورة — صور الحساب ده بس */
    pid(url) {
      if (!this.cfg?.cloud || typeof url !== "string") return null;
      const m = url.match(/^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:.*?\/)?v\d+\/(.+?)\.[a-z0-9]+$/i);
      return m && m[1] === this.cfg.cloud ? decodeURIComponent(m[2]) : null;
    },
    async destroy(url) { const id = this.pid(url); if (id) await this.call("destroy", { public_id: id, invalidate: true }); }
  };
  /* تصغير الصورة قبل الرفع (أقصى 2000 بكسل) عشان المساحة المجانية تكفي */
  async function shrink(file) {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      if (k === 1 && file.size < 1.5e6) return file;
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise((res) => c.toBlob((b) => res(b || file), "image/jpeg", 0.86));
    } catch { return file; }
  }
  /* كل الصور المستخدمة في الموقع دلوقتي */
  function usedImgs() {
    const s = new Set();
    DB.all("products").forEach((p) => pImgs(p).forEach((u) => s.add(u)));
    DB.all("categories").forEach((c) => c.img && s.add(c.img));
    const walk = (o) => { if (!o) return; if (typeof o === "string") { if (/^https?:|^assets\//.test(o)) s.add(o); return; } if (typeof o === "object") Object.values(o).forEach(walk); };
    walk(DB.all("content"));
    return s;
  }
  /* امسح من Cloudinary أي صورة مش مستخدمة في أي حتة في الموقع */
  async function cleanup(urls) {
    if (!CLD.ready()) return;
    const used = usedImgs();
    const gone = [...new Set(urls)].filter((u) => u && !used.has(u) && CLD.pid(u));
    const res = await Promise.allSettled(gone.map((u) => CLD.destroy(u)));
    const bad = res.filter((r) => r.status === "rejected");
    if (bad.length) { console.error(bad); toast(`ما قدرتش أمسح ${bad.length} صورة من Cloudinary`); }
  }
  /* الصور اللي اترفعت في الفورم المفتوح ولسه ما اتحفظتش */
  let pending = [];
  function closeSheet(saved) {
    $("#overlay").classList.remove("show"); $("#sheet").classList.remove("show"); document.body.classList.remove("lock");
    if (!saved && pending.length) cleanup(pending);
    pending = [];
  }
  async function pickUpload(onUrl, btn) {
    if (!CLD.ready()) { toast("اربط Cloudinary من الإعدادات الأول، أو حط رابط صورة"); return; }
    const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.multiple = !!btn?.dataset.multi;
    inp.onchange = async () => {
      const files = [...inp.files]; if (!files.length) return;
      const label = btn?.textContent; if (btn) { btn.disabled = true; btn.textContent = "جاري الرفع…"; }
      for (const f of files) {
        try { const u = await CLD.upload(f); pending.push(u); onUrl(u); }
        catch (e) { console.error(e); toast("الصورة ما اترفعتش: " + (e.message || "")); }
      }
      if (btn) { btn.disabled = false; btn.textContent = label; }
    };
    inp.click();
  }
  /* حقل صورة واحدة: معاينة + رفع + رابط + شيل */
  const imgField = (name, url, label) => `<div class="imgf" data-imgf="${name}"><span class="lbl">${esc(label)}</span>
    <div class="imgf-row"><div class="imgf-th">${url ? `<img src="${esc(imgUrl(url, 200))}" alt="">` : "<small>مفيش صورة</small>"}</div>
    <div class="imgf-ctl"><input class="input" name="${name}" value="${esc(url)}" dir="ltr" placeholder="رابط صورة (أو ارفع)">
      <div style="display:flex;gap:6px"><button type="button" class="btn sm" data-up="${name}">ارفع صورة</button><button type="button" class="btn sm ghost" data-clear="${name}">شيل</button></div></div></div></div>`;
  function wireImgFields(form) {
    $$("[data-imgf]", form).forEach((box) => {
      const inp = $("input", box), th = $(".imgf-th", box);
      const show = () => (th.innerHTML = inp.value ? `<img src="${esc(imgUrl(inp.value, 200))}" alt="">` : "<small>مفيش صورة</small>");
      inp.addEventListener("change", show);
      $("[data-up]", box).onclick = (e) => pickUpload((u) => { inp.value = u; show(); }, e.target);
      $("[data-clear]", box).onclick = () => { inp.value = ""; show(); };
    });
  }

  /* =========================================================
     الدخول
     ========================================================= */
  function login() {
    app.innerHTML = `<div class="login"><form id="lf">
      <img src="assets/logo-sm.jpg" alt="Mofed Store" width="96" height="96" style="margin:0 auto;border-radius:14px">
      <h1>لوحة التحكم</h1>
      ${fb ? `<p>ادخل بإيميل وباسورد الأدمن</p>
        <label class="field"><input id="le" type="email" placeholder="الإيميل" dir="ltr" autocomplete="username" required autofocus></label>`
        : `<p>ديمو: الباسورد <b dir="ltr">${SHOP.adminPass}</b></p>`}
      <label class="field"><input id="lp" type="password" placeholder="الباسورد" dir="ltr" autocomplete="current-password" required ${fb ? "" : "autofocus"}></label>
      <button class="btn block" id="lb">دخول</button></form></div>`;
    $("#lf").onsubmit = async (e) => {
      e.preventDefault();
      const b = $("#lb"); b.disabled = true; b.textContent = "…";
      try { await DB.login($("#le")?.value.trim(), $("#lp").value); await afterLogin(); }
      catch (err) {
        console.error(err); b.disabled = false; b.textContent = "دخول";
        toast(/network/.test(err?.code) ? "مفيش نت" : err?.code === "auth/too-many-requests" ? "محاولات كتير، استنى شوية" : "الإيميل أو الباسورد غلط");
      }
    };
  }
  /* لينك admin.html?o=MF123456 اللي في رسالة الواتساب: بيفتح على الطلب نفسه وصورة العميل ظاهرة */
  const hot = /^MF\d{6}$/.exec(new URLSearchParams(location.search).get("o") || "")?.[0];
  let hotDone = false;
  async function showHot() {
    const o = DB.orders.find((x) => x.id === hot);
    if (!o) return toast(`الطلب #${hot} اتمسح أو قديم. لو قديم دوس "حمّل طلبات أقدم"`);
    if (o.items?.some((i) => i.hasPic) && !DB._pics[o.id]) { await run(DB.getPics(o.id)); if (view === "orders") render(); }
    $(".oc.hot")?.scrollIntoView({ block: "start" });
  }
  /* صور العملاء في الطلبات المفتوحة بتظهر لوحدها من غير ما تدوس */
  const picTried = new Set();
  async function autoPics(list) {
    const need = list.filter((o) => !["done", "cancelled"].includes(groupOf(o).id) && !DB._pics[o.id] && !picTried.has(o.id) && o.items?.some((i) => i.hasPic)).slice(0, 20);
    if (!need.length) return;
    need.forEach((o) => picTried.add(o.id));
    await Promise.allSettled(need.map((o) => DB.getPics(o.id)));
    if (view === "orders" && !$("#sheet").classList.contains("show") && !document.activeElement?.matches?.("input,textarea,select")) render();
  }
  async function afterLogin() {
    try { await DB.seedIfMissing(); } catch (e) { console.error(e); toast("الحساب ده مش أدمن"); await DB.logout(); return login(); }
    await CLD.load();
    if (CLD.denied) { toast("الحساب ده مش أدمن"); await DB.logout(); return login(); }
    let known = null;
    DB.watchOrders(() => {
      const nw = DB.orders.filter((o) => o.status === "new").map((o) => o.id);
      const fresh = known ? DB.orders.filter((o) => o.status === "new" && !known.has(o.id)) : [];
      if (fresh.length) alertNew(fresh);
      known = new Set(nw);
      document.title = (nw.length ? `(${nw.length}) ` : "") + "لوحة التحكم | Mofed Store";
      if (hot && !hotDone) { hotDone = true; view = "orders"; oFilter = "all"; render(); return showHot(); }
      if (["orders", "customers"].includes(view) && !$("#sheet").classList.contains("show") && !document.activeElement?.matches?.("input,textarea,select")) render();
    }, (e) => { console.error(e); toast("مش قادر أجيب الطلبات"); });
    render();
  }

  /* =========================================================
     إشعارات الطلبات الجديدة: نوتيفيكيشن + صوت طول ما لوحة التحكم مفتوحة
     ========================================================= */
  const canNotify = "Notification" in window;
  function beep() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18].forEach((t, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = i ? 1046 : 784; o.connect(g); g.connect(a.destination);
        g.gain.setValueAtTime(0.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.3, a.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.35);
        o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.4); });
    } catch {}
  }
  function alertNew(list) {
    toast(list.length > 1 ? `🆕 وصل ${list.length} طلبات جديدة` : "🆕 وصل طلب جديد");
    beep();
    if (canNotify && Notification.permission === "granted") list.slice(0, 3).forEach((o) => {
      try {
        const n = new Notification("🆕 طلب جديد — Mofed Store", { body: `#${o.id} • ${o.customer?.name || ""} • ${fmt(o.total || 0)}\n${(o.items || []).map((i) => i.qty + "× " + i.name).join("، ")}`, icon: "assets/icon-192.png", tag: o.id });
        n.onclick = () => { window.focus(); view = "orders"; oFilter = "all"; render(); n.close(); };
      } catch {}
    });
  }
  const bell = () => !canNotify ? "" : Notification.permission === "granted" ? `<span title="الإشعارات شغالة">🔔</span>`
    : Notification.permission === "denied" ? `<span title="الإشعارات مقفولة من إعدادات المتصفح">🔕</span>` : `<a href="#" id="notifyOn">🔔 فعّل الإشعارات</a>`;

  /* =========================================================
     الإطار
     ========================================================= */
  function shell(inner) {
    const orders = DB.orders;
    const today = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString());
    const nw = orders.filter((o) => o.status === "new").length;
    const tabs = [["orders", `الطلبات${nw ? ` (${nw})` : ""}`], ["customers", "العملاء"], ["products", "المنتجات"], ["categories", "الأقسام"], ["offers", "العروض"], ["shipping", "الشحن"], ["content", "واجهة الموقع"], ["options", "الألوان والخامات"], ["settings", "الإعدادات"]];
    app.innerHTML = `<div class="bar"><div class="wrap bar-in">
        <div class="logo"><img src="assets/logo-sm.jpg" alt="" width="40" height="40"><span><b>لوحة التحكم</b><small>Mofed Store</small></span></div>
        <span style="display:flex;gap:16px;align-items:center">${bell()}<a href="./" target="_blank">↗ فتح المتجر</a><a href="#" id="logout">خروج</a></span></div></div>
      <div class="wrap">
        <div class="atabs">${tabs.map(([id, n]) => `<button data-v="${id}" class="${view === id ? "on" : ""}">${n}</button>`).join("")}</div>
        ${view === "customers" ? `<div class="stats">
          <div class="stat"><small>طلبات النهارده</small><b>${today.length}</b></div>
          <div class="stat"><small>مبيعات النهارده</small><b>${fmt(today.filter((o) => o.status !== "cancelled").reduce((a, o) => a + (o.total || 0), 0))}</b></div>
          <div class="stat"><small>طلبات جديدة</small><b>${nw}</b></div>
          <div class="stat"><small>لسه ما خلصتش</small><b>${orders.filter((o) => groupOf(o).id === "work").length}</b></div>
        </div>` : ""}
        ${inner}
        ${fb ? "" : `<p style="text-align:center;margin:-20px 0 40px"><button class="btn sm danger" id="reset">↺ رجّع بيانات الديمو</button></p>`}
      </div>`;
  }
  const waLink = (phone, text) => `https://wa.me/${String(phone).replace(/\D/g, "").replace(/^0/, "20")}?text=${encodeURIComponent(text)}`;
  const sw = (attr, id, on) => `<label class="switch" title="ظاهر / مخفي"><input type="checkbox" ${attr}="${id}" ${on ? "checked" : ""}><span></span></label>`;
  const updown = (attr, id, i, n) => `<span class="ud"><button class="btn sm ghost" ${attr}="${id}" data-dir="-1" title="لفوق" aria-label="لفوق" ${i === 0 ? "disabled" : ""}>▲</button><button class="btn sm ghost" ${attr}="${id}" data-dir="1" title="لتحت" aria-label="لتحت" ${i === n - 1 ? "disabled" : ""}>▼</button></span>`;

  /* ---------- الطلبات ---------- */
  const oDate = (t) => new Date(t).toLocaleString("ar-EG", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
  /* السعر بيتحسب على جهاز الزبون، فممكن حد فاهم يبعت سعر أقل. بنراجعه على أسعار المتجر وقت الطلب */
  function priceWarn(o) {
    if (o.status !== "new") return "";
    const offers = DB.all("offers").filter((x) => x.on && x.ends > o.createdAt), gov = DB.all("govs").find((g) => normAr(g.name) === normAr(o.customer.city));
    const low = o.items.some((i) => {
      const p = DB.all("products").find((x) => x.id === i.pid); if (!p) return false;
      const best = offers.filter((x) => x.target === "all" || x.target === p.id || x.target === p.cat).sort((a, b) => b.percent - a.percent)[0];
      const made = DB.all("categories").find((c) => c.id === p.cat)?.custom !== false;
      const extra = made ? matAdd(p, i.material) + (i.initials ? +DB.all("settings").engravePrice || 0 : 0) : 0;
      return i.qty < 1 || i.unit < salePrice(sizePrice(p, i.size), best) + extra;
    });
    const sum = o.items.reduce((a, i) => a + i.unit * i.qty, 0) + o.shipping;
    return low || o.total < sum || (gov && o.shipping < (+gov.price || 0)) ? `<p class="owarn">⚠️ السعر في الطلب أقل من أسعار المتجر دلوقتي. راجعه مع العميل قبل ما تأكد.</p>` : "";
  }
  function orderCard(o) {
    const st = STATUSES.find((s) => s.id === o.status) || STATUSES[0], g = groupOf(o).id;
    const at = STEPS.findIndex((s) => s.id === o.status), next = at >= 0 ? STEPS[at + 1] : null, c = o.customer || {};
    return `<article class="oc g-${g} ${o.id === hot ? "hot" : ""}">
      <header><div><h3>${esc(c.name)}</h3><small><span dir="ltr">#${esc(o.id)}</span> · ${oDate(o.createdAt)}</small></div><span class="ost">${esc(st.name)}</span></header>
      ${at >= 0 ? `<div class="oprog" aria-hidden="true">${STEPS.map((_, i) => `<i class="${i <= at ? "on" : ""}"></i>`).join("")}</div>` : ""}
      ${priceWarn(o)}
      <div class="order-items">${(o.items || []).map((i) => orderItem(o, i)).join("")}</div>
      <dl><div><dt>الموبايل</dt><dd dir="ltr">${esc(c.phone)}</dd></div><div><dt>العنوان</dt><dd>${esc(c.city)}، ${esc(c.addr)}</dd></div><div><dt>الدفع</dt><dd>${esc(o.pay)}</dd></div>
        <div class="otot"><dt>الإجمالي <small>شامل شحن ${fmt(o.shipping || 0)}</small></dt><dd>${fmt(o.total || 0)}</dd></div></dl>
      <footer>
        ${next ? `<button class="btn sm onext" data-next="${esc(o.id)}" data-to="${next.id}">التالي: ${next.name}</button>` : ""}
        <select class="st" aria-label="حالة الطلب" data-status="${esc(o.id)}">${STATUSES.map((s) => `<option value="${s.id}" ${s.id === o.status ? "selected" : ""}>${s.name}</option>`).join("")}</select>
        <a class="olink wa" target="_blank" rel="noopener" href="${waLink(c.phone, `أهلاً ${c.name} 👋\nطلبك #${o.id} عندنا في Mofed Store.`)}">واتساب العميل</a>
        <button class="olink del" data-del-order="${esc(o.id)}">حذف الطلب</button>
      </footer></article>`;
  }
  function orders() {
    const all = DB.orders, k = DB.counts, inG = (g) => all.filter((o) => groupOf(o).id === g);
    /* oFilter: "all" أو مجموعة "g:work" أو حالة بعينها "preparing" */
    const list = oFilter === "all" ? all : oFilter.startsWith("g:") ? inG(oFilter.slice(2)) : all.filter((o) => o.status === oFilter);
    const cur = oFilter === "all" ? "all" : oFilter.startsWith("g:") ? oFilter.slice(2) : groupOf({ status: oFilter }).id;
    const td = all.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString() && o.status !== "cancelled");
    /* المفتوحة محمّلة كلها، واللي خلص والملغي عددهم من السيرفر */
    const num = (id) => id === "all" ? ["new", "work", "done", "cancelled"].reduce((a, g) => a + num(g), 0) : k && id in k ? k[id] : inG(id).length;
    const older = DB.more && ["all", "done", "cancelled"].includes(cur);
    const work = ORDER_GROUPS.find((g) => g.id === "work");
    shell(`<div class="ohead"><div><h2>الطلبات</h2><p>النهارده: ${td.length} طلب · ${fmt(td.reduce((a, o) => a + (o.total || 0), 0))}</p></div>
        <button class="olink" id="expOrders">تنزيل Excel</button></div>
      ${k?.old ? `<div class="oclean"><div><b>${k.old} طلب خلصوا أو اتلغوا من أكتر من ${keepName(+DB.all("settings").keepDays)}</b><small>هننزّلك ملف Excel فيهم الأول، وبعدها نسألك قبل المسح. اللي لسه ما خلصش مش بيتمسح.</small></div><button class="btn sm" id="cleanOld">نزّلهم وامسحهم</button></div>` : ""}
      <div class="oseg" role="group" aria-label="حالات الطلبات">${[{ id: "all", name: "الكل" }, ...ORDER_GROUPS].map((g) => `<button data-og="${g.id === "all" ? "all" : "g:" + g.id}" class="g-${g.id} ${cur === g.id ? "on" : ""}" aria-pressed="${cur === g.id}"><b>${num(g.id)}</b><span>${g.name}</span></button>`).join("")}</div>
      ${cur === "work" ? `<div class="osub">${[["g:work", "كلهم"], ...work.has.map((id) => [id, STATUSES.find((s) => s.id === id).name])].map(([v, n]) => `<button data-og="${v}" class="${oFilter === v ? "on" : ""}">${n}${v === "g:work" ? "" : ` (${all.filter((o) => o.status === v).length})`}</button>`).join("")}</div>` : ""}
      ${list.length ? `<div class="olist">${list.map(orderCard).join("")}</div>` : `<div class="panel"><div class="empty-s">${older && num(cur) ? "الطلبات دي أقدم من اللي متحمّل. دوس الزرار تحت." : num("all") ? "مفيش طلبات هنا دلوقتي." : "لسه مفيش طلبات. أول ما حد يطلب من المتجر هيظهر هنا على طول."}</div></div>`}
      ${older ? `<button class="btn ghost block omore" id="oMore">حمّل طلبات أقدم</button>` : ""}`);
    autoPics(list);
    if ($("#oMore")) $("#oMore").onclick = async (e) => { e.target.disabled = true; e.target.textContent = "بيتحمّل…"; await run(DB.loadOlder()); render(); };
    if ($("#cleanOld")) $("#cleanOld").onclick = cleanOld;
    $$("[data-og]").forEach((b) => (b.onclick = () => { oFilter = b.dataset.og; render(); }));
    $$("[data-next]").forEach((b) => (b.onclick = async () => { b.disabled = true; if (await run(DB.setOrderStatus(b.dataset.next, b.dataset.to), "الحالة اتحدثت ✓")) render(); else b.disabled = false; }));
    $("#expOrders").onclick = async (e) => { e.target.disabled = true; if (await run(DB.loadAll())) { save(`orders-${today()}.xlsx`, ordersXlsx(DB.orders)); render(); } };
  }
  const KEEP = [[30, "شهر"], [60, "شهرين"], [90, "3 شهور"], [180, "6 شهور"], [0, "ما تفكّرنيش"]];
  const keepName = (d) => KEEP.find(([n]) => n === d)?.[1] || d + " يوم";
  async function cleanOld(e) {
    e.target.disabled = true; e.target.textContent = "بيتجهّز…";
    let list; if (!await run(DB.staleOrders().then((l) => (list = l)))) return;
    if (!list.length) return render();
    save(`mofed-old-orders-${today()}.xlsx`, ordersXlsx(list));
    await new Promise((r) => setTimeout(r, 600)); // سيب التنزيل يبدأ قبل السؤال
    if (!confirm(`نزل ملف Excel فيه ${list.length} طلب. اتأكد إنه عندك الأول.\n\nنمسح الـ ${list.length} طلب دول نهائياً؟ بيانات عملائهم وصورهم ولينكات التتبع هتتمسح معاهم، ومش هترجع.`)) return render();
    await run(DB.deleteOrders(list), `اتمسح ${list.length} طلب ✓`); render();
  }

  /* الطلب بيكتبه الزبون، فصورة المنتج واللينك بيتجابوا من الكتالوج، وصورته لازم تكون صورة فعلاً */
  const orderPic = (u) => typeof u === "string" && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(u) ? u : "";
  function orderItem(o, i) {
    const p = DB.all("products").find((x) => x.id === i.pid), ph = photoLink(p, i.leather), n = o.items.indexOf(i), pic = orderPic(i.pic || DB._pics[o.id]?.[n]);
    return `<div class="oi">
      ${ph ? `<a href="${esc(ph)}" target="_blank" rel="noopener" title="افتح صورة المنتج"><img src="${esc(imgUrl(colorImg(p, i.leather), 160))}" alt="${esc(i.name)}"></a>` : `<span class="noth">${esc(String(i.name || "").slice(0, 2))}</span>`}
      <section><b>${esc(i.qty)}× ${esc(i.name)}</b> — ${fmt((i.unit || 0) * (i.qty || 0))}<br><small>${[esc(i.desc), i.note ? "📝 " + esc(i.note) : ""].filter(Boolean).join(" • ")}</small>
        ${p ? `<a class="link" href="${esc(designLink(i))}" target="_blank" rel="noopener">${i.leather && DB.all("categories").find((c) => c.id === p.cat)?.custom !== false ? "شوف التصميم" : "شوف المنتج"}</a>` : `<small>المنتج ده اتمسح من المتجر</small>`}
        ${pic ? `<button class="cpic" data-big="${esc(o.id)}"><img src="${pic}" alt="صورة العميل"><span>📎 صورة العميل<br><u>افتحها</u></span></button>` : i.hasPic ? `<button class="olink opic" data-pic="${esc(o.id)}">📎 شوف صورة العميل</button>` : i.ref ? `<small>📎 العميل هيبعت صورة تصميمه على الواتساب</small>` : ""}
      </section></div>`;
  }

  /* صورة العميل كبيرة، ومعاها زرار تنزيل */
  function bigPic(src, id) {
    const d = document.createElement("dialog"); d.className = "bigpic"; d.setAttribute("aria-label", "صورة العميل");
    d.innerHTML = `<img alt="صورة العميل"><div><a class="btn sm" download="${esc(id)}-design.jpg">⬇ نزّل الصورة</a><button class="btn sm ghost" autofocus>قفل</button></div>`;
    $("img", d).src = src; $("a", d).href = src;
    d.onclick = (e) => { if (!e.target.closest("a, img")) d.close(); };
    d.onclose = () => d.remove();
    document.body.append(d); d.showModal();
  }

  /* ---------- العملاء ---------- */
  function customersList() {
    const m = new Map();
    [...DB.orders].sort((a, b) => a.createdAt - b.createdAt).forEach((o) => {
      const key = String(o.customer?.phone || "").replace(/\D/g, "").replace(/^20/, "0") || o.id;
      const c = m.get(key) || { ...o.customer, phone: o.customer?.phone, orders: 0, total: 0, first: o.createdAt, last: 0 };
      Object.assign(c, { name: o.customer?.name || c.name, city: o.customer?.city || c.city, addr: o.customer?.addr || c.addr });
      c.orders++; if (o.status !== "cancelled") c.total += o.total || 0; c.last = o.createdAt; m.set(key, c);
    });
    return [...m.values()].sort((a, b) => b.last - a.last);
  }
  function customers() {
    const list = customersList();
    shell(`<div class="panel"><div class="panel-h"><h2>العملاء (${list.length})</h2><button class="btn sm ghost" id="expCust">⬇ تحميل Excel</button></div>
      <p class="hint">القايمة دي بتتجمع لوحدها من الطلبات، ولو طلبات العميل كلها اتمسحت بيختفي منها.${DB.more ? ` دول عملاء آخر الطلبات بس. <button class="olink" id="custAll">حمّل الكل</button>` : ""}</p>
      ${list.length ? `<div class="table"><table><thead><tr><th>الاسم</th><th>الموبايل</th><th>المحافظة</th><th>الطلبات</th><th>إجمالي المشتريات</th><th>آخر طلب</th><th></th></tr></thead><tbody>
        ${list.map((c) => `<tr><td><b>${esc(c.name)}</b><small>${esc(c.addr)}</small></td><td dir="ltr">${esc(c.phone)}</td><td>${esc(c.city)}</td><td>${c.orders}</td><td>${fmt(c.total)}</td><td>${new Date(c.last).toLocaleDateString("ar-EG")}</td>
          <td><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(c.phone, `أهلاً ${c.name} 👋`)}">واتساب</a></td></tr>`).join("")}
      </tbody></table></div>` : `<div class="empty-s">بيانات العملاء بتتجمع لوحدها من الطلبات.</div>`}
    </div>`);
    if ($("#custAll")) $("#custAll").onclick = async (e) => { e.target.disabled = true; await run(DB.loadAll()); render(); };
    $("#expCust").onclick = async (e) => { e.target.disabled = true; if (!await run(DB.loadAll())) return; save(`customers-${today()}.xlsx`, customersXlsx(customersList())); render(); };
  }
  const today = () => new Date().toISOString().slice(0, 10);
  function save(name, bytes) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  /* ---------- المنتجات ---------- */
  /* اللي بيدخل في الترتيب: الظاهر للزبون بس. المخفي بينزل آخر القايمة من غير أسهم */
  const inOrder = (p) => p.on !== false && (pCat === "all" ? DB.all("categories").find((c) => c.id === p.cat)?.on !== false : p.cat === pCat);
  function products() {
    const cats = DB.all("categories"), all = DB.all("products");
    const inCat = pCat === "all" ? all : all.filter((p) => p.cat === pCat), shown = inCat.filter(inOrder);
    const list = [...shown, ...inCat.filter((p) => !inOrder(p))];
    const catName = (id) => cats.find((c) => c.id === id)?.name || "⚠️ من غير قسم";
    shell(`<div class="panel"><div class="panel-h"><h2>المنتجات (${all.length})</h2><button class="btn sm" data-edit="new">+ منتج جديد</button></div>
      <div class="chips-a"><button class="${pCat === "all" ? "on" : ""}" data-pcat="all">الكل</button>${cats.map((c) => `<button class="${pCat === c.id ? "on" : ""}" data-pcat="${c.id}">${esc(c.name)} (${all.filter((p) => p.cat === c.id).length})</button>`).join("")}</div>
      <p class="hint">${pCat === "all" ? "دوس ▲ ▼ عشان تغيّر الترتيب: اللي فوق بيظهر للزبون الأول، في الصفحة الرئيسية وفي الأقسام. الترتيب بيتحفظ لوحده." : shown.length > 1 ? "دوس ▲ ▼ عشان تغيّر الترتيب. أول منتج هنا هو أول منتج في صفحة القسم، والترتيب بيتحفظ لوحده." : "الترتيب بيشتغل لما يكون في القسم منتجين ظاهرين أو أكتر."}</p>
      ${list.length ? list.map((p, i) => { const im = pImgs(p)[0]; return `<div class="rowi ${p.on === false ? "dim" : ""}">
        ${im ? `<img class="th" src="${esc(imgUrl(im, 160))}" alt="">` : `<div class="th noth">${esc(p.name.slice(0, 2))}</div>`}
        <div class="grow"><b>${i < shown.length ? `<span class="pnum">${i + 1}</span> ` : ""}${esc(p.name)} ${p.isNew ? `<span class="pill">وصل حديثاً</span>` : ""} ${p.best ? `<span class="pill">الأكثر طلباً</span>` : ""} ${p.on === false ? `<span class="pill off">مخفي</span>` : ""}</b>
          <small>${esc(catName(p.cat))} • ${priceRange(p)[0] !== priceRange(p)[1] ? "يبدأ من " : ""}${fmt(priceRange(p)[0])} • أقصى عدد ${maxQtyOf(p)} • ${pImgs(p).length} صورة${p.sizes ? " • مقاسات: " + esc(p.sizes.map((s) => s + (p.sizePrices?.[s] ? ` (${fmt(p.sizePrices[s])})` : "")).join("، ")) : ""}</small></div>
        ${i < shown.length ? updown("data-pmove", p.id, i, shown.length) : ""}
        ${sw("data-toggle-product", p.id, p.on !== false)}
        <button class="btn sm ghost" data-edit="${p.id}">تعديل</button></div>`; }).join("") : `<div class="empty-s">مفيش منتجات هنا.</div>`}
    </div>`);
  }
  function editProduct(id) {
    const cats = DB.all("categories");
    if (!cats.length) return toast("اعمل قسم الأول");
    const orig = id === "new" ? { id: uid("p"), cat: pCat !== "all" ? pCat : cats[0].id, name: "", price: 0, desc: "", imgs: [], sizes: null, best: false, on: true } : DB.all("products").find((x) => x.id === id);
    let imgs = [...pImgs(orig)];
    const cols = (orig.colors || []).map((c) => ({ ...c }));
    const mine = DB.all("colors").filter((c) => c.hex).map((c) => [c.name, c.hex.toLowerCase()]);
    const pal = [...mine, ...PALETTE.filter(([, h]) => !mine.some(([, x]) => x === h))];
    openSheet(`<div class="head"><h2>${id === "new" ? "منتج جديد" : "تعديل المنتج"}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><form class="form" id="pf">
        <label class="field"><span>اسم المنتج *</span><input name="name" value="${esc(orig.name)}" required></label>
        <div class="row2">
          <label class="field"><span>القسم</span><select name="cat">${cats.map((c) => `<option value="${c.id}" ${c.id === orig.cat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
          <label class="field"><span>السعر (ج.م) *</span><input name="price" type="number" min="0" value="${orig.price}" required></label>
        </div>
        <label class="field"><span>أقصى عدد يتضاف للسلة من المنتج ده *</span><input name="max" type="number" min="1" step="1" value="${maxQtyOf(orig)}" required></label>
        <label class="field"><span>الوصف</span><textarea name="desc" rows="4">${esc(orig.desc)}</textarea></label>
        <div class="field"><span>الصور <small>(أول صورة هي الأساسية. أحسن مقاس 1200 × 1500 بالطول، والقطعة في النص)</small></span>
          <div class="pimgs" id="pimgs"></div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm" id="pUp" data-multi="1">+ ارفع صور</button>
            <input class="input" id="pUrl" dir="ltr" placeholder="أو الصق رابط صورة واضغط إضافة" style="flex:1;min-width:180px;min-height:38px"><button type="button" class="btn sm ghost" id="pUrlAdd">إضافة</button></div></div>
        <div class="field"><span>ألوان المنتج <small>(اختياري. الزبون يدوس على اللون فتظهر صورته)</small></span>
          <div id="pcols"></div>
          <button type="button" class="btn sm" id="pcAdd">+ أضف لون</button>
          <div class="pal" id="pcPal" hidden>${pal.map(([n, h], i) => `<button type="button" data-pc="${i}" title="${esc(n)}" aria-label="${esc(n)}" style="background:${esc(h)}"></button>`).join("")}</div></div>
        <div class="field"><span>المقاسات وأسعارها <small>(اختياري. المقاس اللي من غير سعر بياخد سعر المنتج)</small></span>
          <div id="psizes"></div>
          <button type="button" class="btn sm" id="psAdd">+ أضف مقاس</button></div>
        <div id="popts"></div>
        <label class="chk"><span class="switch"><input type="checkbox" name="on" ${orig.on !== false ? "checked" : ""}><span></span></span> ظاهر في المتجر</label>
        <label class="chk"><span class="switch"><input type="checkbox" name="isNew" ${orig.isNew ? "checked" : ""}><span></span></span> يظهر في "وصل حديثاً"</label>
        <label class="chk"><span class="switch"><input type="checkbox" name="best" ${orig.best ? "checked" : ""}><span></span></span> يظهر في "الأكثر طلباً"</label>
        <button class="btn block">حفظ</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del="${orig.id}">حذف المنتج وصوره</button>` : ""}
      </form></div>`);
    const drawImgs = () => {
      $("#pimgs").innerHTML = imgs.length ? imgs.map((u, i) => `<div class="pimg"><img src="${esc(imgUrl(u, 200))}" alt="">${i === 0 ? `<span class="main">الأساسية</span>` : `<button type="button" data-main="${i}" title="خليها الأساسية">★</button>`}<button type="button" data-rm="${i}" class="rm" title="شيل">✕</button></div>`).join("") : `<small style="color:var(--muted)">مفيش صور — هيظهر اسم المنتج على خلفية جلد.</small>`;
      $$("[data-rm]", $("#pimgs")).forEach((b) => (b.onclick = () => { const [u] = imgs.splice(+b.dataset.rm, 1); cols.forEach((c) => { if (c.img === u && !imgs.includes(u)) c.img = ""; }); drawImgs(); }));
      $$("[data-main]", $("#pimgs")).forEach((b) => (b.onclick = () => { const [u] = imgs.splice(+b.dataset.main, 1); imgs.unshift(u); drawImgs(); }));
      drawCols();
    };
    /* ألوان المنتج: اسم وكود وصورة من صور المنتج لكل لون */
    const drawCols = () => {
      const box = $("#pcols");
      box.innerHTML = cols.map((c, i) => `<div class="pcol"><div class="pcol-h"><input type="color" value="${esc(c.hex)}" data-ch="${i}" aria-label="درجة اللون"><input class="input" value="${esc(c.name)}" data-cn="${i}" placeholder="اسم اللون" aria-label="اسم اللون"><input class="input code" value="${esc(c.hex.toUpperCase())}" data-cc="${i}" dir="ltr" maxlength="7" aria-label="كود اللون"><button type="button" class="rm" data-cx="${i}" aria-label="شيل اللون">✕</button></div>
        <small>${c.img ? "صورة اللون:" : "اختار صورة اللون ده:"}</small>
        <div class="pcol-i">${imgs.map((u, j) => `<button type="button" class="${u === c.img ? "on" : ""}" data-ci="${i}" data-j="${j}" aria-label="صورة ${j + 1}"><img src="${esc(imgUrl(u, 160))}" alt=""></button>`).join("")}<button type="button" class="up" data-cu="${i}">+ صورة</button></div></div>`).join("");
      const on = (sel, ev, fn) => $$(sel, box).forEach((el) => (el[ev] = () => fn(el)));
      const paint = (i, h) => { cols[i].hex = h; $(`[data-ch="${i}"]`, box).value = h; };
      on("[data-cn]", "oninput", (el) => (cols[+el.dataset.cn].name = el.value));
      on("[data-ch]", "oninput", (el) => { cols[+el.dataset.ch].hex = el.value; $(`[data-cc="${el.dataset.ch}"]`, box).value = el.value.toUpperCase(); });
      on("[data-cc]", "oninput", (el) => { const h = hexOf(el.value); el.classList.toggle("bad", !h); if (h) paint(+el.dataset.cc, h); });
      on("[data-cx]", "onclick", (el) => { cols.splice(+el.dataset.cx, 1); drawCols(); });
      on("[data-ci]", "onclick", (el) => { const c = cols[+el.dataset.ci], u = imgs[+el.dataset.j]; c.img = c.img === u ? "" : u; drawCols(); });
      on("[data-cu]", "onclick", (el) => { const c = cols[+el.dataset.cu]; pickUpload((u) => { imgs.push(u); c.img = u; drawImgs(); }, el); });
    };
    drawImgs();
    /* المقاسات: اسم وسعر لكل واحد */
    const sizeRow = (s = "", price = "") => { $("#psizes").insertAdjacentHTML("beforeend", `<div class="psize"><input class="input" data-sn value="${esc(s)}" placeholder="مثلاً: كبير" aria-label="المقاس"><input class="input" data-sp type="number" min="1" step="any" inputmode="decimal" value="${esc(price)}" placeholder="السعر (ج.م)" aria-label="سعر المقاس"><button type="button" class="rm" aria-label="شيل المقاس">✕</button></div>`); return $("#psizes").lastElementChild; };
    (orig.sizes || []).forEach((s) => sizeRow(s, orig.sizePrices?.[s] ?? ""));
    /* أنواع الجلد والخيط المتاحة للمنتج ده، من اللي ظاهر في قسمه. بنحفظ المقفول بس */
    const hide = { materials: new Set(orig.hide?.materials), stitches: new Set(orig.hide?.stitches) };
    const adds = { ...orig.adds };
    const optsIn = (k) => { const cat = $("#pf [name=cat]").value; return cats.find((c) => c.id === cat)?.custom === false ? [] : DB.all(k).filter((x) => optIn(x, cat)); };
    const drawOpts = () => {
      $("#popts").innerHTML = [["materials", "أنواع الجلد المتاحة للمنتج ده", "شيل العلامة من النوع اللي مش عايزه يظهر، واكتب زيادته في المنتج ده. الخانة الفاضية بتاخد السعر العام من الألوان والخامات"], ["stitches", "ألوان الخيط المتاحة للمنتج ده", "لو شيلت كل العلامات، اختيار الخيط هيختفي من المنتج"]].map(([k, t, h]) => {
        const list = optsIn(k);
        const box = (x) => `<label><input type="checkbox" data-hide="${k}" value="${esc(x.id)}" ${hide[k].has(x.id) ? "" : "checked"}> ${esc(x.name)}</label>`;
        const price = (x) => `<div class="madd">${box(x)}<span>+</span><input class="input" type="number" min="0" step="any" inputmode="decimal" data-madd="${esc(x.id)}" value="${esc(adds[x.id] ?? "")}" placeholder="${+x.add || 0}" aria-label="زيادة ${esc(x.name)} في المنتج ده"><span>ج.م</span></div>`;
        return list.length ? `<div class="field"><span>${t} <small>(${h})</small></span>${k === "materials" ? list.map(price).join("") : `<div class="ocats">${list.map(box).join("")}</div>`}</div>` : "";
      }).join("");
    };
    drawOpts();
    $("#pf [name=cat]").onchange = drawOpts;
    $("#popts").oninput = (e) => { const id = e.target.dataset.madd; if (id) adds[id] = e.target.value.trim(); };
    $("#popts").onchange = (e) => { const s = hide[e.target.dataset.hide]; if (s) e.target.checked ? s.delete(e.target.value) : s.add(e.target.value); };
    $("#psAdd").onclick = () => $("[data-sn]", sizeRow()).focus();
    $("#psizes").onclick = (e) => e.target.closest(".rm")?.parentElement.remove();
    $("#pcAdd").onclick = () => ($("#pcPal").hidden = !$("#pcPal").hidden);
    $("#pcPal").onclick = (e) => {
      const b = e.target.closest("[data-pc]"); if (!b) return;
      const [name, hex] = pal[+b.dataset.pc];
      cols.push({ id: uid("pc"), name, hex, img: "" }); $("#pcPal").hidden = true; drawCols();
    };
    $("#pUp").onclick = (e) => pickUpload((u) => { imgs.push(u); drawImgs(); }, e.target);
    $("#pUrlAdd").onclick = () => { const u = $("#pUrl").value.trim(); if (!/^https?:\/\/|^assets\//.test(u)) return toast("الرابط لازم يبدأ بـ https://"); imgs.push(u); $("#pUrl").value = ""; drawImgs(); };
    $("#pf").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (cols.some((c) => !c.name.trim())) return toast("اكتب اسم كل لون");
      if ($(".code.bad", e.target)) return toast("كود اللون مش مظبوط. لازم 6 خانات زي FFFFFF");
      /* كذا مقاس في خانة واحدة (39، 40، 41) بياخدوا نفس السعر */
      const sizes = [], sizePrices = {};
      for (const el of $$("#psizes .psize")) {
        const names = $("[data-sn]", el).value.split(/[,،]+/).map((s) => s.trim()).filter(Boolean), v = +$("[data-sp]", el).value;
        if (!names.length && v) return toast("اكتب اسم المقاس جنب السعر");
        names.forEach((s) => { sizes.push(/^\d+$/.test(s) ? +s : s); if (v > 0) sizePrices[sizes.at(-1)] = v; });
      }
      if (new Set(sizes.map(String)).size !== sizes.length) return toast("في مقاس متكرر");
      const mats = optsIn("materials");
      if (mats.length && mats.every((x) => hide.materials.has(x.id))) return toast("سيب نوع جلد واحد على الأقل");
      const row = { ...orig, name: f.get("name").trim(), cat: f.get("cat"), price: +f.get("price"), desc: f.get("desc").trim(), imgs: [...imgs], sizes: sizes.length ? sizes : null, best: !!f.get("best"), isNew: !!f.get("isNew"), on: !!f.get("on") };
      delete row.colors; if (cols.length) row.colors = cols.map((c) => ({ ...c, name: c.name.trim() }));
      delete row.sizePrices; if (Object.keys(sizePrices).length) row.sizePrices = sizePrices;
      delete row.max; if (+f.get("max") > 0) row.max = +f.get("max");
      delete row.img;
      delete row.adds;
      DB.all("materials").forEach(({ id }) => { const v = adds[id] ?? ""; if (v !== "") row.adds = { ...row.adds, [id]: +v }; });
      delete row.hide;
      for (const k in hide) { const ids = DB.all(k).map((x) => x.id).filter((x) => hide[k].has(x)); if (ids.length) row.hide = { ...row.hide, [k]: ids }; }
      /* منتج جديد أو اتنقل لقسم تاني: بيتحط آخر القسم من غير ما يغيّر ترتيب الباقي */
      const rest = DB.all("products").filter((x) => x.id !== row.id), saving = row.cat !== orig.cat ? DB.setAll("products", [...rest, row]) : DB.save("products", row);
      const removed = pImgs(orig).filter((u) => !imgs.includes(u));
      busy(e.target);
      if (await run(saving, "اتحفظ ✓ وظهر في المتجر")) { const up = pending; pending = []; closeSheet(true); render(); cleanup([...removed, ...up.filter((u) => !imgs.includes(u))]); }
    };
  }

  /* ---------- الأقسام ---------- */
  function categories() {
    const list = DB.all("categories"), prods = DB.all("products");
    shell(`<div class="panel"><div class="panel-h"><h2>الأقسام (${list.length})</h2><button class="btn sm" data-cat="new">+ قسم جديد</button></div>
      <p class="hint">قسم "العروض" بيظهر لوحده في المتجر لما يكون فيه عرض شغال. الترتيب هنا هو ترتيب الأقسام في الموقع.</p>
      ${list.map((c, i) => `<div class="rowi ${c.on === false ? "dim" : ""}">
        ${c.img ? `<img class="th" src="${esc(imgUrl(c.img, 160))}" alt="">` : `<div class="th noth">${esc(c.name.slice(0, 2))}</div>`}
        <div class="grow"><b>${esc(c.name)} ${c.on === false ? `<span class="pill off">مخفي</span>` : ""}</b><small>${c.custom === false ? "منتجات جاهزة" : "بيتفصّل"} • ${prods.filter((p) => p.cat === c.id).length} منتج${c.desc ? " • " + esc(c.desc) : ""}</small></div>
        ${updown("data-cmove", c.id, i, list.length)}
        ${sw("data-toggle-cat", c.id, c.on !== false)}
        <button class="btn sm ghost" data-cat="${c.id}">تعديل</button></div>`).join("") || `<div class="empty-s">مفيش أقسام.</div>`}
    </div>`);
  }
  function editCat(id) {
    const orig = id === "new" ? { id: uid("c"), name: "", desc: "", img: "", shape: "none", on: true } : DB.all("categories").find((c) => c.id === id);
    const count = DB.all("products").filter((p) => p.cat === id).length;
    openSheet(`<div class="head"><h2>${id === "new" ? "قسم جديد" : "تعديل القسم"}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><form class="form" id="cf">
        <label class="field"><span>اسم القسم *</span><input name="name" value="${esc(orig.name)}" required></label>
        <label class="field"><span>وصف قصير (بيظهر في صفحة القسم)</span><textarea name="desc" rows="2">${esc(orig.desc)}</textarea></label>
        <label class="field"><span>فقرة آخر صفحة القسم (بتساعد جوجل. فاضية = تختفي)</span><textarea name="about" rows="5">${esc(SHOP.catAbout(orig))}</textarea></label>
        ${imgField("img", orig.img, "صورة القسم (أحسن مقاس 1600 × 1200 بالعرض)")}
        <label class="chk" style="margin-bottom:4px"><span class="switch"><input type="checkbox" name="custom" ${orig.custom !== false ? "checked" : ""}><span></span></span> القسم ده بيتفصّل</label>
        <p class="hint" style="padding:0;margin:0 0 14px">شغّال: منتجاته بتظهر في صفحة "فصّل قطعتك"، والزبون يختار لون الجلد والخيط والحروف. مقفول: منتجات جاهزة زي الساعات والنضارات، بتظهر في قسمها بس ومن غير اختيارات تفصيل.</p>
        <label class="chk"><span class="switch"><input type="checkbox" name="on" ${orig.on !== false ? "checked" : ""}><span></span></span> ظاهر في المتجر</label>
        <button class="btn block">حفظ</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del-cat="${orig.id}">${count ? `حذف القسم (فيه ${count} منتج)` : "حذف القسم"}</button>` : ""}
      </form></div>`);
    wireImgFields($("#cf"));
    $("#cf").onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const about = f.get("about").replace(/\r\n/g, "\n").trim();
      const row = { ...orig, ...(about !== SHOP.catAbout(orig) ? { about } : {}), name: f.get("name").trim(), desc: f.get("desc").trim(), img: f.get("img").trim(), custom: !!f.get("custom"), on: !!f.get("on") };
      busy(e.target);
      if (await run(DB.save("categories", row), "القسم اتحفظ ✓")) { const up = pending; pending = []; closeSheet(true); render(); cleanup([orig.img, ...up].filter((u) => u && u !== row.img)); }
    };
  }

  /* ---------- العروض ---------- */
  function targetName(t) { return t === "all" ? "كل المنتجات" : DB.all("categories").find((c) => c.id === t)?.name || DB.all("products").find((p) => p.id === t)?.name || "⚠️ اتمسح"; }
  function offers() {
    const list = DB.all("offers"), now = Date.now();
    shell(`<div class="panel"><div class="panel-h"><h2>العروض</h2><button class="btn sm" data-offer="new">+ عرض جديد</button></div>
      ${list.length ? list.map((o) => { const live = o.on && o.ends > now; return `<div class="rowi">
        <div style="font-family:var(--en);font-size:30px;font-weight:700;color:var(--cognac);min-width:70px;text-align:center" dir="ltr">-${o.percent}%</div>
        <div class="grow"><b>${esc(o.title)} <span class="pill ${live ? "" : "off"}">${live ? "شغال" : o.ends <= now ? "انتهى" : "متوقف"}</span></b>
          <small>على: ${esc(targetName(o.target))} • ينتهي ${new Date(o.ends).toLocaleString("ar-EG")}</small></div>
        ${sw("data-toggle-offer", o.id, o.on)}
        <button class="btn sm ghost" data-offer="${o.id}">تعديل</button></div>`; }).join("") : `<div class="empty-s">مفيش عروض.</div>`}
    </div>`);
  }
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
        <div class="note">⏱️ العدّاد بيظهر في المتجر لوحده، وقسم "العروض" بيظهر طول ما في عرض شغال، والسعر بيرجع طبيعي أول ما الوقت يخلص.</div>
        <button class="btn block">حفظ ونشر العرض</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del-offer="${o.id}">حذف العرض</button>` : ""}
      </form></div>`);
    $("#of").onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const saving = DB.save("offers", { ...o, title: f.get("title").trim(), target: f.get("target"), percent: +f.get("percent"), ends: new Date(f.get("ends")).getTime(), on: true });
      busy(e.target);
      if (await run(saving, "العرض اتنشر ✓")) { closeSheet(true); render(); }
    };
  }

  /* ---------- الشحن: المحافظات وأسعار التوصيل ---------- */
  function shipping() {
    let rows = clone(DB.all("govs"));
    shell(`<form class="panel" id="gf"><div class="panel-h"><h2>المحافظات وأسعار التوصيل</h2><button class="btn sm">حفظ</button></div>
      <p class="hint">اقفل أي محافظة عشان تختفي من السلة ومحدش يقدر يطلب منها. السعر 0 معناه توصيل مجاني. أي تعديل محتاج تدوس "حفظ".</p>
      <div class="gbulk"><label for="gAll"><b>عدّل كل الأسعار مرة واحدة</b><small>اكتب المبلغ واختار. المحافظات المجانية بتفضل مجانية مع الزيادة والتنقيص.</small></label>
        <div><input class="input" id="gAll" type="number" min="0" placeholder="مثلاً 5" inputmode="numeric"><button type="button" class="btn sm" data-gstep="1">زوّد</button><button type="button" class="btn sm ghost" data-gstep="-1">نقّص</button><button type="button" class="btn sm ghost" id="gAllBtn">خليه سعر الكل</button></div></div>
      <div class="gtools"><span id="gCount"></span>
        <button type="button" class="olink" data-gall="1">شغّل الكل</button><button type="button" class="olink" data-gall="0">وقّف الكل</button></div>
      <div class="govs" id="gRows"></div>
      <div class="gtools"><input class="input" id="gNew" placeholder="محافظة أو منطقة جديدة" aria-label="اسم المحافظة الجديدة" style="flex:1"><input class="input" id="gNewP" type="number" min="0" placeholder="السعر" aria-label="سعر التوصيل"><button type="button" class="btn sm" id="gAdd">إضافة</button></div>
      <div class="form"><button class="btn block">حفظ</button></div></form>`);
    const read = () => $$("#gRows .gov").forEach((el, i) => { rows[i].name = $("[data-gn]", el).value.trim(); rows[i].price = $("[data-gp]", el).value; rows[i].on = $("[data-go]", el).checked; });
    const count = () => { $("#gCount").textContent = `شغال ${rows.filter((r) => r.on !== false).length} من ${rows.length}`; };
    const draw = () => {
      $("#gRows").innerHTML = rows.map((r, i) => `<div class="gov ${r.on === false ? "off" : ""}"><label class="switch" title="شغالة / متوقفة"><input type="checkbox" data-go ${r.on !== false ? "checked" : ""} aria-label="تشغيل ${esc(r.name)}"><span></span></label>
        <input class="input" data-gn value="${esc(r.name)}" aria-label="اسم المحافظة" required><input class="input" data-gp type="number" min="0" value="${esc(r.price)}" aria-label="سعر التوصيل لـ ${esc(r.name)}" required><small>ج.م</small>
        <button type="button" class="x" data-grm="${i}" title="حذف" aria-label="حذف ${esc(r.name)}">✕</button></div>`).join("");
      count();
    };
    draw();
    $("#gRows").onchange = (e) => { if (e.target.matches("[data-go]")) { e.target.closest(".gov").classList.toggle("off", !e.target.checked); read(); count(); } };
    $("#gRows").onclick = (e) => { const b = e.target.closest("[data-grm]"); if (!b) return; read(); const r = rows[+b.dataset.grm]; if (confirm(`تحذف "${r.name}" خالص؟ لو عايز توقفها مؤقتاً اقفلها بس.`)) { rows.splice(+b.dataset.grm, 1); draw(); } };
    $$("[data-gall]").forEach((b) => (b.onclick = () => { read(); rows.forEach((r) => (r.on = b.dataset.gall === "1")); draw(); }));
    $("#gAllBtn").onclick = () => { const v = $("#gAll").value; if (v === "" || +v < 0) return toast("اكتب السعر الأول"); read(); rows.forEach((r) => (r.price = +v)); draw(); toast("اتطبق على الكل، دوس حفظ"); };
    /* زيادة أو تنقيص نفس المبلغ من كل المحافظات: المجاني بيفضل مجاني، والتنقيص ما يخليش محافظة مجانية بالغلط */
    $$("[data-gstep]").forEach((b) => (b.onclick = () => {
      const v = +$("#gAll").value, d = v * +b.dataset.gstep;
      if (!(v > 0)) return toast("اكتب المبلغ الأول");
      read(); const paid = rows.filter((r) => +r.price > 0), low = paid.find((r) => +r.price + d <= 0);
      if (!paid.length) return toast("كل المحافظات مجانية");
      if (low) return toast(`ما ينفعش: ${low.name} سعرها ${low.price} بس`);
      paid.forEach((r) => (r.price = +r.price + d)); draw();
      toast(`${d > 0 ? "زاد" : "نقص"} ${v} ج.م على ${paid.length} محافظة، دوس حفظ`);
    }));
    $("#gAdd").onclick = () => {
      const name = $("#gNew").value.trim(), price = $("#gNewP").value;
      if (!name || price === "" || +price < 0) return toast("اكتب الاسم والسعر");
      read(); if (rows.some((r) => normAr(r.name) === normAr(name))) return toast("المحافظة دي موجودة");
      rows.push({ id: uid("g"), name, price: +price, on: true }); $("#gNew").value = $("#gNewP").value = ""; draw(); toast("اتضافت، دوس حفظ");
    };
    ["gNew", "gNewP", "gAll"].forEach((id) => ($("#" + id).onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); if (id !== "gAll") $("#gAdd").click(); } }));
    $("#gf").onsubmit = async (e) => {
      e.preventDefault(); read();
      if (new Set(rows.map((r) => normAr(r.name))).size !== rows.length) return toast("في اسم متكرر");
      const out = rows.map((r) => ({ ...r, price: Math.max(0, +r.price || 0) }));
      busy(e.target);
      if (await run(DB.setAll("govs", out), "أسعار التوصيل اتحفظت ✓")) render();
    };
  }

  /* ---------- واجهة الموقع ---------- */
  const sizer = (name, val, label, max) => `<label class="field"><span>${label}: <output></output></span><input type="range" class="rng" name="${name}" min="60" max="${max}" step="5" value="${+val || 100}"></label>`;
  const faqRow = (x) => `<div class="faqr">
      <label class="field"><span>السؤال</span><input value="${esc(x.q)}"></label>
      <label class="field"><span>الإجابة</span><textarea rows="2" placeholder="اكتب الإجابة عشان السؤال يظهر في المتجر">${esc(x.a)}</textarea></label>
      <div class="faqb"><button type="button" class="btn sm ghost" data-faq="up" aria-label="طلّع السؤال لفوق">↑</button><button type="button" class="btn sm ghost" data-faq="down" aria-label="نزّل السؤال لتحت">↓</button><button type="button" class="btn sm ghost" data-faq="rm">امسح السؤال</button></div></div>`;
  function content() {
    const c = clone(DB.all("content"));
    const t = (name, val, label, rows) => rows ? `<label class="field"><span>${label}</span><textarea name="${name}" rows="${rows}">${esc(val)}</textarea></label>` : `<label class="field"><span>${label}</span><input name="${name}" value="${esc(val)}"></label>`;
    const listBlock = (key, items, label, max) => `<div class="cblock"><h3>${label} <small>(سيب السطر فاضي عشان يتشال)</small></h3>
      ${[...items, ...Array(Math.max(0, max - items.length)).fill({})].slice(0, max).map((x, i) => `<div class="row2">${t(`${key}.${i}.title`, x.title, `العنوان ${i + 1}`)}${t(`${key}.${i}.text`, x.text, "الوصف")}</div>`).join("")}</div>`;
    shell(`<form class="panel" id="ctf"><div class="panel-h"><h2>واجهة الموقع</h2><button class="btn sm">حفظ التعديلات</button></div>
      <div class="form">
        <div class="cblock"><h3>الشريط اللي فوق خالص</h3>${t("strip", c.strip, "النص (لو في عرض شغال بيظهر العرض مكانه — سيبه فاضي عشان يختفي)")}</div>
        <div class="cblock"><h3>البانر الرئيسي</h3>
          ${t("hero.eyebrow", c.hero?.eyebrow, "سطر صغير فوق العنوان")}
          ${sizer("hero.eyebrowSize", c.hero?.eyebrowSize, "حجم السطر الصغير", 250)}
          ${t("hero.title", c.hero?.title, "العنوان الكبير (Enter = سطر جديد)", 2)}
          ${sizer("hero.titleSize", c.hero?.titleSize, "حجم العنوان الكبير", 140)}
          <div class="hprev" id="hprev" aria-label="معاينة"><i></i><b></b></div>
          ${t("hero.text", c.hero?.text, "الكلام تحت العنوان", 3)}
          ${imgField("hero.img", c.hero?.img, "صورة البانر (أحسن مقاس 2000 × 2000 مربعة، والقطعة في النص)")}
          <div class="row2">${t("hero.btn1", c.hero?.btn1, "زرار 1 (يروح للأقسام)")}${t("hero.btn2", c.hero?.btn2, "زرار 2 (يفتح صفحة فصّل قطعتك)")}</div></div>
        ${listBlock("trust", c.trust || [], "المميزات (الشريط تحت البانر)", 4)}
        <div class="cblock"><h3>قسم "من الورشة"</h3>
          ${t("story.eyebrow", c.story?.eyebrow, "سطر صغير")}
          ${t("story.title", c.story?.title, "العنوان (سيبه فاضي عشان القسم يختفي)", 2)}
          ${t("story.text", c.story?.text, "الكلام", 4)}
          <div class="row2">${imgField("story.img", c.story?.img, "الصورة الكبيرة")}${imgField("story.img2", c.story?.img2, "صورة صغيرة 1")}</div>${imgField("story.img3", c.story?.img3, "صورة صغيرة 2")}</div>
        ${listBlock("steps", c.steps || [], "خطوات الشغل", 4)}
        <div class="cblock"><h3>صفحة "فصّل قطعتك"</h3>
          ${t("make.title", c.make?.title, "العنوان الكبير (Enter = سطر جديد)", 2)}
          ${t("make.text", c.make?.text, "الكلام تحت العنوان", 3)}
          ${imgField("make.img", c.make?.img, "صورة البانر (أحسن مقاس 2000 × 1000 بالعرض، والقطعة ناحية الشمال، ومن غير كلام مكتوب عليها)")}
          <div class="row2">${t("make.btn1", c.make?.btn1, "زرار 1 (ينزل للموديلات)")}${t("make.btn2", c.make?.btn2, "زرار 2 (يروح لأقسام الجاهز)")}</div></div>
        <div class="cblock"><h3>بانر "حفر الاسم"</h3>
          ${t("custom.title", c.custom?.title, "العنوان (سيبه فاضي عشان البانر يختفي)")}
          ${t("custom.text", c.custom?.text, "الكلام", 2)}
          ${imgField("custom.img", c.custom?.img, "الصورة")}
          ${t("custom.btn", c.custom?.btn, "نص الزرار")}</div>
        <div class="cblock"><h3>الكلام اللي في صفحة المنتج <small>(تحت زرار "أضف للسلة"، ومشترك لكل المنتجات)</small></h3>
          <p class="hint" style="padding:0;margin:0 0 12px">لو سبت العنوان فاضي، الجزء ده بيختفي. و"مدة التنفيذ" و"الخامة والعناية" بيظهروا في المنتجات اللي بتتفصّل بس.</p>
          ${t("info.make.title", c.info?.make?.title, "العنوان: مدة التنفيذ")}${t("info.make.text", c.info?.make?.text, "الكلام (عدد الأيام بيتضاف لوحده، وبيتغير من الإعدادات)", 2)}
          ${t("info.ship.title", c.info?.ship?.title, "العنوان: الشحن والدفع")}${t("info.ship.text", c.info?.ship?.text, "الكلام (أسعار التوصيل بتتكتب لوحدها قبله، وبتتغير من الشحن)", 2)}
          ${t("info.care.title", c.info?.care?.title, "العنوان: الخامة والعناية")}${t("info.care.text", c.info?.care?.text, "الكلام", 2)}</div>
        <div class="cblock"><h3>الأسئلة الشائعة <small>(آخر الصفحة الرئيسية)</small></h3>
          <div class="row2">${t("faq.title", c.faq?.title, "العنوان (سيبه فاضي عشان القسم يختفي)")}${t("faq.text", c.faq?.text, "سطر صغير تحت العنوان")}</div>
          <p class="hint" style="padding:0;margin:0 0 12px">السؤال اللي من غير إجابة مش بيظهر في المتجر.</p>
          <div id="faqRows">${(c.faq?.items || []).map(faqRow).join("")}</div>
          <button type="button" class="btn sm ghost" id="addFaq">+ سؤال جديد</button></div>
        <div class="cblock"><h3>فقرة التعريف بالمتجر <small>(آخر الصفحة الرئيسية، وبتساعد جوجل يعرف بتبيع إيه)</small></h3>
          <p class="hint" style="padding:0;margin:0 0 12px">اكتب الحاجات اللي بتبيعها فعلاً بكلام طبيعي. لو سبت الخانتين فاضيين، الفقرة بتختفي.</p>
          ${t("seo.title", c.seo?.title, "العنوان")}${t("seo.text", c.seo?.text, "الكلام (Enter = سطر جديد)", 5)}</div>
        <div class="cblock"><h3>الفوتر</h3>${t("footer", c.footer, "نبذة قصيرة تحت اللوجو", 2)}</div>
        <button class="btn block">حفظ التعديلات</button>
      </div></form>`);
    wireImgFields($("#ctf"));
    const hprev = () => {
      const v = (k) => $(`#ctf [name="hero.${k}"]`);
      ["eyebrowSize", "titleSize"].forEach((k) => (v(k).closest("label").querySelector("output").textContent = v(k).value + "%"));
      const [i, b] = $("#hprev").children;
      i.textContent = v("eyebrow").value; i.style.fontSize = 20 * v("eyebrowSize").value / 100 + "px";
      b.textContent = v("title").value; b.style.fontSize = 44 * v("titleSize").value / 100 + "px";
    };
    hprev(); $("#ctf").addEventListener("input", hprev);
    $("#addFaq").onclick = () => { $("#faqRows").insertAdjacentHTML("beforeend", faqRow({})); $("#faqRows").lastElementChild.querySelector("input").focus(); };
    $("#faqRows").onclick = (e) => {
      const b = e.target.closest("[data-faq]"); if (!b) return;
      const row = b.closest(".faqr"), k = b.dataset.faq;
      if (k === "rm") row.remove();
      else if (k === "up") row.previousElementSibling?.before(row);
      else row.nextElementSibling?.after(row);
    };
    $("#ctf").onsubmit = async (e) => {
      e.preventDefault();
      const before = [...usedImgs()];
      const n = clone(c);
      new FormData(e.target).forEach((v, k) => {
        const path = k.split("."); let o = n;
        path.slice(0, -1).forEach((p, i) => { o[p] ??= /^\d+$/.test(path[i + 1]) ? [] : {}; o = o[p]; });
        o[path.at(-1)] = String(v).trim();
      });
      n.faq = { ...n.faq, items: $$("#faqRows .faqr").map((r) => ({ q: $("input", r).value.trim(), a: $("textarea", r).value.trim() })).filter((x) => x.q || x.a) };
      if (n.faq.items.some((x) => !x.q)) return toast("فيه إجابة من غير سؤال في الأسئلة الشائعة");
      ["trust", "steps"].forEach((k) => (n[k] = (n[k] || []).filter((x) => x && (x.title || x.text))));
      busy(e.target);
      if (await run(DB.setAll("content", n), "الواجهة اتحدثت ✓")) { const up = pending; pending = []; render(); cleanup([...before, ...up]); }
    };
  }

  /* ---------- الألوان والخامات ---------- */
  /* ألوان الجلد والخيط وأنواع الجلد: كل واحد بيتحدد له يظهر في تفصيل أنهي قسم */
  const OPTS = {
    colors: { title: "ألوان الجلد", add: "لون جديد", one: "لون الجلد", ph: "مثلاً: عسلي" },
    stitches: { title: "ألوان الخيط", add: "خيط جديد", one: "لون الخيط", ph: "مثلاً: هافان" },
    materials: { title: "أنواع الجلد", add: "نوع جديد", one: "نوع الجلد", ph: "مثلاً: جلد بقري" }
  };
  /* ألوان جاهزة بالأسامي، عشان محدش يحتاج يعرف الأكواد */
  const PALETTE = [
    ["بني", "#6b4226"], ["بني غامق", "#3b2418"], ["بني فاتح", "#8b5a32"], ["بني محروق", "#4a2511"], ["بني محمر", "#7a3420"], ["شوكولاتة", "#4b2e20"], ["قهوة", "#5a3d2b"],
    ["كونياك", "#9a5b2c"], ["عسلي", "#b5752f"], ["هافان", "#a5673f"], ["جملي", "#b9824f"], ["جملي فاتح", "#c68b54"], ["طبيعي", "#d9b48a"],
    ["بيج", "#eadcc0"], ["كريمي", "#f3e9d2"], ["أوف وايت", "#f7f4ee"], ["أبيض", "#ffffff"], ["رمادي فاتح", "#c9c7c3"], ["رمادي", "#8a8783"], ["رمادي غامق", "#4a4a4a"], ["أسود", "#1c1a19"],
    ["أحمر", "#b4302a"], ["أحمر غامق", "#8b1e1e"], ["نبيتي", "#6b1f2a"], ["وردي", "#d98c9a"], ["فوشيا", "#b83268"], ["برتقالي", "#d2691e"], ["طوبي", "#a8482f"], ["خردلي", "#c9982f"], ["أصفر", "#e3b92f"], ["دهبي", "#c9a14a"], ["فضي", "#bfc1c2"],
    ["زيتي", "#5c5a32"], ["أخضر", "#3f7042"], ["أخضر غامق", "#23412f"], ["تركواز", "#2f8f8b"], ["لبني", "#8fb8d4"], ["أزرق", "#2f5d9b"], ["كحلي", "#22304a"], ["بنفسجي", "#5b3a6e"], ["موف", "#9a7fb0"]
  ];
  /* كود اللون: FFFFFF أو #fff ← #ffffff، ولو غلط بيرجع فاضي */
  const hexOf = (v) => { const m = String(v).trim().replace(/^#/, "").toLowerCase(); return /^[0-9a-f]{6}$/.test(m) ? "#" + m : /^[0-9a-f]{3}$/.test(m) ? "#" + [...m].map((c) => c + c).join("") : ""; };
  const designCats = () => DB.all("categories").filter((c) => c.custom !== false);
  function options() {
    const cats = designCats();
    const where = (x) => { const on = cats.filter((c) => !(x.not || []).includes(c.id)); return on.length === cats.length ? "كل الأقسام" : on.length ? on.map((c) => c.name).join("، ") : "مش ظاهر في أي قسم"; };
    shell(`<p class="hint" style="padding:0 4px 12px">الزرار الأخضر بيخفي أو يظهر الاختيار في المتجر كله. ومن <b>تعديل</b> تحدد يظهر في تفصيل أنهي قسم.</p>` + Object.entries(OPTS).map(([k, o]) => `<div class="panel"><div class="panel-h"><h2>${o.title}</h2><button class="btn sm" data-opt="${k}" data-id="new">+ ${o.add}</button></div>
      ${DB.all(k).map((x) => `<div class="rowi opt ${x.on === false ? "dim" : ""}">
        ${k === "materials" ? "" : `<i class="dotc" style="background:${esc(x.hex || "conic-gradient(#8b5a32 0 50%,#efe3cf 0)")}"></i>`}
        <div class="grow"><b>${esc(x.name)} ${x.on === false ? `<span class="pill off">مخفي</span>` : ""}</b><small>${x.add ? "+" + fmt(x.add) + " • " : ""}${esc(where(x))}</small></div>
        ${sw(`data-toggle-opt="${k}" data-id`, x.id, x.on !== false)}
        <button class="btn sm ghost" data-opt="${k}" data-id="${x.id}">تعديل</button></div>`).join("") || `<div class="empty-s">مفيش ${o.title}.</div>`}
    </div>`).join(""));
  }
  function editOpt(k, id) {
    const o = OPTS[k], cats = designCats();
    const orig = id === "new" ? { id: uid(k[0]), name: "", on: true, ...(k === "materials" ? { add: 0 } : { hex: k === "colors" ? "#7a4a2a" : "#eadcc0" }) } : DB.all(k).find((x) => x.id === id);
    if (!orig) return;
    openSheet(`<div class="head"><h2>${id === "new" ? o.add : "تعديل " + o.one}</h2><button class="x" data-close>✕</button></div>
      <div class="scroll"><form class="form" id="of">
        <label class="field"><span>الاسم *</span><input name="name" value="${esc(orig.name)}" required placeholder="${o.ph}"></label>
        ${k !== "materials" && orig.hex ? `<div class="field"><span>اختار اللون: <b id="palName"></b></span>
          <div class="pal" id="pal">${PALETTE.map(([n, h]) => `<button type="button" data-hex="${h}" data-name="${n}" title="${n}" aria-label="${n}" style="background:${h}"></button>`).join("")}</div>
          <div class="palx"><i id="palNow"></i>
            <label><small>كود اللون</small><input id="hexIn" dir="ltr" maxlength="7" value="${esc(orig.hex.toUpperCase())}" placeholder="#FFFFFF" autocomplete="off" spellcheck="false"></label>
            <label><small>درجة تانية</small><input id="hexPick" type="color" value="${esc(orig.hex)}"></label></div></div>` : ""}
        ${k === "materials" ? `<label class="field"><span>الزيادة العامة على السعر (ج.م). لو عايز زيادة مختلفة لمنتج معين، اكتبها من "تعديل" المنتج</span><input name="add" type="number" min="0" value="${+orig.add || 0}"></label>` : ""}
        <div class="field"><span>يظهر في تفصيل</span><div class="ocats">
          ${cats.map((c) => `<label><input type="checkbox" name="cat" value="${c.id}" ${(orig.not || []).includes(c.id) ? "" : "checked"}> ${esc(c.name)}</label>`).join("") || "<small>مفيش أقسام بتتفصّل.</small>"}</div></div>
        <label class="chk"><span class="switch"><input type="checkbox" name="on" ${orig.on !== false ? "checked" : ""}><span></span></span> متاح في المتجر</label>
        <button class="btn block">حفظ</button>
        ${id !== "new" ? `<button type="button" class="btn block danger" style="margin-top:8px" data-del-opt="${k}" data-id="${orig.id}">حذف</button>` : ""}
      </form></div>`);
    if ($("#pal")) {
      const name = $("#of [name=name]"), code = $("#hexIn"), pick = $("#hexPick");
      const show = (h) => { $("#palNow").style.background = h; pick.value = h; code.classList.remove("bad"); $$("#pal button").forEach((b) => b.classList.toggle("on", b.dataset.hex === h)); $("#palName").textContent = PALETTE.find(([, x]) => x === h)?.[0] || ""; };
      show(hexOf(orig.hex) || "#7a4a2a");
      $("#pal").onclick = (e) => {
        const b = e.target.closest("button"); if (!b) return;
        code.value = b.dataset.hex.toUpperCase(); show(b.dataset.hex);
        if (!name.value.trim() || PALETTE.some(([n]) => n === name.value.trim()) && id === "new") name.value = b.dataset.name;
      };
      code.oninput = () => { const h = hexOf(code.value); h ? show(h) : code.classList.add("bad"); };
      pick.oninput = () => { code.value = pick.value.toUpperCase(); show(pick.value); };
    }
    $("#of").onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target), pick = f.getAll("cat");
      if (cats.length && !pick.length) return toast("اختار قسم واحد على الأقل، أو اقفل زرار متاح");
      const ids = cats.map((c) => c.id);
      const row = { ...orig, name: f.get("name").trim(), on: !!f.get("on"), not: [...(orig.not || []).filter((x) => !ids.includes(x)), ...ids.filter((x) => !pick.includes(x))] };
      if ($("#hexIn")) { row.hex = hexOf($("#hexIn").value); if (!row.hex) return toast("كود اللون مش مظبوط. لازم 6 خانات زي FFFFFF"); }
      if (f.has("add")) row.add = +f.get("add") || 0;
      const rows = DB.all(k);
      busy(e.target);
      if (await run(DB.setAll(k, id === "new" ? [...rows, row] : rows.map((x) => (x.id === id ? row : x))), "اتحفظ ✓")) { closeSheet(true); render(); }
    };
  }

  /* ---------- الإعدادات ---------- */
  function settings() {
    const s = DB.all("settings"), soc = s.social || [];
    const types = Object.entries(SOCIALS).map(([k, [n]]) => [k, n]);
    shell(`<form class="panel" id="sf"><div class="panel-h"><h2>بيانات المتجر</h2><button class="btn sm">حفظ</button></div>
      <div class="form">
        <div class="row2">
          <label class="field"><span>رقم الواتساب (الطلبات بتوصل عليه) *</span><input name="whatsapp" value="${esc(s.whatsapp)}" dir="ltr" required placeholder="201xxxxxxxxx"></label>
          <label class="field"><span>رقم التليفون (بيظهر في الفوتر)</span><input name="phone" value="${esc(s.phone)}" dir="ltr"></label>
        </div>
        <p class="hint" style="padding:0;margin:-4px 0 12px">الواتساب بالكود الدولي من غير + ولا أصفار: 2 + رقم الموبايل من غير أول صفر. مثلاً 01201615167 ← 201201615167</p>
        <label class="field"><span>كلمة زرار الواتساب العائم في المتجر (سيبها فاضية عشان الزرار يختفي)</span><input name="waBtn" value="${esc(s.waBtn ?? "تواصل معنا")}" maxlength="25"></label>
        <label class="field"><span>العنوان / المنطقة</span><input name="area" value="${esc(s.area)}"></label>
        <label class="field"><span>سعر حفر الحروف (ج.م) — سيبه فاضي عشان يختفي</span><input name="engravePrice" type="number" min="0" value="${esc(s.engravePrice)}"></label>
        <div class="row2">
          <label class="field"><span>أقصى عدد حروف للحفر</span><input name="engraveMax" type="number" min="1" max="30" step="1" value="${esc(s.engraveMax || 15)}" required></label>
          <label class="field"><span>لغة الحفر</span><select name="engraveLang">${[["both", "عربي وإنجليزي"], ["ar", "عربي بس"], ["en", "إنجليزي بس"]].map(([v, n]) => `<option value="${v}" ${(s.engraveLang || "both") === v ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        </div>
        <p class="hint" style="padding:0;margin:-4px 0 12px">أسعار التوصيل بقت لكل محافظة لوحدها من تاب "الشحن".</p>
        <div class="row2">
          <label class="field"><span>مدة التنفيذ</span><input name="makingDays" value="${esc(s.makingDays)}" placeholder="7–10 أيام"></label>
          <label class="field"><span>أقصى عدد المبدئي للمنتج الجديد</span><input name="maxQty" type="number" min="1" step="1" value="${esc(s.maxQty)}" required></label>
        </div>
        <label class="field"><span>فكّرني أمسح الطلبات اللي خلصت أو اتلغت بعد</span><select name="keepDays">${KEEP.map(([d, n]) => `<option value="${d}" ${+s.keepDays === d ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <div class="cblock"><h3>صفحات السوشيال ميديا (بتظهر في الفوتر)</h3><div id="socRows">
          ${[...soc, {}].map((x, i) => socRow(x, i, types)).join("")}</div>
          <button type="button" class="btn sm ghost" id="addSoc">+ صفحة كمان</button></div>
        <button class="btn block">حفظ</button>
      </div></form>

      <form class="panel" id="cldf"><div class="panel-h"><h2>Cloudinary (رفع الصور)</h2><span class="pill ${CLD.ready() ? "" : "off"}">${CLD.ready() ? "متوصّل" : "مش متوصّل"}</span></div>
        <div class="form">
          <p class="hint" style="padding:0 0 12px">البيانات دي بتتحفظ في مكان محمي مش بيشوفه غير الأدمن، ومش بتظهر في كود الموقع. بيها لوحة التحكم بترفع الصور، وبتمسحها من Cloudinary لما تمسح المنتج أو الصورة.</p>
          <label class="field"><span>Cloud name</span><input name="cloud" value="${esc(CLD.cfg?.cloud)}" dir="ltr" autocomplete="off"></label>
          <div class="row2">
            <label class="field"><span>API Key</span><input name="key" value="${esc(CLD.cfg?.key)}" dir="ltr" autocomplete="off"></label>
            <label class="field"><span>API Secret ${CLD.cfg?.secret ? "(محفوظ — اكتب جديد بس لو عايز تغيّره)" : ""}</span><input name="secret" type="password" dir="ltr" autocomplete="new-password" placeholder="${CLD.cfg?.secret ? "••••••••" : ""}"></label>
          </div>
          <button class="btn block">حفظ وتجربة الاتصال</button>
        </div></form>`);
    $("#addSoc").onclick = () => { $("#socRows").insertAdjacentHTML("beforeend", socRow({}, $$("#socRows .soc").length, types)); };
    $("#socRows").onclick = (e) => { const b = e.target.closest("[data-rm-soc]"); if (b) b.closest(".soc").remove(); };
    $("#sf").onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const wa = String(f.get("whatsapp")).replace(/\D/g, "").replace(/^0/, "20");
      if (wa.length < 11) return toast("رقم الواتساب مش مظبوط");
      const social = $$("#socRows .soc").map((r) => ({ type: $("select", r).value, url: $("input", r).value.trim() })).filter((x) => x.url);
      if (social.some((x) => !/^https?:\/\//.test(x.url))) return toast("روابط السوشيال لازم تبدأ بـ https://");
      const n = { ...s, whatsapp: wa, waBtn: f.get("waBtn").trim(), phone: f.get("phone").trim(), area: f.get("area").trim(),
        engravePrice: f.get("engravePrice") === "" ? "" : +f.get("engravePrice"), engraveMax: +f.get("engraveMax") || 15, engraveLang: f.get("engraveLang"), makingDays: f.get("makingDays").trim(), maxQty: +f.get("maxQty") || 5, keepDays: +f.get("keepDays"), social };
      busy(e.target);
      if (await run(DB.setAll("settings", n), "الإعدادات اتحفظت ✓")) { DB.refreshCounts().catch(console.error); render(); }
    };
    $("#cldf").onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target);
      const cfg = { cloud: f.get("cloud").trim(), key: f.get("key").trim(), secret: f.get("secret").trim() || CLD.cfg?.secret || "" };
      if (!cfg.cloud || !cfg.key || !cfg.secret) return toast("لازم الـ 3 خانات");
      busy(e.target);
      const old = CLD.cfg; CLD.cfg = cfg;
      try { await CLD.call("destroy", { public_id: "mofed-store/__connection_test__" }); } // مسح صورة مش موجودة: بيرد "not found" لو المفاتيح صح
      catch (err) { CLD.cfg = old; console.error(err); toast("البيانات غلط: " + err.message); return render(); }
      if (await run(DB.setPrivate("cloudinary", cfg), "Cloudinary اتوصّل ✓")) render(); else CLD.cfg = old;
    };
  }
  const socRow = (x, i, types) => `<div class="soc"><select class="st">${types.map(([k, n]) => `<option value="${k}" ${x.type === k ? "selected" : ""}>${n}</option>`).join("")}</select>
    <input class="input" value="${esc(x.url)}" dir="ltr" placeholder="https://…"><button type="button" class="x" data-rm-soc title="شيل">✕</button></div>`;

  /* ---------- sheet ---------- */
  function openSheet(html) { pending = []; $("#sheet").innerHTML = html; $("#overlay").classList.add("show"); $("#sheet").classList.add("show"); document.body.classList.add("lock"); }
  const busy = (form) => { const b = $("button:not([type=button])", form); if (b) { b.disabled = true; b.textContent = "جاري الحفظ…"; } };
  const move = async (c, id, dir, sameGroup) => {
    const rows = [...DB.all(c)], i = rows.findIndex((r) => r.id === id);
    let j = i + dir; while (j >= 0 && j < rows.length && sameGroup && !sameGroup(rows[j])) j += dir;
    if (j < 0 || j >= rows.length) return;
    /* بيتحط قبل أو بعد جاره على طول، فترتيب باقي المنتجات والأقسام ما بيتغيرش */
    rows.splice(j, 0, rows.splice(i, 1)[0]);
    /* القايمة بتتحرك فوراً والحفظ في الخلفية، والمنتج بيفضل تحت الصباع لو هيدوس كذا مرة */
    const btn = () => $$(`.ud [data-dir="${dir}"]`).find((b) => (b.dataset.pmove || b.dataset.cmove) === id);
    const top = btn()?.getBoundingClientRect().top, saving = run(DB.setAll(c, rows), "الترتيب اتحفظ ✓");
    render();
    if (btn()) scrollBy({ top: btn().getBoundingClientRect().top - top, behavior: "instant" });
    await saving;
  };

  function render() { if (!DB.isAdmin()) return login(); ({ orders, customers, products, categories, offers, shipping, content, options, settings })[view](); }

  document.addEventListener("error", (e) => { if (e.target.matches?.("img.th")) e.target.style.visibility = "hidden"; }, true);
  document.addEventListener("click", async (e) => {
    const g = (s) => e.target.closest(s);
    if (g("#notifyOn")) { e.preventDefault(); const r = await Notification.requestPermission(); if (r === "granted") { toast("الإشعارات اتفعّلت ✓"); beep(); } else toast("الإشعارات ما اتفعّلتش"); return render(); }
    if (g("#logout")) { e.preventDefault(); await DB.logout(); return render(); }
    if (g("[data-close]") || e.target.id === "overlay") return closeSheet(false);
    if (g(".atabs [data-v]")) { if (pending.length) { cleanup(pending); pending = []; } view = g("[data-v]").dataset.v; return render(); }
    if (g("[data-pcat]")) { pCat = g("[data-pcat]").dataset.pcat; return render(); }
    if (g("[data-edit]")) return editProduct(g("[data-edit]").dataset.edit);
    if (g("[data-opt]")) return editOpt(g("[data-opt]").dataset.opt, g("[data-opt]").dataset.id);
    if (g("[data-cat]")) return editCat(g("[data-cat]").dataset.cat);
    if (g("[data-offer]")) return editOffer(g("[data-offer]").dataset.offer);
    if (g("[data-pmove]")) { const b = g("[data-pmove]"), p = b.dataset.pmove; return move("products", p, +b.dataset.dir, inOrder); }
    if (g("[data-cmove]")) { const b = g("[data-cmove]"); return move("categories", b.dataset.cmove, +b.dataset.dir); }
    if (g("[data-del]")) {
      const p = DB.all("products").find((x) => x.id === g("[data-del]").dataset.del);
      if (confirm(`حذف "${p.name}" نهائياً؟ صوره هتتمسح كمان.`) && await run(DB.remove("products", p.id), "اتحذف")) { closeSheet(false); render(); cleanup(pImgs(p)); }
      return;
    }
    if (g("[data-del-cat]")) {
      const id = g("[data-del-cat]").dataset.delCat, c = DB.all("categories").find((x) => x.id === id);
      const ps = DB.all("products").filter((p) => p.cat === id);
      if (ps.length && !confirm(`القسم "${c.name}" فيه ${ps.length} منتج. لو مسحته المنتجات دي وصورها هتتمسح كمان. متأكد؟`)) return;
      if (!ps.length && !confirm(`حذف القسم "${c.name}"؟`)) return;
      const prods = DB.all("products").filter((p) => p.cat !== id), cats = DB.all("categories").filter((x) => x.id !== id);
      if (await run(DB.setAll("products", prods).then(() => DB.setAll("categories", cats)), "القسم اتحذف")) { closeSheet(false); render(); cleanup([c.img, ...ps.flatMap(pImgs)]); }
      return;
    }
    if (g("[data-del-offer]")) { if (confirm("حذف العرض؟") && await run(DB.remove("offers", g("[data-del-offer]").dataset.delOffer), "اتحذف")) { closeSheet(false); render(); } return; }
    if (g("[data-big]")) return bigPic($("img", g("[data-big]")).src, g("[data-big]").dataset.big);
    if (g("[data-pic]")) { const b = g("[data-pic]"); b.disabled = true; b.textContent = "بتتحمّل…"; await run(DB.getPics(b.dataset.pic)); return render(); }
    if (g("[data-del-order]")) { const id = g("[data-del-order]").dataset.delOrder; if (confirm(`حذف الطلب #${id} نهائياً؟`) && await run(DB.deleteOrder(id), "الطلب اتحذف")) render(); return; }
    if (g("[data-del-opt]")) { const b = g("[data-del-opt]"), k = b.dataset.delOpt; if (DB.all(k).length <= 1) return toast("لازم يفضل واحد على الأقل"); if (confirm("حذف؟") && await run(DB.setAll(k, DB.all(k).filter((x) => x.id !== b.dataset.id)), "اتحذف")) { closeSheet(true); render(); } return; }
    if (!fb && g("#reset")) { if (confirm("هيمسح كل التعديلات والطلبات ويرجّع بيانات الديمو. متأكد؟")) { DB.reset(); toast("رجعت بيانات الديمو"); render(); } }
  });
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.dataset.status) { t.disabled = true; t.blur(); if (await run(DB.setOrderStatus(t.dataset.status, t.value), "الحالة اتحدثت ✓")) render(); }
    if (t.dataset.toggleOffer) { const o = DB.all("offers").find((x) => x.id === t.dataset.toggleOffer); o.on = t.checked; if (await run(DB.save("offers", o))) render(); }
    if (t.dataset.toggleOpt) { const k = t.dataset.toggleOpt; if (await run(DB.setAll(k, DB.all(k).map((x) => (x.id === t.dataset.id ? { ...x, on: t.checked } : x))), t.checked ? "رجع للمتجر ✓" : "اختفى من المتجر")) render(); }
    if (t.dataset.toggleProduct) { const p = DB.all("products").find((x) => x.id === t.dataset.toggleProduct); p.on = t.checked; if (await run(DB.save("products", p), t.checked ? "المنتج ظاهر ✓" : "المنتج اتخفى")) render(); }
    if (t.dataset.toggleCat) { const c = DB.all("categories").find((x) => x.id === t.dataset.toggleCat); c.on = t.checked; if (await run(DB.save("categories", c), t.checked ? "القسم ظاهر ✓" : "القسم اتخفى")) render(); }
  });

  app.innerHTML = `<div class="wrap sk-l" role="status" aria-label="جاري التحميل" style="padding:24px 0"><i class="shim" style="width:200px;height:34px"></i><i class="shim" style="width:100%;height:46px;margin:8px 0"></i>${'<i class="shim" style="width:100%;height:76px;border-radius:14px"></i>'.repeat(6)}</div>`;
  try { await DB.init({ admin: true }); }
  catch (e) { console.error(e); app.innerHTML = `<div class="login"><div style="text-align:center"><p>في مشكلة في الاتصال</p><br><button class="btn" id="again">جرّب تاني</button></div></div>`; $("#again").onclick = () => location.reload(); return; }
  DB.isAdmin() ? afterLogin() : login();
})();
