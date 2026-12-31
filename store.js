/* =========================================================
   Mofed Store — المتجر: الهيدر والفوتر والسلة والتتبع (مشتركين)
   + الصفحات: الرئيسية / القسم / المنتج (حسب body[data-page])
   ========================================================= */
(async () => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const PAGE = document.body.dataset.page;
  const Q = new URLSearchParams(location.search);
  const I = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    track: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    arr: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
    trust: [
      '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M10 6l5 3h10l5-3 4 6-3 4 1 8-4 4 1 6-6-2-3 2-3-2-6 2 1-6-4-4 1-8-3-4z"/><path d="M14 13l5 2h2l5-2M15 24h10" stroke-dasharray="2 2.5"/></svg>',
      '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M9 31L29 9"/><ellipse cx="30.5" cy="7.5" rx="1.6" ry="3.2" transform="rotate(45 30.5 7.5)"/><path d="M8 18c6-6 10 6 16 0s8 4 8 4" stroke-dasharray="2.5 2.5"/></svg>',
      '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 11h20v15H4zM24 16h7l5 5v5H24z"/><circle cx="11" cy="28" r="3"/><circle cx="29" cy="28" r="3"/></svg>',
      '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="9" width="28" height="22" rx="4"/><rect x="9" y="12" width="22" height="16" rx="2" stroke-dasharray="2 2"/><text x="20" y="24.5" text-anchor="middle" font-family="Cormorant Garamond,serif" font-size="10" font-weight="700" fill="currentColor" stroke="none">MS</text></svg>'
    ]
  };

  /* أيقونات خطوات الشغل: جلد، مقص، إبرة وخيط، إيد */
  const stepIcon = (d) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  I.steps = [
    stepIcon('<path class="f" d="M12 6l6 4h12l6-4 6 7-4 6 2 10-4 5 2 8-8-2-6 2-6-2-8 2 2-8-4-5 2-10-4-6z"/><path d="M16 15l3 3-1 8 2 7M32 15l-3 3 1 8-2 7" stroke-dasharray="2.5 3"/>'),
    stepIcon('<path class="f" d="M16 17L41 33l-6 1-19-11z"/><path class="f" d="M16 31l25-16-6-1-19 11z"/><circle cx="11" cy="14" r="5"/><circle cx="11" cy="34" r="5"/><path d="M28 24h16" stroke-dasharray="2.5 3"/>'),
    stepIcon('<path d="M38 6L14 34l-3 6 6-4L41 9z" class="f"/><path d="M37 10l-3 3"/><path d="M39 7c7 3 5 10-1 13s-13 5-9 10 10 1 13 6-3 7-8 6"/><path d="M5 17h12M5 23h7" stroke-dasharray="3 3"/>'),
    stepIcon('<path class="f" d="M15 27V12a2.5 2.5 0 0 1 5 0v9-13a2.5 2.5 0 0 1 5 0v13-11a2.5 2.5 0 0 1 5 0v12-7a2.5 2.5 0 0 1 5 0v15c0 8-5 13-12 13-6 0-9-3-12-9l-4-8c-1-3 3-5 5-2z"/><path d="M38 6v5M35.500 8.500h5M42 15v3M40.500 16.500h3"/>')
  ];

  /* ---------- هيكل الصفحة قبل ما البيانات توصل ---------- */
  $("#nav").innerHTML = `<div class="wrap nav-in">
      <button class="icon-btn burger" id="burger" aria-label="القائمة">${I.menu}</button>
      <a href="./" class="brand" aria-label="Mofed Store — الرئيسية"><img src="assets/logo-sm.jpg" alt="" width="52" height="52"><span><b>MOFED STORE</b><small>Hand Made Leather</small></span></a>
      <nav class="menu" id="menu" aria-label="الأقسام">${'<i class="shim"></i>'.repeat(5)}</nav>
      <div class="nav-actions">
        <button class="icon-btn" id="searchBtn" aria-label="بحث" title="بحث">${I.search}</button>
        <button class="icon-btn" id="trackBtn" aria-label="تتبع طلبك" title="تتبع طلبك">${I.track}</button>
        <button class="icon-btn" id="cartBtn" aria-label="السلة" title="السلة">${I.bag}<span class="dot" id="cartCount" hidden>0</span></button>
      </div></div>`;

  try { await DB.init(); } catch (e) {
    console.error(e);
    $("#main").innerHTML = `<div class="empty wrap"><h3>في مشكلة في الاتصال</h3><p>اتأكد من النت وجرّب تاني</p><br><button class="btn" id="again">جرّب تاني</button></div>`;
    $("#again").onclick = () => location.reload();
    return;
  }

  let GOVS, P, CATS, COLORS, STITCH, SOLES, MATS, OFFERS, C, S;
  const load = () => {
    C = DB.all("content"); S = DB.all("settings");
    GOVS = DB.all("govs").filter((g) => g.on !== false);
    P = DB.all("products").filter((p) => p.on !== false);
    CATS = DB.all("categories").filter((c) => c.on !== false);
    P = P.filter((p) => CATS.some((c) => c.id === p.cat));
    COLORS = DB.all("colors"); STITCH = DB.all("stitches"); SOLES = DB.all("soles"); MATS = DB.all("materials"); OFFERS = DB.all("offers");
  };
  load();
  let cart = (() => { try { return JSON.parse(localStorage.getItem("mofed_cart")) || []; } catch { return []; } })();
  let cust = (() => { try { return JSON.parse(localStorage.getItem("mofed_cust")) || {}; } catch { return {}; } })();

  /* لو الأقسام مش واخدة مكانها في الهيدر، زرار القايمة يظهر بدلها */
  function fitMenu() {
    const n = $("#nav"), m = $("#menu");
    n.classList.remove("tight");
    n.classList.toggle("tight", m.scrollWidth > m.clientWidth + 1);
  }
  addEventListener("resize", fitMenu);
  document.fonts?.ready.then(fitMenu);

  const byId = (id) => P.find((p) => p.id === id);
  const catOf = (id) => CATS.find((c) => c.id === id);
  const avail = (k, p) => DB.all(k).filter((x) => optFor(k, x, p));
  /* أقل زيادة لنوع جلد متاح في المنتج: لو كل الأنواع المتاحة بزيادة، السعر المعروض لازم يشملها */
  const minAdd = (p) => { const a = hasDesign(p) ? avail("materials", p).map((m) => matAdd(p, m.id)) : []; return a.length ? Math.min(...a) : 0; };
  /* ألوان المنتج: الخاصة بيه لو متحددة، وإلا ألوان الجلد بتاعة قسمه */
  const colorsOf = (p) => pColors(p) || (hasDesign(p) ? avail("colors", p) : []);
  const colOf = (p, id) => (pColors(p) || (hasDesign(p) ? COLORS : [])).find((c) => c.id === id);
  const mat = (id) => MATS.find((m) => m.id === id);
  const stitch = (id) => STITCH.find((s) => s.id === id);
  /* اختيار في السلة اتقفل أو اتمسح بعد ما الزبون ضافه */
  const goneOpt = (i) => {
    const p = byId(i.pid); if (!p) return "";
    if (pColors(p) && i.leather && !colOf(p, i.leather)) return "اللون";
    if (i.size != null && !(p.sizes || []).some((x) => String(x) === String(i.size))) return "المقاس " + i.size;
    if (!hasDesign(p)) return "";
    for (const [k, list, n] of [["leather", "colors", "لون الجلد"], ["material", "materials", "نوع الجلد"], ["stitch", "stitches", "لون الخيط"]]) {
      if (!i[k] || (k === "leather" && pColors(p))) continue;
      const x = DB.all(list).find((o) => o.id === i[k]);
      if (!x || !optFor(list, x, p)) return x ? `${n} "${x.name}"` : n;
    }
    return "";
  };
  /* حروف الحفر: عربي أو إنجليزي حسب الإعدادات */
  const engMax = () => Math.min(30, Math.max(1, +S.engraveMax || 15));
  const engClean = (v) => String(v || "").replace({ ar: /[^\u0621-\u064A ]/g, en: /[^a-z ]/gi }[S.engraveLang] || /[^a-z\u0621-\u064A ]/gi, "").replace(/ +/g, " ").trimStart().slice(0, engMax());
  const isAr = (v) => /[\u0621-\u064A]/.test(v || "");
  const liveOffers = () => OFFERS.filter((o) => o.on && o.ends > Date.now());
  const onSale = () => P.filter((p) => activeOffer(p, OFFERS));
  const maxPct = () => Math.max(0, ...liveOffers().map((o) => o.percent));
  const catUrl = (id) => `category.html?c=${encodeURIComponent(id)}`;
  const pUrl = (id) => `product.html?id=${encodeURIComponent(id)}`;
  /* قسم "بيتفصّل" (ألوان وخيط وحروف وصفحة فصّل قطعتك) ولا منتجات جاهزة زي الساعات والنضارات */
  const hasDesign = (p) => catOf(p.cat)?.custom !== false;
  const READY = { leather: null, material: null, stitch: null, sole: null, initials: "", ref: null, pic: null };
  const readyOpts = (p, x) => hasDesign(p) ? {} : { ...READY, leather: pColors(p) ? x.leather : null };

  /* ---------- الهيدر والقائمة والفوتر ---------- */
  function layout() {
    const live = liveOffers();
    const top = [...live].sort((a, b) => a.ends - b.ends)[0];
    const strip = $("#strip");
    if (top) { strip.hidden = false; strip.innerHTML = `${esc(top.title)} — خصم ${top.percent}% • باقي <b data-strip="${top.ends}"></b>`; }
    else { strip.hidden = !C.strip; strip.textContent = C.strip || ""; }
    const curCat = PAGE === "category" ? Q.get("c") : PAGE === "product" ? byId(Q.get("id"))?.cat : null;
    const links = [...(onSale().length ? [{ id: "offers", name: "العروض", hot: true }] : []), ...CATS];
    $("#menu").innerHTML = links.map((c) => `<a href="${catUrl(c.id)}" class="${c.hot ? "hot" : ""} ${curCat === c.id ? "on" : ""}">${esc(c.name)}</a>`).join("");
    $("#menu").insertAdjacentHTML("beforeend", `<a href="custom.html" class="make ${PAGE === "custom" ? "on" : ""}">فصّل قطعتك</a>`);
    fitMenu();
    $("#drawer nav").innerHTML = `<a href="./">الرئيسية</a><a href="custom.html">فصّل قطعتك</a>` + links.map((c) => `<a href="${catUrl(c.id)}">${esc(c.name)} <small>${c.id === "offers" ? onSale().length : P.filter((p) => p.cat === c.id).length}</small></a>`).join("") + `<a href="#" data-track>تتبع طلبك</a>`;
    const socials = (S.social || []).filter((s) => s.url);
    const wa = S.whatsapp ? `https://wa.me/${S.whatsapp}` : "";
    $("#foot").innerHTML = `<div class="wrap"><div class="foot-grid">
        <div><a href="./" class="brand"><img src="assets/logo-sm.jpg" alt="Mofed Store" width="74" height="74" loading="lazy"><span><b>MOFED STORE</b><small>Hand Made Leather</small></span></a>
          <p>${nl2br(C.footer)}</p></div>
        <div><h4>الأقسام</h4><ul>${CATS.map((c) => `<li><a href="${catUrl(c.id)}">${esc(c.name)}</a></li>`).join("")}</ul></div>
        <div><h4>تواصل معانا</h4><ul>
          ${wa ? `<li><a href="${wa}" target="_blank" rel="noopener">واتساب: <span class="ltr">+${esc(S.whatsapp)}</span></a></li>` : ""}
          ${S.phone ? `<li><a href="tel:${esc(S.phone)}">تليفون: <span class="ltr">${esc(S.phone)}</span></a></li>` : ""}
          ${S.area ? `<li>${esc(S.area)}</li>` : ""}
          <li><a href="#" data-track>تتبع طلبك</a></li></ul></div>
        <div><h4>تابعنا</h4><nav class="social" aria-label="صفحاتنا">${socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc((SOCIALS[s.type] || SOCIALS.link)[0])}" title="${esc((SOCIALS[s.type] || SOCIALS.link)[0])}">${socialIcon(s.type)}</a>`).join("")}</nav></div>
      </div>
      <div class="foot-bottom"><span>© ${new Date().getFullYear()} مفيد ستور Mofed Store. كل الحقوق محفوظة.</span><span>صُنع يدوياً في إسكندرية</span></div></div>`;
    waFloat();
  }

  /* ---------- زرار الواتساب العائم ---------- */
  function waFloat() {
    $("#waFab")?.remove();
    const label = S.waBtn ?? "تواصل معنا", show = !!(S.whatsapp && label);
    document.body.classList.toggle("has-wa", show);
    if (!show) return;
    const p = PAGE === "product" && byId(Q.get("id"));
    const text = p ? `أهلاً Mofed Store 👋\nعندي استفسار عن: ${p.name}\n${new URL(pUrl(p.id), location.href).href}` : "أهلاً Mofed Store 👋\nعندي استفسار";
    document.body.insertAdjacentHTML("beforeend", `<a class="wa-fab" id="waFab" aria-label="${esc(label)}" href="https://wa.me/${esc(S.whatsapp)}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.3-.4.700-1.300.1-.200 0-.300 0-.400l-.800-1.900c-.2-.500-.4-.400-.6-.400h-.5c-.2 0-.500.1-.700.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.900 4.500 4 1.700.700 2.300.700 3.100.600.500-.1 1.500-.600 1.700-1.200.2-.600.2-1.100.1-1.200 0-.1-.2-.2-.5-.300Z"/></svg><span>${esc(label)}</span></a>`);
  }

  /* ---------- كارت المنتج ---------- */
  const noImg = (name) => `<div class="noimg"><span>${esc(name)}</span></div>`;
  /* السعر في الكروت والبحث. لو أسعار المقاسات مختلفة: "يبدأ من" أقل سعر */
  const priceHTML = (p, o) => { const [lo, hi] = priceRange(p), add = minAdd(p); return `${lo !== hi ? `<small class="from">يبدأ من</small> ` : ""}${fmt(salePrice(lo, o) + add)}${o ? `<span class="was">${fmt(lo + add)}</span>` : ""}`; };
  function card(p) {
    const o = activeOffer(p, OFFERS), im = pImgs(p);
    return `<a class="card reveal" href="${pUrl(p.id)}">
      <div class="ph"><div class="tags">${o ? `<span class="tag sale">-${o.percent}%</span>` : ""}${p.isNew ? `<span class="tag new">وصل حديثاً</span>` : ""}${p.best ? `<span class="tag">الأكثر طلباً</span>` : ""}</div>
        ${im[0] ? `<img src="${esc(imgUrl(im[0], 600))}" alt="${esc(p.name)}" loading="lazy">${im[1] ? `<img src="${esc(imgUrl(im[1], 600))}" alt="" loading="lazy">` : ""}` : noImg(p.name)}</div>
      <div class="card-b"><span class="cat-name">${esc(catOf(p.cat)?.name)}</span><h3>${esc(p.name)}</h3>
        <span class="price">${priceHTML(p, o)}</span>
        ${colorsOf(p).length ? `<div class="swatches-mini" aria-hidden="true">${colorsOf(p).slice(0, 6).map((c) => `<i style="background:${c.hex}"></i>`).join("")}</div>` : ""}</div></a>`;
  }

  /* ---------- العدّاد التنازلي ---------- */
  function cdHTML(ms) {
    const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), x = s % 60, p = (n) => String(n).padStart(2, "0");
    return (d ? `<span>${d}<small>يوم</small></span>` : "") + `<span>${p(h)}<small>ساعة</small></span><span>${p(m)}<small>دقيقة</small></span><span>${p(x)}<small>ثانية</small></span>`;
  }
  let shownOffers = liveOffers().map((o) => o.id).join();
  function tick() {
    const now = Date.now();
    $$(".cd[data-ends]").forEach((el) => (el.innerHTML = cdHTML(+el.dataset.ends - now)));
    const st = $("[data-strip]");
    if (st) { const s = Math.max(0, Math.floor((+st.dataset.strip - now) / 1000)); st.textContent = `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; }
    const ids = liveOffers().map((o) => o.id).join();
    if (ids !== shownOffers) { shownOffers = ids; layout(); renderPage(); } // عرض خلص ← الأسعار ترجع لوحدها
  }

  /* =========================================================
     الصفحة الرئيسية
     ========================================================= */
  function home() {
    const h = C.hero || {}, st = C.story || {}, cu = C.custom || {};
    const sale = onSale(), best = P.filter((p) => p.best), fresh = P.filter((p) => p.isNew), live = liveOffers();
    const firstEnd = [...live].sort((a, b) => a.ends - b.ends)[0];
    const firstCat = CATS[0]?.id;
    const fq = C.faq || {}, faqs = (fq.items || []).filter((x) => x.q && x.a);
    /* آخر كارت يكمّل السطر لو العدد مش مظبوط على 3 (كمبيوتر) أو 2 (موبايل) */
    const total = CATS.length + (sale.length ? 1 : 0);
    const fill = (i) => i !== total - 1 ? "" : [total % 3 === 1 ? "span-d3" : total % 3 === 2 ? "span-d2" : "", total % 2 ? "span-m2" : ""].join(" ");
    const zoom = (v, max) => Math.min(max, Math.max(60, +v || 100)) / 100;
    $("#main").innerHTML = `
      <section class="hero" style="--he:${zoom(h.eyebrowSize, 250)};--ht:${zoom(h.titleSize, 140)}">
        <div class="hero-bg">${h.img ? `<img src="${esc(imgUrl(h.img, 1800))}" alt="" fetchpriority="high">` : ""}</div>
        <div class="wrap hero-in"><div class="hero-copy">
          ${h.eyebrow ? `<span class="eyebrow">${esc(h.eyebrow)}</span>` : ""}
          <h1>${nl2br(h.title)}</h1>
          ${h.text ? `<p>${esc(h.text)}</p>` : ""}
          <div class="hero-cta">
            ${h.btn1 ? `<a href="#cats" class="btn gold">${esc(h.btn1)}</a>` : ""}
            ${h.btn2 ? `<a href="custom.html" class="btn light">${esc(h.btn2)}</a>` : ""}
          </div></div></div>
      </section>

      ${(C.trust || []).length ? `<section class="trust"><ul class="wrap">${C.trust.map((t, i) => `<li>${I.trust[i % 4]}<div><b>${esc(t.title)}</b><small>${esc(t.text)}</small></div></li>`).join("")}</ul></section>` : ""}

      <section class="sec" id="cats"><div class="wrap">
        <div class="sec-head"><div><span class="eyebrow">Collections</span><h2>تسوّق حسب القسم</h2></div></div>
        <div class="cats">
          ${sale.length ? `<a class="cat deal reveal ${fill(0)}" href="${catUrl("offers")}"><div class="pct">${maxPct()}<small>% OFF</small></div>
            <div class="cat-b"><div><h3>العروض</h3><small>${sale.length} قطعة بخصم لفترة محدودة</small></div><span class="arr">${I.arr}</span></div></a>` : ""}
          ${CATS.map((c, i) => `<a class="cat reveal ${fill(i + (sale.length ? 1 : 0))}" href="${catUrl(c.id)}">${c.img ? `<img src="${esc(imgUrl(c.img, 900))}" alt="" loading="lazy">` : ""}
            <div class="cat-b"><div><h3>${esc(c.name)}</h3><small>${P.filter((p) => p.cat === c.id).length} قطعة</small></div><span class="arr">${I.arr}</span></div></a>`).join("")}
        </div></div></section>

      ${sale.length ? `<section class="sec deals"><div class="wrap">
        <div class="sec-head"><div><span class="eyebrow">Limited Offers</span><h2>عروض لفترة محدودة</h2>${firstEnd ? `<p>أقرب عرض بيخلص بعد</p>` : ""}</div>
          ${firstEnd ? `<div class="cd" data-ends="${firstEnd.ends}">${cdHTML(firstEnd.ends - Date.now())}</div>` : ""}</div>
        <div class="grid">${sale.slice(0, 4).map(card).join("")}</div>
        ${sale.length > 4 ? `<p style="text-align:center;margin-top:30px"><a class="btn light" href="${catUrl("offers")}">كل العروض (${sale.length})</a></p>` : ""}
      </div></section>` : ""}

      ${best.length ? `<section class="sec"><div class="wrap">
        <div class="sec-head"><div><span class="eyebrow">Best Sellers</span><h2>الأكثر طلباً</h2></div>${firstCat ? `<a class="link" href="${catUrl(firstCat)}">شوف كل المنتجات ${I.arr}</a>` : ""}</div>
        <div class="grid">${best.slice(0, 8).map(card).join("")}</div></div></section>` : ""}

      ${fresh.length ? `<section class="sec" id="new"><div class="wrap">
        <div class="sec-head"><div><span class="eyebrow">New Arrivals</span><h2>وصل حديثاً</h2></div></div>
        <div class="grid">${fresh.slice(0, 8).map(card).join("")}</div></div></section>` : ""}

      ${st.title ? `<section class="sec" style="background:var(--card);border-block:1px solid var(--line)"><div class="wrap story">
        <div class="collage reveal">${[st.img, st.img2, st.img3].filter(Boolean).map((u, i) => `<img src="${esc(imgUrl(u, i ? 600 : 1000))}" alt="" loading="lazy">`).join("")}</div>
        <div class="story-copy reveal">${st.eyebrow ? `<span class="eyebrow">${esc(st.eyebrow)}</span>` : ""}<h2 class="title">${nl2br(st.title)}</h2>
          ${st.text ? `<p>${esc(st.text)}</p>` : ""}
          ${(C.steps || []).length ? `<ol class="steps">${C.steps.map((s, i) => `<li>${I.steps[i % 4]}<b>${i + 1}. ${esc(s.title)}</b>${s.text ? `<small>${esc(s.text)}</small>` : ""}</li>`).join("")}</ol>` : ""}
        </div></div></section>` : ""}

      ${cu.title ? `<section class="sec"><div class="wrap"><div class="custom reveal">${cu.img ? `<img src="${esc(imgUrl(cu.img, 1400))}" alt="" loading="lazy">` : ""}
        <div class="custom-in"><span class="mono">M · S</span><h2>${esc(cu.title)}</h2>${cu.text ? `<p>${nl2br(cu.text)}</p>` : ""}${cu.btn ? `<a class="btn gold" href="custom.html">${esc(cu.btn)}</a>` : ""}</div></div></div></section>` : ""}

      ${fq.title && faqs.length ? `<section class="sec faq" id="faq"><div class="wrap faq-in">
        <div class="faq-h reveal"><span class="eyebrow">FAQ</span><h2 class="title">${esc(fq.title)}</h2>${fq.text ? `<p>${esc(fq.text)}</p>` : ""}</div>
        <div class="faq-l reveal">${faqs.map((x, i) => `<details name="faq" ${i ? "" : "open"}><summary><span>${esc(x.q)}</span><i aria-hidden="true"></i></summary><p>${nl2br(x.a)}</p></details>`).join("")}</div></div></section>` : ""}

      ${C.seo?.title || C.seo?.text ? `<section class="about"><div class="wrap">${C.seo.title ? `<h2>${esc(C.seo.title)}</h2>` : ""}${C.seo.text ? `<p>${nl2br(C.seo.text)}</p>` : ""}</div></section>` : ""}`;
  }

  /* =========================================================
     صفحة "فصّل قطعتك": بانر + اختيار الموديل
     ========================================================= */
  let pick = "all";
  function custom() {
    const m = C.make || {}, all = P.filter(hasDesign), cats = CATS.filter((c) => all.some((p) => p.cat === c.id));
    const items = pick === "all" ? all : all.filter((p) => p.cat === pick);
    $("#main").innerHTML = `
      <section class="hero make-hero">
        <div class="hero-bg">${m.img ? `<img src="${esc(imgUrl(m.img, 1800))}" alt="" fetchpriority="high">` : ""}</div>
        <div class="wrap hero-in"><div class="hero-copy">
          <h1>${nl2br(m.title || "فصّل قطعتك")}</h1>
          ${m.text ? `<p>${nl2br(m.text)}</p>` : ""}
          <div class="hero-cta">
            ${m.btn1 ? `<a href="#pick" class="btn white">${esc(m.btn1)}</a>` : ""}
            ${m.btn2 ? `<a href="./#cats" class="btn light">${esc(m.btn2)}</a>` : ""}
          </div></div></div>
      </section>
      <section class="sec" id="pick"><div class="wrap">
        <div class="sec-head"><div><h2>اختار الموديل</h2><p>افتح القطعة واختار لون الجلد والخامة والخيط والحروف</p></div></div>
        <div class="chips" style="margin-bottom:26px">${[{ id: "all", name: "الكل" }, ...cats].map((c) => `<button class="chip ${c.id === pick ? "on" : ""}" data-pick="${esc(c.id)}">${esc(c.name)}</button>`).join("")}</div>
        ${items.length ? `<div class="grid">${items.map(card).join("")}</div>` : `<div class="empty"><h3>لسه مفيش منتجات هنا</h3></div>`}
      </div></section>`;
    $$("[data-pick]").forEach((b) => (b.onclick = () => { pick = b.dataset.pick; const y = scrollY; custom(); reveal(); scrollTo({ top: y, behavior: "instant" }); }));
    setMeta("تفصيل شنط ومحافظ جلد طبيعي حسب الطلب", "تفصيل شنط جلد طبيعي ومحافظ على ذوقك: اختار الموديل ولون الجلد والخيط، ونحفرلك اسمك. تصميم وتصنيع يدوي في إسكندرية من مفيد ستور.", m.img);
  }

  /* =========================================================
     صفحة القسم
     ========================================================= */
  let sort = "default";
  function category() {
    const id = Q.get("c");
    const isOffers = id === "offers";
    const c = isOffers ? { id, name: "العروض", desc: "قطع بخصم لفترة محدودة — الخصم بيخلص لوحده لما العدّاد يوصل صفر.", img: (onSale()[0] && pImgs(onSale()[0])[0]) || C.hero?.img } : catOf(id);
    if (!c) { $("#main").innerHTML = `<div class="empty wrap"><h3>القسم ده مش موجود</h3><p><a class="link" href="./">ارجع للرئيسية</a></p></div>`; return setMeta("القسم مش موجود"); }
    let items = isOffers ? onSale() : P.filter((p) => p.cat === id);
    const priceOf = (p) => salePrice(priceRange(p)[0], activeOffer(p, OFFERS)) + minAdd(p);
    if (sort === "low") items = [...items].sort((a, b) => priceOf(a) - priceOf(b));
    if (sort === "high") items = [...items].sort((a, b) => priceOf(b) - priceOf(a));
    const chips = [...(onSale().length ? [{ id: "offers", name: "العروض" }] : []), ...CATS];
    $("#main").innerHTML = `
      <section class="banner">${c.img ? `<img src="${esc(imgUrl(c.img, 1600))}" alt="">` : ""}
        <div class="wrap"><nav class="crumbs" aria-label="مسار الصفحة"><a href="./">الرئيسية</a><span>/</span><span>${esc(c.name)}</span></nav>
          <h1>${esc(c.name)}</h1>${c.desc ? `<p>${esc(c.desc)}</p>` : ""}</div></section>
      <div class="wrap">
        <div class="toolbar"><div class="chips">${chips.map((x) => `<a class="chip ${x.id === id ? "on" : ""}" href="${catUrl(x.id)}">${esc(x.name)}</a>`).join("")}</div>
          <div style="display:flex;gap:12px;align-items:center"><span class="count">${items.length} قطعة</span>
            <select class="sel" id="sort" aria-label="الترتيب"><option value="default">الترتيب المقترح</option><option value="low" ${sort === "low" ? "selected" : ""}>السعر: من الأقل</option><option value="high" ${sort === "high" ? "selected" : ""}>السعر: من الأعلى</option></select></div></div>
        ${items.length ? `<div class="grid" style="margin-bottom:80px">${items.map(card).join("")}</div>` : `<div class="empty"><h3>لسه مفيش منتجات هنا</h3><p>قريب جداً إن شاء الله</p></div>`}
      </div>
      ${SHOP.catAbout(c) ? `<section class="about"><div class="wrap"><h2>${esc(isOffers ? "عروض على الجلد الطبيعي" : c.name + " من مفيد ستور")}</h2><p>${nl2br(SHOP.catAbout(c))}</p></div></section>` : ""}`;
    $("#sort").onchange = (e) => { sort = e.target.value; category(); reveal(); };
    const made = c.custom !== false;
    /* عنوان ووصف جوجل حسب نوع القسم، بالكلمات اللي الناس بتبحث بيها */
    const seo = made && {
      bag: ["جلد طبيعي | شنط يد وكروس وكتف", "شراء شنط جلد طبيعي أونلاين: شنط يد وكروس وكتف، تصميم وتصنيع يدوي في إسكندرية، أو فصّل شنطتك على ذوقك."],
      wallet: ["جلد طبيعي رجالي هاند ميد", "شراء محفظة جلد طبيعي رجالي أو حافظة كروت، صناعة يدوية وحفر بالاسم في إسكندرية، وتنفع هدية."],
      case: ["موبايل جلد طبيعي هاند ميد", "جراب موبايل جلد طبيعي بيتفصّل على موديل موبايلك، صناعة يدوية في إسكندرية."],
      keychain: ["جلد بالاسم", "ميداليات جلد طبيعي بحفر الاسم أو الحروف، هدية شغل يدوي من إسكندرية."]
    }[c.shape] || (c.id === "accessories" && ["جلد طبيعي وميداليات مفاتيح", "إكسسوارات جلد طبيعي وميدالية مفاتيح جلد هاند ميد بحفر الاسم، هدايا جلد طبيعي صناعة يدوية من إسكندرية."]);
    if (isOffers) setMeta("عروض على الشنط والمحافظ الجلد الطبيعي", "عروض على الجلد الطبيعي من مفيد ستور (Mofed Store): خصم لفترة محدودة على منتجات جلد هاند ميد، وشحن لكل مصر.", c.img);
    else if (seo) setMeta(`${c.name} ${seo[0]}`, `${seo[1]} شحن لكل مصر من مفيد ستور (Mofed Store).`, c.img);
    else setMeta(made ? `${c.name} جلد طبيعي يدوي` : c.name, c.desc || (made ? `${c.name} من جلد طبيعي متخيّطة يدوي في إسكندرية — مفيد ستور (Mofed Store)` : `${c.name} — Mofed Store`), c.img);
  }

  /* =========================================================
     صفحة المنتج
     ========================================================= */
  let cz = null;
  function product() {
    const p = byId(Q.get("id"));
    if (!p) { $("#main").innerHTML = `<div class="empty wrap"><h3>المنتج ده مش متاح</h3><p><a class="link" href="./">ارجع للرئيسية</a></p></div>`; return setMeta("المنتج مش متاح"); }
    const keep = cz && cz.p.id === p.id ? cz : null;
    const im = pImgs(p);
    const own = pColors(p), colors = colorsOf(p), mats = avail("materials", p), threads = avail("stitches", p);
    const color0 = (own?.find((x) => x.img && x.img === im[0]) || colors[0])?.id;
    /* المبدئي أرخص نوع متاح */
    const mat0 = [...mats].sort((a, b) => matAdd(p, a.id) - matAdd(p, b.id))[0]?.id, thread0 = (threads.find((s) => s.id === "cream") || threads[0])?.id;
    cz = keep || { p, leather: color0, material: mat0, stitch: thread0, sole: SOLES[0]?.id, size: null, initials: "", note: "", ref: null, qty: 1, view: im.length ? 0 : "design" };
    cz.p = p;
    if (own && !colOf(p, cz.leather)) cz.leather = color0;
    if (!mats.some((m) => m.id === cz.material)) cz.material = mat0;
    if (!threads.some((s) => s.id === cz.stitch)) cz.stitch = thread0;
    if (!hasDesign(p)) Object.assign(cz, readyOpts(p, cz), { view: cz.view === "design" ? 0 : cz.view });
    /* لينك تصميم جاي من طلب: افتح الصفحة بنفس الاختيارات */
    if (!keep && !hasDesign(p)) {
      cz.size = (p.sizes || []).find((s) => String(s) === Q.get("size")) ?? null;
      if (own && colOf(p, Q.get("leather"))) { cz.leather = Q.get("leather"); showColor(); }
    }
    else if (!keep && DESIGN_KEYS.some((k) => Q.has(k))) {
      const has = { leather: own || COLORS, material: mats, stitch: threads, sole: SOLES };
      Object.entries(has).forEach(([k, list]) => { if (list.some((x) => x.id === Q.get(k))) cz[k] = Q.get(k); });
      cz.size = (p.sizes || []).find((s) => String(s) === Q.get("size")) ?? null;
      cz.initials = (Q.get("initials") || "").slice(0, 30);
      cz.view = "design"; // دايمًا على التصميم، حتى لو مفيش حفر
    }
    const c = catOf(p.cat), shape = catShape(p), design = hasDesign(p);
    const o = activeOffer(p, OFFERS);
    const related = P.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    $("#main").innerHTML = `<div class="wrap">
      <div class="pp live-pp">
        <div class="gallery">
          <div class="stage" id="stage"></div>
          ${im.length + (design ? 1 : 0) > 1 ? `<div class="views" role="tablist">
            ${im.map((u, i) => `<button data-view="${i}" aria-label="صورة ${i + 1}"><img src="${esc(imgUrl(u, 200))}" alt=""></button>`).join("")}
            ${design ? `<button class="design" data-view="design" aria-label="شوف تصميمك بالألوان اللي اخترتها">${I.pen}تصميمك</button>` : ""}</div>` : ""}
          <div class="summary-line" id="sumLine"></div>
        </div>
        <div class="info">
          <nav class="crumbs" aria-label="مسار الصفحة"><a href="./">الرئيسية</a><span>/</span>${c ? `<a href="${catUrl(c.id)}">${esc(c.name)}</a><span>/</span>` : ""}<span>${esc(p.name)}</span></nav>
          <h1>${esc(p.name)}</h1>
          <div class="p-price" id="pPrice"></div>
          ${o ? `<div class="p-cd"><span>${esc(o.title)} — العرض بيخلص بعد</span><div class="cd" data-ends="${o.ends}">${cdHTML(o.ends - Date.now())}</div></div>` : ""}
          ${p.desc ? `<p class="desc">${nl2br(p.desc)}</p>` : ""}

          ${colors.length ? `<div class="grp g-color"><h4>${design ? "لون الجلد" : "اللون"} <small id="lblLeather"></small></h4>
            <div class="sw">${colors.map((x) => `<button data-set="leather" data-v="${x.id}" style="background:${x.hex}" title="${esc(x.name)}" aria-label="${esc(x.name)}"></button>`).join("")}</div></div>` : ""}
          ${design && (mats.length > 1 || (mats[0] && matAdd(p, mats[0].id))) ? `<div class="grp"><h4>نوع الجلد</h4>
            <div class="opts">${mats.map((m) => `<button data-set="material" data-v="${m.id}">${esc(m.name)}${matAdd(p, m.id) ? `<em>+${matAdd(p, m.id)}</em>` : ""}</button>`).join("")}</div></div>` : ""}
          ${design && threads.length ? `<div class="grp g-stitch"><h4>لون الخيط <small id="lblStitch"></small></h4>
            <div class="sw">${threads.map((s) => `<button data-set="stitch" data-v="${s.id}" ${s.hex ? `style="background:${s.hex}"` : `class="match"`} title="${esc(s.name)}" aria-label="${esc(s.name)}"></button>`).join("")}</div></div>` : ""}
          ${design && shape === "shoe" && SOLES.length ? `<div class="grp"><h4>لون النعل <small id="lblSole"></small></h4>
            <div class="sw">${SOLES.map((s) => `<button data-set="sole" data-v="${s.id}" style="background:${s.hex}" title="${esc(s.name)}" aria-label="${esc(s.name)}"></button>`).join("")}</div></div>` : ""}
          ${p.sizes ? `<div class="grp"><h4>المقاس <small>مطلوب</small></h4>
            <div class="opts size">${p.sizes.map((s) => `<button data-set="size" data-v="${esc(s)}">${esc(s)}${priceRange(p)[0] !== priceRange(p)[1] ? `<em>${fmt(salePrice(sizePrice(p, s), o) + minAdd(p))}</em>` : ""}</button>`).join("")}</div></div>` : ""}
          ${design && S.engravePrice !== "" && S.engravePrice != null ? `<div class="grp"><h4>حفر اسمك أو حروفه <small>+${fmt(S.engravePrice)} • اختياري</small></h4>
            <input class="input" id="pIni" maxlength="${engMax()}" placeholder="${S.engraveLang === "ar" ? "محمد" : S.engraveLang === "en" ? "M S" : "محمد أو M S"}" dir="auto" autocomplete="off" value="${esc(cz.initials)}" aria-label="الحروف"><small class="ini-hint">${{ ar: "عربي", en: "إنجليزي" }[S.engraveLang] || "عربي أو إنجليزي"}، لحد ${engMax()} ${engMax() > 10 ? "حرف" : "حروف"}</small></div>` : ""}
          <div class="grp"><h4>${design ? "عندك فكرة أو تصميم؟" : "ملاحظات"} <small>اختياري</small></h4>
            ${design ? `<label class="upload" id="pUpLbl"><input type="file" id="pUp" accept="image/*" hidden><span>📎 ارفع صورة للفكرة اللي في دماغك</span></label>` : ""}
            <textarea class="input" id="pNote" maxlength="1000" style="margin-top:10px" placeholder="${design ? "ملاحظات للصنايعي: موديل الموبايل، طول الحزام…" : "أي حاجة حابب تقولها على الطلب"}" aria-label="ملاحظات">${esc(cz.note)}</textarea></div>

          <div class="buy">
            <div class="qty"><button data-cq="1" aria-label="زوّد">+</button><span id="pQty">1</span><button data-cq="-1" aria-label="قلّل">−</button></div>
            <button class="btn" id="pAdd"></button>
          </div>
          <div class="acc">
            ${design ? infoBox("make", "", S.makingDays ? `بتاخد ${esc(S.makingDays)}.` : "", true) : ""}
            ${infoBox("ship", shipText(), "")}
            ${design ? infoBox("care", "", "") : ""}
          </div>
        </div>
      </div>
      ${related.length ? `<section style="padding:20px 0 80px"><div class="sec-head"><div><span class="eyebrow">You may also like</span><h2>من نفس القسم</h2></div>${c ? `<a class="link" href="${catUrl(c.id)}">كل ${esc(c.name)} ${I.arr}</a>` : ""}</div><div class="grid">${related.map(card).join("")}</div></section>` : ""}
    </div>`;
    $("#pIni")?.addEventListener("input", (e) => { const v = engClean(e.target.value); if (v !== e.target.value) e.target.value = v; cz.initials = v.trim().toUpperCase(); if (design) cz.view = "design"; czUpdate(); });
    $("#pNote").addEventListener("input", (e) => (cz.note = e.target.value));
    const upInput = $("#pUp");
    upInput?.addEventListener("change", async () => {
      const f = upInput.files[0], lbl = $("#pUpLbl span"); if (!f) return;
      upInput.value = ""; cz.ref = f.name; cz.pic = null; cz.busy = true; lbl.textContent = "الصورة بتتجهز…";
      cz.pic = await shrinkPic(f); cz.busy = false;
      $("#pUpLbl img")?.remove();
      if (cz.pic) lbl.insertAdjacentHTML("beforebegin", `<img src="${cz.pic}" alt="">`);
      lbl.textContent = `✓ ${f.name} — ${cz.pic ? "هتوصل مع الطلب. اضغط لو عايز تغيّرها" : "ابعتها على الواتساب مع الطلب"}`;
    });
    czUpdate();
    setMeta(design && !p.name.includes("جلد") ? `${p.name} جلد طبيعي` : p.name, `${p.name}${design ? (p.name.includes("جلد") ? "" : " جلد طبيعي") + " متخيّط يدوي" : ""} — ${priceRange(p)[0] !== priceRange(p)[1] ? "يبدأ من " : ""}${fmt(salePrice(priceRange(p)[0], o) + minAdd(p))}. ${p.desc || ""}`.slice(0, 160), im[0]);
    setJsonLd(p, o);
  }
  const loadImg = (file) => new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(file); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = (e) => { URL.revokeObjectURL(u); no(e); }; im.src = u; });
  /* صورة فكرة الزبون بتتصغّر وتتحفظ جوه الطلب نفسه (الطلب في Firestore أقصاه 1 ميجا) */
  async function shrinkPic(file) {
    try {
      const bmp = await createImageBitmap(file).catch(() => loadImg(file)), c = document.createElement("canvas"), x = c.getContext("2d");
      for (const [max, q] of [[1000, 0.72], [800, 0.6], [600, 0.5]]) {
        const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
        c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
        x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
        const u = c.toDataURL("image/jpeg", q); if (u.length < 180000) return u;
      }
    } catch (e) { console.error(e); }
    return null;
  }
  /* خصم العرض على سعر المنتج (أو المقاس) بس. زيادة نوع الجلد والحفر بتتضاف كاملة */
  const unitOf = (i) => { const p = byId(i.pid); if (!p) return 0; const base = salePrice(sizePrice(p, i.size), activeOffer(p, OFFERS)); if (!hasDesign(p)) return base; return base + matAdd(p, i.material) + (i.initials ? +S.engravePrice || 0 : 0); };
  /* الزبون اختار لون: اعرض صورته لو ليه صورة، وإلا المعاينة */
  function showColor() {
    const u = pColors(cz.p)?.find((c) => c.id === cz.leather)?.img, i = u ? pImgs(cz.p).indexOf(u) : -1;
    if (i >= 0) cz.view = i; else if (hasDesign(cz.p)) cz.view = "design";
  }
  /* صورة المنتج بالحجم الكبير: سحب بين الصور، وتكبير بالماوس، وزرار الرجوع بيقفلها */
  let zoomPushed = false;
  function openZoom(at) {
    const p = cz.p, im = pImgs(p);
    let d = $("#zoom");
    if (!d) {
      document.body.insertAdjacentHTML("beforeend", `<dialog class="zoom" id="zoom" aria-label="صورة المنتج"></dialog>`);
      d = $("#zoom");
      d.addEventListener("close", () => { document.body.classList.remove("lock"); if (zoomPushed) { zoomPushed = false; history.back(); } });
      addEventListener("popstate", () => { zoomPushed = false; if (d.open) d.close(); });
    }
    d.innerHTML = `<div class="z-strip">${im.map((u, i) => `<figure><img src="${esc(imgUrl(u, 1200))}" alt="${esc(p.name)} — صورة ${i + 1}"></figure>`).join("")}</div>
      <button class="z-x" data-zx aria-label="قفل">✕</button>
      ${im.length > 1 ? `<button class="z-nav prev" data-zn="-1" aria-label="الصورة اللي قبلها">›</button><button class="z-nav next" data-zn="1" aria-label="الصورة اللي بعدها">‹</button><span class="z-n" dir="ltr"></span>` : ""}`;
    /* بتفتح فوراً بنفس نسخة الصفحة، وعلى الكمبيوتر بتتبدّل بنسخة أدق عشان التكبير */
    if (matchMedia("(hover: hover)").matches) $$(".z-strip img", d).forEach((el, i) => { const hd = new Image(); hd.onload = () => (el.src = hd.src); hd.src = imgUrl(im[i], 1800); });
    const strip = $(".z-strip", d), now = () => stageAt(strip);
    const mark = () => { const n = now(); if ($(".z-n", d)) $(".z-n", d).textContent = `${n + 1} / ${im.length}`; $$(".z-nav", d).forEach((b) => (b.disabled = +b.dataset.zn < 0 ? n <= 0 : n >= im.length - 1)); };
    const go = (s) => { $$(".big", d).forEach((x) => x.classList.remove("big")); strip.scrollTo({ left: -(now() + s) * strip.clientWidth, behavior: "smooth" }); };
    strip.onscroll = mark;
    d.onkeydown = (e) => { if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); };
    const aim = (e, img) => { const r = img.parentElement.getBoundingClientRect(); img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; };
    strip.onmousemove = (e) => { const b = $(".big", strip); if (b) aim(e, b); };
    d.onclick = (e) => {
      const n = e.target.closest("[data-zn]"); if (n) return go(+n.dataset.zn);
      if (e.target.closest("[data-zx]") || e.target.tagName === "FIGURE") return d.close();
      if (e.target.tagName === "IMG" && matchMedia("(hover: hover)").matches) { aim(e, e.target); e.target.classList.toggle("big"); }
    };
    d.showModal(); document.body.classList.add("lock");
    history.pushState({ zoom: 1 }, ""); zoomPushed = true;
    strip.scrollLeft = -at * strip.clientWidth; mark();
  }
  /* صور المنتج جنب بعض وبتتقلّب بالسحب، وآخرها "تصميمك". بتترسم مرة واحدة، وبعدها بنحرّكها للمطلوب بس */
  function drawStage(p, im, art, showDesign) {
    const box = $("#stage"), design = hasDesign(p);
    if (!im.length && !design) { box.innerHTML = noImg(p.name); return; }
    let strip = $(".st-strip", box);
    if (!strip) {
      box.innerHTML = `<div class="st-strip">${im.map((u, i) => `<div class="st-s"><button class="zoom-btn" data-zoom aria-label="كبّر الصورة"><img src="${esc(imgUrl(u, 1200))}" alt="${esc(p.name)}${i ? ` — صورة ${i + 1}` : ""}" ${i ? `loading="lazy"` : ""}><i>${I.search}</i></button></div>`).join("")}${design ? `<div class="st-s"><div class="art"></div><span class="live">معاينة بألوانك</span></div>` : ""}</div>`;
      strip = $(".st-strip", box);
      let t;
      strip.addEventListener("scroll", () => {
        clearTimeout(t);
        t = setTimeout(() => {
          const n = stageAt(strip), v = n >= im.length ? "design" : n;
          if (cz.view !== v) { cz.view = v; markView(); }
        }, 90);
      });
    }
    const a = $(".art", box); if (a && a._html !== art) a.innerHTML = a._html = art;
    const want = showDesign ? im.length : Math.min(+cz.view || 0, im.length - 1);
    /* الدوسة بتغيّر الصورة فورًا (من غير ما تعدّي على كل الصور)، والسحب بالإيد زي ما هو */
    if (stageAt(strip) !== want) strip.scrollTo({ left: -want * strip.clientWidth, behavior: "instant" });
  }
  /* الصفحة عربي (RTL)، فالسحب بيبدأ من اليمين و scrollLeft بالسالب */
  const stageAt = (strip) => Math.round(Math.abs(strip.scrollLeft) / (strip.clientWidth || 1));
  const markView = () => {
    $$("[data-view]").forEach((b) => b.classList.toggle("on", String(cz.view) === b.dataset.view));
    /* على الموبايل الصور الصغيرة في سطر واحد بيتسحب: خلّي المختارة ظاهرة */
    const box = $(".views"), on = box && $(".on", box);
    if (on && box.scrollWidth > box.clientWidth + 1) { const a = on.getBoundingClientRect(), b = box.getBoundingClientRect(); box.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: "smooth" }); }
  };
  function czUpdate() {
    const p = cz.p, o = activeOffer(p, OFFERS), im = pImgs(p);
    const L = colOf(p, cz.leather), St = stitch(cz.stitch), So = SOLES.find((s) => s.id === cz.sole);
    const showDesign = hasDesign(p) && (cz.view === "design" || !im.length);
    /* معاينة: قطعة جلد حقيقية بتتلوّن باللون اللي اختاره، والخياطة بلون الخيط، والحروف محفورة */
    const art = `<div class="swatch m-${esc(cz.material || "smooth")}" style="--lc:${esc(L?.hex || "#8b5a32")};--sc:${esc(St?.hex || L?.hex || "#e9dcc3")}">
        <div class="sw-in"><span class="ini ${isAr(cz.initials) ? "ar" : ""}" style="--n:${Math.max(1, (cz.initials || "").length)}">${esc(cz.initials || "")}</span></div></div>
      <div class="sw-cap">${[L && `<b>${esc(L.name)}</b>`, esc(mat(cz.material)?.name || ""), St && `خيط ${esc(St.name)}`].filter(Boolean).join(" • ")}</div>`;
    drawStage(p, im, art, showDesign);
    markView();
    $$("[data-set]").forEach((b) => b.classList.toggle("on", String(cz[b.dataset.set]) === b.dataset.v));
    if ($("#lblLeather")) $("#lblLeather").textContent = L?.name || "";
    if ($("#lblStitch")) $("#lblStitch").textContent = St?.name || "";
    if ($("#lblSole")) $("#lblSole").textContent = So?.name || "";
    /* لسه ما اختارش مقاس وأسعار المقاسات مختلفة: نعرض أقل سعر */
    const [lo, hi] = priceRange(p), from = cz.size == null && lo !== hi, size = from ? p.sizes.find((s) => sizePrice(p, s) === lo) : cz.size;
    const full = sizePrice(p, size) + matAdd(p, cz.material) + (cz.initials ? +S.engravePrice || 0 : 0);
    const unit = unitOf({ pid: p.id, material: cz.material, initials: cz.initials, size });
    $("#pPrice").innerHTML = `${from ? `<small class="from">يبدأ من</small> ` : ""}${fmt(unit)}${o ? `<span class="was">${fmt(full)}</span><span class="off">-${o.percent}%</span>` : ""}`;
    $("#sumLine").textContent = optsText(cz);
    const left = Math.max(0, maxQtyOf(p) - inCart(p.id));
    cz.qty = Math.max(1, Math.min(cz.qty, left));
    $("#pQty").textContent = cz.qty;
    $("#pAdd").textContent = from ? "أضف للسلة" : `أضف للسلة • ${fmt(unit * cz.qty)}`;
  }
  function optsText(o) {
    const p = o.p || byId(o.pid);
    if (!hasDesign(p)) return [colOf(p, o.leather)?.name, o.size ? "مقاس " + o.size : ""].filter(Boolean).join(" • ");
    return [colOf(p, o.leather)?.name, MATS.length > 1 ? mat(o.material)?.name : "", stitch(o.stitch) ? "خيط " + stitch(o.stitch).name : "",
      catShape(p) === "shoe" && o.sole ? "نعل " + (SOLES.find((s) => s.id === o.sole)?.name || "") : "", o.size ? "مقاس " + o.size : "", o.initials ? "حفر: " + o.initials : ""].filter(Boolean).join(" • ");
  }
  /* نفس الاختيارات بس كل واحد في سطر باسمه، لرسالة الواتساب */
  function optLines(i) {
    const p = byId(i.pid), d = hasDesign(p);
    return [[d ? "لون الجلد" : "اللون", colOf(p, i.leather)?.name], d && ["نوع الجلد", mat(i.material)?.name], d && ["لون الخيط", stitch(i.stitch)?.name],
      d && catShape(p) === "shoe" && ["النعل", SOLES.find((s) => s.id === i.sole)?.name], ["المقاس", i.size], d && ["الحفر", i.initials]]
      .filter((x) => x && x[1]).map(([k, v]) => `${k}: ${v}`);
  }
  function czAdd() {
    if (cz.p.sizes && !cz.size) { toast("اختار المقاس الأول"); $(".opts.size")?.scrollIntoView({ block: "center", behavior: "smooth" }); return false; }
    if (inCart(cz.p.id) + cz.qty > maxQtyOf(cz.p)) { limitToast(cz.p); return false; }
    if (cz.busy) { toast("ثانية واحدة، الصورة بتتجهز"); return false; }
    const item = { pid: cz.p.id, leather: cz.leather, material: cz.material, stitch: cz.stitch, sole: catShape(cz.p) === "shoe" ? cz.sole : null, size: cz.size, initials: cz.initials, note: (cz.note || "").trim(), ref: cz.ref, qty: cz.qty };
    item.key = JSON.stringify({ ...item, qty: 0, pic: cz.pic ? cz.pic.length + cz.pic.slice(-40) : "" });
    if (cz.pic && cart.reduce((a, i) => a + (i.pic?.length || 0), 0) + cz.pic.length < 800000) item.pic = cz.pic;
    const ex = cart.find((i) => i.key === item.key);
    ex ? (ex.qty += item.qty) : cart.push(item);
    saveCart(); return true;
  }

  /* ---------- SEO لكل صفحة ---------- */
  function setMeta(title, desc, img) {
    document.title = `${title} | مفيد ستور Mofed Store`;
    const m = (sel, attr, val) => { let el = $(sel); if (!el) { el = document.createElement("meta"); const [k, v] = sel.match(/\[(.+?)="(.+?)"\]/).slice(1); el.setAttribute(k, v); document.head.appendChild(el); } el.setAttribute(attr, val); };
    if (desc) { m('meta[name="description"]', "content", desc); m('meta[property="og:description"]', "content", desc); }
    m('meta[property="og:title"]', "content", document.title);
    if (img) m('meta[property="og:image"]', "content", new URL(imgUrl(img, 1200), location.href).href);
    let can = $('link[rel="canonical"]'); if (!can) { can = document.createElement("link"); can.rel = "canonical"; document.head.appendChild(can); }
    const cu = new URL(location.href); cu.hash = ""; DESIGN_KEYS.forEach((k) => cu.searchParams.delete(k));
    can.href = cu.href;
  }
  function setJsonLd(p, o) {
    $("#ld")?.remove();
    const s = document.createElement("script"); s.type = "application/ld+json"; s.id = "ld";
    const [lo, hi] = priceRange(p).map((x) => salePrice(x, o) + minAdd(p));
    s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.desc, image: pImgs(p).map((u) => new URL(u, location.href).href),
      brand: { "@type": "Brand", name: "Mofed Store" }, offers: { ...(lo === hi ? { "@type": "Offer", price: lo } : { "@type": "AggregateOffer", lowPrice: lo, highPrice: hi, offerCount: p.sizes.length }), priceCurrency: "EGP", availability: "https://schema.org/InStock", url: location.href } });
    document.head.appendChild(s);
  }

  /* =========================================================
     السلة
     ========================================================= */
  /* الحد الأقصى بيتحسب على المنتج كله، حتى لو متضاف بأكتر من لون أو مقاس */
  const govOf = (name) => name ? GOVS.find((g) => normAr(g.name) === normAr(name)) : null;
  const shipFmt = (n) => +n > 0 ? fmt(+n) : "مجاني";
  /* كلام صفحة المنتج من "واجهة الموقع"؛ المدة وأسعار التوصيل بيتضافوا لوحدهم */
  function infoBox(k, before, after, open) {
    const x = C.info?.[k] || {}, body = [before, x.text ? nl2br(x.text) : "", after].filter(Boolean).join(" ");
    return x.title && body ? `<details ${open ? "open" : ""}><summary>${esc(x.title)}</summary><p>${body}</p></details>` : "";
  }
  function shipText() {
    if (!GOVS.length) return "التوصيل متوقف مؤقتاً.";
    const pr = GOVS.map((g) => +g.price || 0), lo = Math.min(...pr), hi = Math.max(...pr);
    const where = GOVS.length === DB.all("govs").length ? "بنشحن لكل محافظات مصر" : GOVS.length <= 6 ? "بنشحن لـ " + GOVS.map((g) => g.name).join("، ") : `بنشحن لـ ${GOVS.length} محافظة`;
    return `${where}. سعر التوصيل ${lo === hi ? shipFmt(lo) : `حسب المحافظة: من ${shipFmt(lo)} لـ ${fmt(hi)}`}.`;
  }
  const inCart = (pid) => cart.reduce((a, i) => a + (i.pid === pid ? i.qty : 0), 0);
  const limitToast = (p) => toast(`أقصى كمية من "${p.name}" هي ${maxQtyOf(p)}. لكمية أكبر كلمنا واتساب`);
  const subtotal = () => cart.reduce((a, i) => a + unitOf(i) * i.qty, 0);
  function saveCart() {
    const used = {};
    cart = cart.filter((i) => {
      const p = byId(i.pid); if (!p) return false;
      i.qty = Math.min(Math.floor(+i.qty) || 0, maxQtyOf(p) - (used[i.pid] || 0));
      used[i.pid] = (used[i.pid] || 0) + Math.max(0, i.qty);
      return i.qty > 0;
    });
    try { localStorage.setItem("mofed_cart", JSON.stringify(cart)); } catch {}
    const n = cart.reduce((a, i) => a + i.qty, 0);
    $("#cartCount").hidden = !n; $("#cartCount").textContent = n;
  }
  const thumb = (p, color) => { const u = colorImg(p, color); return u ? `<img src="${esc(imgUrl(u, 200))}" alt="">` : noImg(p.name); };
  function openCart() {
    const sh = $("#sheet"); sh.className = "sheet";
    if (!cart.length) {
      sh.innerHTML = `<div class="head"><h2>السلة</h2><button class="x" data-close aria-label="قفل">✕</button></div>
        <div class="empty"><h3>السلة فاضية</h3><p>اختار قطعة وفصّلها على ذوقك</p><br><a class="btn" href="./#cats" data-close>تصفّح المنتجات</a></div>`;
      return openSheet();
    }
    const sub = subtotal();
    sh.innerHTML = `<div class="head"><h2>السلة</h2><button class="x" data-close aria-label="قفل">✕</button></div>
      <div class="scroll">
        ${cart.map((i, idx) => { const p = byId(i.pid);
          return `<div class="ci"><a class="thumb" href="${pUrl(p.id)}">${thumb(p, i.leather)}</a>
            <div class="ci-info"><b>${esc(p.name)}</b>${optsText(i) ? `<small>${esc(optsText(i))}</small>` : ""}${goneOpt(i) ? `<small style="color:var(--red)">${esc(goneOpt(i))} مبقاش متاح. امسح القطعة واختار غيره</small>` : ""}${i.note ? `<small>📝 ${esc(i.note)}</small>` : ""}${i.pic ? `<small class="ci-pic"><img src="${esc(i.pic)}" alt=""> صورة تصميمك</small>` : i.ref ? `<small>📎 ابعت صورة التصميم على الواتساب</small>` : ""}<span class="price">${fmt(unitOf(i) * i.qty)}</span></div>
            <div class="qty"><button data-ci="${idx}" data-d="1" aria-label="زوّد" class="${inCart(p.id) >= maxQtyOf(p) ? "max" : ""}">+</button><span>${i.qty}</span><button data-ci="${idx}" data-d="-1" aria-label="قلّل">${i.qty === 1 ? "🗑" : "−"}</button></div></div>`; }).join("")}
        <div class="form"><h4>بيانات الشحن</h4>
          <div class="row2">
            <label class="field" data-req><span>الاسم *</span><input id="fName" maxlength="100" value="${esc(cust.name)}" autocomplete="name"></label>
            <label class="field" data-req="phone"><span>الموبايل *</span><input id="fPhone" maxlength="30" type="tel" dir="ltr" value="${esc(cust.phone)}" autocomplete="tel"></label>
          </div>
          <label class="field" data-req><span>المحافظة *</span><select id="fCity" autocomplete="address-level1"><option value="">اختار المحافظة</option>${GOVS.map((g) => `<option value="${esc(g.name)}" ${govOf(cust.city) === g ? "selected" : ""}>${esc(g.name)} — ${shipFmt(g.price)}</option>`).join("")}</select>${GOVS.length ? "" : `<small style="color:var(--red)">التوصيل متوقف مؤقتاً، كلمنا واتساب</small>`}</label>
          <label class="field" data-req><span>العنوان بالتفصيل *</span><textarea id="fAddr" maxlength="400">${esc(cust.addr)}</textarea></label>
          <label class="field"><span>طريقة الدفع</span><select id="fPay"><option>كاش عند الاستلام</option><option>فودافون كاش</option><option>إنستاباي</option></select></label>
        </div>
        <div class="sum"><div><span>المنتجات</span><span>${fmt(sub)}</span></div><div><span>الشحن</span><span id="sShip"></span></div><div class="tot"><span>الإجمالي</span><span id="sTot"></span></div></div>
        <p style="font-size:13px;color:var(--muted);padding:0 20px 18px">الطلب هيتسجل برقم تقدر تتابعه، والواتساب هيفتح بالتفاصيل كاملة عشان نأكد معاك.</p>
      </div>
      <div class="sheet-foot"><button class="btn wa block" id="sendBtn"></button></div>`;
    /* سعر التوصيل بيتغير مع المحافظة من غير ما نعيد رسم السلة */
    const drawSum = () => {
      const g = govOf($("#fCity").value), tot = sub + (g ? +g.price || 0 : 0);
      $("#sShip").textContent = g ? shipFmt(g.price) : "اختار المحافظة";
      $("#sTot").textContent = fmt(tot);
      $("#sendBtn").textContent = `ابعت الطلب على واتساب • ${fmt(tot)}`;
    };
    $("#fCity").onchange = (e) => { e.target.closest(".field").classList.remove("err"); drawSum(); };
    drawSum();
    openSheet();
  }
  function readCust() {
    ["Name", "Phone", "City", "Addr"].forEach((k) => { const el = $("#f" + k); if (el) cust[k.toLowerCase()] = el.value.trim(); });
    try { localStorage.setItem("mofed_cust", JSON.stringify(cust)); } catch {}
  }
  function send() {
    readCust(); saveCart();
    let ok = true;
    $$("#sheet .field[data-req]").forEach((f) => { const v = $("input,textarea,select", f).value.trim(); const bad = f.dataset.req === "phone" ? v.replace(/\D/g, "").length < 10 : !v; f.classList.toggle("err", bad); if (bad) ok = false; });
    if (!ok) return toast("كمّل البيانات المطلوبة");
    const gone = cart.find(goneOpt);
    if (gone) { openCart(); return toast(`${byId(gone.pid).name}: ${goneOpt(gone)} مبقاش متاح`); }
    const pay = $("#fPay").value, sub = subtotal(), ship = +govOf(cust.city)?.price || 0;
    const order = {
      id: "MF" + Date.now().toString().slice(-6), createdAt: Date.now(), status: "new",
      customer: { name: cust.name.slice(0, 100), phone: cust.phone.slice(0, 30), city: cust.city, addr: cust.addr.slice(0, 400) }, pay, shipping: ship, total: sub + ship,
      items: cart.map((c) => {
        const { pid, leather, material, stitch, sole, size, initials, note, ref, qty, pic } = { ...c, ...readyOpts(byId(c.pid), c) }, n = (v) => v ?? null;
        return { pid, leather: n(leather), material: n(material), stitch: n(stitch), sole: n(sole), size: n(size), initials: n(initials), note: String(note || "").slice(0, 1000), ref: ref ? String(ref).slice(0, 200) : null, qty,
          ...(pic ? { pic } : {}), name: byId(pid).name, desc: optsText(c), unit: unitOf(c) };
      })
    };
    const picKey = order.id + "-" + [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
    order.items.forEach((i) => { if (i.pic) i.picKey = picKey; });
    const picLink = (n) => new URL(DB.mode === "local" ? `admin.html?o=${order.id}` : `pic.html?k=${picKey}&n=${n}`, location.href).href;
    const lines = [`🧵 *طلب جديد — Mofed Store*`, `رقم الطلب: *#${order.id}*`, "━━━━━━━━━━"];
    order.items.forEach((i, n) => {
      const p = byId(i.pid), ph = photoLink(p, i.leather);
      lines.push(`🛍 *${i.name}*`, `العدد: ${i.qty}`, `السعر: ${fmt(i.unit * i.qty)}`, ...optLines(i));
      if (i.note) lines.push(`ملاحظات: ${i.note}`);
      /* لينك التصميم الأول، عشان صورة المنتج الأساسية ما تتفهمش إنها المطلوب */
      const made = i.leather && hasDesign(p);
      const photo = ph ? ["", made ? "🖼 صورة المنتج (للشكل بس):" : "🖼 صورة المنتج:", ph] : [], link = ["", made ? "🎨 التصميم المطلوب (اللون والخيط والحفر):" : "🔗 صفحة المنتج:", designLink(i)];
      lines.push(...(made ? [...link, ...photo] : [...photo, ...link]));
      if (i.pic) lines.push("", "📎 صورة فكرة العميل:", picLink(n));
      else if (i.ref) lines.push("", "📎 هبعت صورة التصميم دلوقتي");
      lines.push("━━━━━━━━━━");
    });
    lines.push(`🚚 الشحن (${cust.city}): ${shipFmt(order.shipping)}`, `💰 *الإجمالي: ${fmt(order.total)}*`, `💳 الدفع: ${pay}`, "━━━━━━━━━━",
      `👤 ${cust.name}`, `📞 ${cust.phone}`, `📍 ${cust.city} — ${cust.addr}`, "", `تتبع الطلب: ${new URL("./?track=" + order.id, location.href).href}`);
    const url = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    cart = []; saveCart();
    lastWa = url;
    window.open(url, "_blank"); // لازم يفتح جوه الضغطة نفسها وإلا المتصفح يمنعه
    openTrack(order.id, order);
    DB.addOrder(order).catch((e) => { console.error(e); toast(order.items.some((i) => i.pic) ? "الطلب ما اتسجلش عندنا. ابعته على الواتساب ومعاه صورة التصميم" : "الطلب وصل على الواتساب، بس التتبع مش متاح دلوقتي"); });
  }

  /* ---------- البحث ---------- */
  let lastQ = "";
  function findProducts(q) {
    const words = normAr(q).split(/\s+/).filter(Boolean);
    const score = (p) => { const n = normAr(p.name), all = `${n} ${normAr(catOf(p.cat)?.name)} ${normAr(p.desc)}`; return !words.every((w) => all.includes(w)) ? 0 : words.every((w) => n.includes(w)) ? 2 : 1; };
    return P.map((p) => [score(p), p]).filter(([s]) => s).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
  }
  function openSearch() {
    const sh = $("#sheet"); sh.className = "sheet";
    sh.innerHTML = `<div class="head search-h">${I.search}<input id="sQ" type="search" value="${esc(lastQ)}" placeholder="دوّر على شنطة، محفظة، ميدالية…" autocomplete="off" enterkeyhint="search" aria-label="بحث في المنتجات"><button class="x" data-close aria-label="قفل">✕</button></div><div class="scroll" id="sRes" aria-live="polite"></div>`;
    const row = (p) => { const o = activeOffer(p, OFFERS); return `<a class="ci sr" href="${pUrl(p.id)}"><span class="thumb">${thumb(p)}</span><div class="ci-info"><b>${esc(p.name)}</b><small>${esc(catOf(p.cat)?.name)}</small><span class="price">${priceHTML(p, o)}</span></div></a>`; };
    const draw = () => {
      lastQ = $("#sQ").value;
      const q = lastQ.trim(), r = q ? findProducts(q) : [];
      const cats = `<div class="s-cats">${CATS.map((c) => `<a class="chip" href="${catUrl(c.id)}">${esc(c.name)}</a>`).join("")}</div>`;
      $("#sRes").innerHTML = !q ? `<p class="s-note">أو ادخل على قسم:</p>${cats}` : r.length ? `<p class="s-note">${r.length} نتيجة</p>${r.map(row).join("")}` : `<div class="empty"><h3>مفيش نتايج لـ "${esc(q)}"</h3><p>جرّب كلمة تانية أو ادخل على قسم</p></div>${cats}`;
    };
    $("#sQ").oninput = draw; draw(); openSheet(); $("#sQ").focus({ preventScroll: true });
  }

  /* ---------- التتبع ---------- */
  let lastWa = "", trackReq = 0;
  async function openTrack(id, fresh) {
    const sh = $("#sheet"); sh.className = "sheet";
    id = String(id || "").trim().replace(/^#/, "").toUpperCase();
    const req = ++trackReq;
    let o = fresh || null, failed = false;
    if (id && !o) {
      if (!sh.classList.contains("show")) { sh.innerHTML = `<div class="head"><h2>تتبع طلبك</h2><button class="x" data-close aria-label="قفل">✕</button></div><div class="sk-l" role="status" aria-label="جاري البحث" style="padding:20px"><i class="shim" style="width:35%;height:14px"></i><i class="shim" style="width:100%;height:46px"></i>${'<i class="shim" style="width:70%;height:22px;margin-top:14px"></i>'.repeat(5)}</div>`; openSheet(); }
      else if ($("#tGo")) { $("#tGo").disabled = true; $("#tGo").textContent = "…"; }
      try { o = await DB.getTrack(id); } catch (e) { console.error(e); failed = true; }
      if (req !== trackReq || !sh.classList.contains("show")) return;
    }
    const idx = o ? STEPS.findIndex((s) => s.id === o.status) : -1;
    sh.innerHTML = `<div class="head"><h2>${fresh ? "تم استلام طلبك 🎉" : "تتبع طلبك"}</h2><button class="x" data-close aria-label="قفل">✕</button></div>
      <div class="scroll"><div class="track-body">
        <label class="field"><span>رقم الطلب</span><div class="ini"><input class="input" id="tId" value="${esc(id)}" placeholder="MF123456" dir="ltr" style="letter-spacing:2px"><button class="btn" id="tGo" style="height:46px">بحث</button></div></label>
        ${id && !o ? `<p style="color:var(--red);font-weight:600">${failed ? "في مشكلة في الاتصال، جرّب تاني." : "مفيش طلب بالرقم ده."}</p>` : ""}
        ${o ? `<p>${fresh ? `<b>${esc(fresh.customer.name)}</b> • ` : `طلب <b dir="ltr">#${esc(id)}</b> • `}${new Date(o.createdAt).toLocaleDateString("ar-EG")} • ${fmt(o.total)}</p>
          ${fresh ? `<p style="color:var(--muted);font-size:14px;margin-top:6px">احفظ رقم الطلب <b style="color:var(--cognac)">#${esc(id)}</b> عشان تتابع شغلك وهو بيتعمل.</p>
            <a class="btn wa block" style="margin-top:12px" href="${esc(lastWa)}" target="_blank" rel="noopener">الواتساب ما فتحش؟ اضغط هنا</a>` : ""}
          ${o.status === "cancelled" ? `<p style="color:var(--red);font-weight:600;margin-top:14px">الطلب ده اتلغى. لو في أي استفسار كلمنا على الواتساب.</p>` : `<ul class="timeline">${STEPS.map((s, i) => `<li class="${i <= idx ? "done" : ""} ${i === idx ? "cur" : ""}"><i>${i <= idx ? s.icon : i + 1}</i><b>${s.name}</b></li>`).join("")}</ul>`}` : ""}
      </div></div>`;
    $("#tGo").onclick = () => openTrack($("#tId").value);
    $("#tId").onkeydown = (e) => e.key === "Enter" && openTrack($("#tId").value);
    if (!sh.classList.contains("show")) openSheet();
  }

  /* ---------- ui ---------- */
  function openSheet() { closeDrawer(); $("#overlay").classList.add("show"); $("#sheet").classList.add("show"); document.body.classList.add("lock"); }
  function closeSheet() { if ($("#fName")) readCust(); $("#overlay").classList.remove("show"); $("#sheet").classList.remove("show"); document.body.classList.remove("lock"); }
  function openDrawer() { $("#overlay").classList.add("show"); $("#drawer").classList.add("show"); document.body.classList.add("lock"); }
  function closeDrawer() { $("#drawer").classList.remove("show"); }
  let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  /* اللي ظاهر على الشاشة بيبان فوراً مكان الشيمر، واللي تحت بيظهر بالحركة مع السكرول */
  function reveal() {
    $$(".reveal:not(.in)").forEach((el) => {
      if (!io || el.getBoundingClientRect().top < innerHeight) { el.style.transition = "none"; el.classList.add("in"); requestAnimationFrame(() => (el.style.transition = "")); }
      else io.observe(el);
    });
  }

  document.addEventListener("click", (e) => {
    const g = (s) => e.target.closest(s);
    if (g("[data-close]") || e.target.id === "overlay") { closeSheet(); closeDrawer(); $("#overlay").classList.remove("show"); document.body.classList.remove("lock"); return; }
    if (g("#burger")) return openDrawer();
    if (g("[data-track]")) { e.preventDefault(); return openTrack(); }
    if (cz && g("[data-set]")) { const b = g("[data-set]"); cz[b.dataset.set] = b.dataset.v; if (b.dataset.set === "leather") { if (cz.view !== "design") showColor(); /* واقف على تصميمه: يفضل فيه واللون يتغير قدامه */ } else if (b.dataset.set !== "size" && hasDesign(cz.p)) cz.view = "design"; return czUpdate(); }
    if (cz && g("[data-zoom]")) return openZoom(+cz.view || 0);
    if (cz && g("[data-view]")) { const v = g("[data-view]").dataset.view; cz.view = v === "design" ? v : +v; return czUpdate(); }
    if (cz && g("[data-cq]")) { const n = cz.qty + +g("[data-cq]").dataset.cq; if (inCart(cz.p.id) + n > maxQtyOf(cz.p)) return limitToast(cz.p); cz.qty = Math.max(1, n); return czUpdate(); }
    if (g("#pAdd")) { if (czAdd()) { toast("اتضاف للسلة ✓"); openCart(); } return; }
    if (g("[data-ci]")) { readCust(); const b = g("[data-ci]"), it = cart[+b.dataset.ci], p = byId(it.pid); if (+b.dataset.d > 0 && inCart(it.pid) >= maxQtyOf(p)) return limitToast(p); it.qty += +b.dataset.d; saveCart(); if (cz) czUpdate(); return openCart(); }
    if (g("#cartBtn")) return openCart();
    if (g("#trackBtn")) return openTrack();
    if (g("#searchBtn")) return openSearch();
    if (g("#sendBtn")) return send();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSheet(); closeDrawer(); $("#overlay").classList.remove("show"); document.body.classList.remove("lock"); } });
  if (DB.mode === "local") window.addEventListener("storage", async () => { await DB.init(); load(); layout(); renderPage(); saveCart(); });

  function renderPage() { ({ home, category, product, custom })[PAGE]?.(); reveal(); }
  layout(); renderPage(); saveCart();
  /* المحتوى بيترسم بعد تحميل الصفحة، فالروابط اللي زي ./#cats محتاجة نزول يدوي */
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  setInterval(tick, 1000); tick();
  const tr = Q.get("track"); if (tr) openTrack(tr);
})();
