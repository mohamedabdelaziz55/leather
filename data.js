/* =========================================================
   طبقة البيانات — نسخة الديمو بتحفظ في localStorage.
   في النسخة النهائية نفس الدوال دي هتتربط بـ Firestore
   (getAll / save / remove) من غير ما باقي الكود يتغير.
   ========================================================= */
window.SHOP = {
  name: "Mofed Store",
  nameEn: "Mofed Store",
  tagline: "شغل يدوي • متفصّل على مزاجك",
  whatsapp: "201201615167",
  social: {
    facebook: "https://www.facebook.com/profile.php?id=100045248484262",
    instagram: "https://www.instagram.com/mofed_store",
    tiktok: "https://www.tiktok.com/@mofed.store"
  },
  currency: "ج.م",
  shipping: 75,
  engravePrice: 150,
  adminPass: "1234" // ديمو فقط — في النهائي Firebase Auth
};

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;

const SEED = {
  categories: [
    { id: "shoes", name: "كوتشيات وأحذية", icon: "👞" },
    { id: "bags", name: "شنط", icon: "👜" },
    { id: "wallets", name: "محافظ", icon: "👛" }
  ],
  colors: [
    { id: "cognac", name: "كونياك", hex: "#9a5b2c", on: true },
    { id: "espresso", name: "بني غامق", hex: "#3b2418", on: true },
    { id: "black", name: "أسود", hex: "#1c1a19", on: true },
    { id: "tan", name: "جملي فاتح", hex: "#c68b54", on: true },
    { id: "olive", name: "زيتي", hex: "#5c5a32", on: true },
    { id: "burgundy", name: "نبيتي", hex: "#6b1f2a", on: true },
    { id: "navy", name: "كحلي", hex: "#22304a", on: true },
    { id: "cream", name: "أوف وايت", hex: "#e8dcc8", on: true }
  ],
  stitches: [
    { id: "match", name: "نفس اللون", hex: null },
    { id: "cream", name: "بيج", hex: "#eadcc0" },
    { id: "white", name: "أبيض", hex: "#f7f4ee" },
    { id: "gold", name: "دهبي", hex: "#c9a14a" },
    { id: "red", name: "أحمر", hex: "#b4302a" },
    { id: "black", name: "أسود", hex: "#141414" }
  ],
  soles: [
    { id: "white", name: "أبيض", hex: "#f2efe9" },
    { id: "gum", name: "عسلي", hex: "#b9773a" },
    { id: "black", name: "أسود", hex: "#1a1a1a" }
  ],
  materials: [
    { id: "smooth", name: "جلد طبيعي ناعم", add: 0 },
    { id: "suede", name: "شمواه", add: 200 },
    { id: "croc", name: "محفور كروكو", add: 450 }
  ],
  products: [
    { id: "p1", cat: "shoes", shape: "shoe", name: "كوتشي كلاسيك", price: 1850, best: true, img: "",
      desc: "كوتشي جلد طبيعي بالكامل، نعل مطاط مخيط، بطانة جلد طرية. بيتفصّل على مقاسك في 7–10 أيام.", sizes: [39, 40, 41, 42, 43, 44, 45] },
    { id: "p2", cat: "shoes", shape: "shoe", name: "سنيكرز لو كات", price: 1650, img: "",
      desc: "خفيف ومريح للبس اليومي، جلد ناعم ونعل أبيض.", sizes: [38, 39, 40, 41, 42, 43, 44] },
    { id: "p3", cat: "shoes", shape: "shoe", name: "ديربي رسمي", price: 2400, best: true, img: IMG("1614252235316-8c857d38b5f4"),
      desc: "حذاء رسمي متخيط يدوي، مناسب للفرح والشغل.", sizes: [40, 41, 42, 43, 44, 45] },
    { id: "p4", cat: "bags", shape: "bag", name: "شنطة توت كبيرة", price: 2200, best: true, img: "",
      desc: "شنطة يد واسعة تشيل لابتوب 15 بوصة، جيب داخلي بسوستة.", sizes: null },
    { id: "p5", cat: "bags", shape: "bag", name: "شنطة كروس", price: 1400, img: "",
      desc: "شنطة كتف صغيرة بحزام قابل للتعديل.", sizes: null },
    { id: "p6", cat: "bags", shape: "bag", name: "باك باك جلد", price: 2900, img: "",
      desc: "شنطة ضهر جلد سميك، تعيش معاك سنين.", sizes: null },
    { id: "p7", cat: "wallets", shape: "wallet", name: "محفظة بايفولد", price: 650, best: true, img: IMG("1627123424574-724758594e93"),
      desc: "محفظة رجالي 8 كروت + جيب فلوس. أشهر هدية عندنا.", sizes: null },
    { id: "p8", cat: "wallets", shape: "wallet", name: "كارت هولدر", price: 380, img: "",
      desc: "رفيعة جداً، 4 كروت، تدخل الجيب الأمامي.", sizes: null }
  ],
  offers: [
    { id: "o1", title: "خصم الافتتاح على كل المحافظ", target: "wallets", percent: 20, ends: Date.now() + 1000 * 60 * 60 * 30, on: true },
    { id: "o2", title: "الكوتشي الكلاسيك بسعر خاص", target: "p1", percent: 15, ends: Date.now() + 1000 * 60 * 60 * 8, on: true }
  ],
  orders: []
};

window.DB = {
  _k: (c) => "mofed_" + c,
  all(c) {
    try { const v = localStorage.getItem(this._k(c)); if (v) return JSON.parse(v); } catch {}
    return JSON.parse(JSON.stringify(SEED[c] || []));
  },
  setAll(c, rows) { try { localStorage.setItem(this._k(c), JSON.stringify(rows)); } catch {} },
  save(c, row) { const rows = this.all(c); const i = rows.findIndex((r) => r.id === row.id); i >= 0 ? (rows[i] = row) : rows.unshift(row); this.setAll(c, rows); return row; },
  remove(c, id) { this.setAll(c, this.all(c).filter((r) => r.id !== id)); },
  reset() { Object.keys(SEED).forEach((c) => localStorage.removeItem(this._k(c))); }
};

/* ---------- helpers shared by store + admin ---------- */
window.fmt = (n) => Number(n).toLocaleString("en-US") + " " + SHOP.currency;
window.uid = (p) => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 4);
window.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* العرض الشغال على منتج معين (أكبر خصم) */
window.activeOffer = (p, offers) => {
  const now = Date.now();
  return (offers || DB.all("offers"))
    .filter((o) => o.on && o.ends > now && (o.target === "all" || o.target === p.id || o.target === p.cat))
    .sort((a, b) => b.percent - a.percent)[0] || null;
};
window.salePrice = (price, offer) => (offer ? Math.round(price * (1 - offer.percent / 100) / 5) * 5 : price);

window.STATUSES = [
  { id: "new", name: "طلب جديد", icon: "🆕" },
  { id: "confirmed", name: "اتأكد", icon: "✅" },
  { id: "cutting", name: "بيتقص", icon: "✂️" },
  { id: "sewing", name: "بيتخيط", icon: "🧵" },
  { id: "ready", name: "جاهز", icon: "📦" },
  { id: "shipped", name: "اتشحن", icon: "🚚" },
  { id: "delivered", name: "وصل", icon: "🎉" }
];

/* =========================================================
   معاينة حية بـ SVG — اللون والخامة والخياطة والحروف بتتغير فعلاً
   ========================================================= */
window.preview = (shape, o) => {
  const L = o.leather || "#9a5b2c";
  const S = o.stitch || "#eadcc0";
  const Sole = o.sole || "#f2efe9";
  const ini = esc((o.initials || "").toUpperCase().slice(0, 3));
  const tex = o.material === "suede" ? "url(#suede)" : o.material === "croc" ? "url(#croc)" : "url(#shine)";
  const defs = `<defs>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/></filter>
    <pattern id="suede" width="400" height="300" patternUnits="userSpaceOnUse"><rect width="400" height="300" filter="url(#grain)" opacity=".55"/></pattern>
    <pattern id="croc" width="30" height="22" patternUnits="userSpaceOnUse"><g fill="#fff" fill-opacity=".06" stroke="#000" stroke-opacity=".32" stroke-width="1.3"><rect x="1" y="1" width="13" height="9" rx="4"/><rect x="16" y="1" width="13" height="9" rx="4"/><rect x="-7" y="12" width="13" height="9" rx="4"/><rect x="8.5" y="12" width="13" height="9" rx="4"/><rect x="24" y="12" width="13" height="9" rx="4"/></g></pattern>
    <filter id="emboss"><feGaussianBlur stdDeviation=".6"/></filter>
  </defs>`;
  const initials = (x, y, size, anchor = "middle") => ini ? `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Playfair Display,serif" font-weight="700" font-size="${size}" fill="#000" fill-opacity=".35" filter="url(#emboss)">${ini}</text><text x="${x}" y="${y - 1}" text-anchor="${anchor}" font-family="Playfair Display,serif" font-weight="700" font-size="${size}" fill="#fff" fill-opacity=".18">${ini}</text>` : "";
  const shadow = `<ellipse cx="200" cy="268" rx="150" ry="12" fill="#000" opacity=".12"/>`;

  if (shape === "shoe") return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}
    <path d="M40 228 Q38 250 60 254 L352 254 Q372 252 372 234 L370 222 Z" fill="${Sole}" stroke="#0002"/>
    <path d="M44 236 H368" stroke="#0002" stroke-width="2"/>
    <g>
      <path d="M48 226 Q40 160 92 150 L150 140 Q185 100 230 98 L262 100 Q300 150 340 176 Q372 194 370 224 Z" fill="${L}"/>
      <path d="M48 226 Q40 160 92 150 L150 140 Q185 100 230 98 L262 100 Q300 150 340 176 Q372 194 370 224 Z" fill="${tex}"/>
      <path d="M300 160 Q352 178 366 210 L368 224 L300 224 Q292 190 300 160Z" fill="#000" opacity=".12"/>
      <path d="M48 226 Q46 176 84 162 Q100 158 104 190 L106 226Z" fill="#000" opacity=".1"/>
      <path d="M150 140 Q185 100 230 98 L262 100 Q252 132 210 150 Q178 160 150 140Z" fill="#000" opacity=".08"/>
      <path d="M58 218 Q52 168 94 160 L152 150 Q188 112 230 108 L256 110 Q294 156 334 182 Q360 196 362 216" fill="none" stroke="${S}" stroke-width="2.2" stroke-dasharray="5 4"/>
      <path d="M300 162 Q296 192 302 222" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 4"/>
      <g stroke="${S}" stroke-width="3.5" stroke-linecap="round">
        <path d="M196 122 L232 118"/><path d="M204 134 L242 128"/><path d="M212 146 L252 138"/>
      </g>
      <g fill="#0006"><circle cx="196" cy="122" r="2.5"/><circle cx="232" cy="118" r="2.5"/><circle cx="204" cy="134" r="2.5"/><circle cx="242" cy="128" r="2.5"/><circle cx="212" cy="146" r="2.5"/><circle cx="252" cy="138" r="2.5"/></g>
      <path d="M48 226 Q42 192 58 176" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="6" stroke-linecap="round"/>
      ${initials(84, 210, 22)}
    </g></svg>`;

  if (shape === "bag") return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}
    <path d="M140 110 Q140 34 200 34 Q260 34 260 110" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round"/>
    <path d="M140 110 Q140 34 200 34 Q260 34 260 110" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="14" stroke-linecap="round"/>
    <path d="M140 110 Q140 34 200 34 Q260 34 260 110" fill="none" stroke="${S}" stroke-width="1.6" stroke-dasharray="4 4"/>
    <path d="M86 102 H314 L338 262 Q338 270 330 270 H70 Q62 270 62 262 Z" fill="${L}"/>
    <path d="M86 102 H314 L338 262 Q338 270 330 270 H70 Q62 270 62 262 Z" fill="${tex}"/>
    <path d="M86 102 H314 L318 132 H82 Z" fill="#000" opacity=".12"/>
    <path d="M96 112 H304 L326 258 H74 Z" fill="none" stroke="${S}" stroke-width="2.2" stroke-dasharray="6 4"/>
    <path d="M84 132 H316" stroke="${S}" stroke-width="2" stroke-dasharray="6 4"/>
    <g fill="#c9a14a" stroke="#0003"><rect x="132" y="100" width="16" height="22" rx="3"/><rect x="252" y="100" width="16" height="22" rx="3"/></g>
    <path d="M72 262 L90 110" stroke="#fff" stroke-opacity=".12" stroke-width="8" stroke-linecap="round"/>
    ${initials(200, 210, 34)}</svg>`;

  return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}
    <rect x="70" y="70" width="260" height="190" rx="18" fill="${L}"/>
    <rect x="70" y="70" width="260" height="190" rx="18" fill="${tex}"/>
    <path d="M70 165 H330" stroke="#000" stroke-opacity=".25" stroke-width="2"/>
    <rect x="70" y="70" width="260" height="95" rx="18" fill="#fff" opacity=".05"/>
    <rect x="82" y="82" width="236" height="166" rx="12" fill="none" stroke="${S}" stroke-width="2.2" stroke-dasharray="6 4"/>
    <path d="M200 70 V260" stroke="#000" stroke-opacity=".08" stroke-width="10"/>
    <rect x="260" y="54" width="54" height="34" rx="4" fill="#ddd" opacity=".9"/>
    <rect x="252" y="62" width="54" height="34" rx="4" fill="#c9a14a" opacity=".95"/>
    ${initials(312, 238, 24, "end")}</svg>`;
};
