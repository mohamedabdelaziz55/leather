/* =========================================================
   Mofed Store — الإعدادات المبدئية + البيانات + طبقة البيانات (DB)
   كل حاجة هنا بتتعدّل من لوحة التحكم، والقيم دي بتستخدم أول مرة بس.
   ========================================================= */
window.SHOP = {
  name: "Mofed Store",
  currency: "ج.م",
  adminPass: "1234" // وضع الديمو بس (من غير Firebase). مع Firebase الدخول بإيميل وباسورد
};

const PH = (f) => "assets/photos/" + f;
const SCHEMA = 2;

/* محافظات مصر — سعر التوصيل مبدئي وموحّد لحد ما العميل يحدد أسعاره من لوحة التحكم ← الشحن */
const GOV_NAMES = ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح"];

const SEED = {
  schema: SCHEMA,
  settings: {
    whatsapp: "201201615167",
    keepDays: 30, // فكّرني أمسح الطلبات اللي خلصت بعد كام يوم (0 = لأ)
    waBtn: "تواصل معنا", // زرار الواتساب العائم (فاضي = مخفي)
    phone: "01003385644",
    area: "باكوس، الإسكندرية",
    engravePrice: 150,
    engraveMax: 15, engraveLang: "both", // أقصى عدد حروف للحفر، واللغة: both / ar / en
    makingDays: "7–10 أيام",
    maxQty: 5, // أقصى كمية من المنتج الواحد في الطلب (لو المنتج مالوش حد خاص بيه)
    social: [
      { type: "facebook", url: "https://www.facebook.com/profile.php?id=100045248484262" },
      { type: "instagram", url: "https://www.instagram.com/mofed_store" },
      { type: "tiktok", url: "https://www.tiktok.com/@mofed.store" }
    ]
  },
  content: {
    strip: "شحن لكل محافظات مصر • الدفع عند الاستلام متاح",
    hero: {
      eyebrow: "Mofed Store",
      title: "أصالة الجلد الطبيعي...\nوفخامة التفاصيل",
      text: "منتجات جلد طبيعي مصنوعة يدوياً بعناية، وتفاصيل بتعبر عن ذوقك وشخصيتك.",
      img: PH("hero-craft.jpg"),
      btn1: "تسوّق الآن",
      btn2: "فصّل قطعتك"
    },
    trust: [
      { title: "جلد طبيعي 100%", text: "خامات مختارة بإيدينا" },
      { title: "خياطة يدوية", text: "غرزة غرزة بخيط شمع" },
      { title: "شحن لكل مصر", text: "لحد باب البيت" },
      { title: "حفر اسمك", text: "هدية ما تتنسيش" }
    ],
    story: {
      eyebrow: "",
      title: "كل قطعة ليها حكاية،\nوبتبدأ من ورشتنا.",
      text: "شغل معمول بحُب وصبر؛ بنهتم بالتفاصيل في اختيار الجلد، ودقّة القصّ، وفينيش الخياطة اليدوية.",
      img: PH("story-1.jpg"),
      img2: PH("story-2.jpg"),
      img3: PH("story-3.jpg")
    },
    steps: [
      { title: "اختيار الجلد", text: "" },
      { title: "القص بدقة", text: "" },
      { title: "الخياطة اليدوية", text: "" },
      { title: "الفينيش والتقفيل", text: "" }
    ],
    /* صفحة "فصّل قطعتك" */
    make: {
      title: "تصميمك،\nبيتنفذ بإبداع يدوي.",
      text: "فصّل قطعتك؛ اختار الموديل،\nنوع ولون الجلد، ولون الخيط،\nونحفرلك حروف اسمك تكمّل تميّزك وشياكتك.",
      img: PH("custom-hero.jpg"),
      btn1: "فصّل قطعتك",
      btn2: "تصفح الجاهز"
    },
    custom: {
      title: "اسمك محفور على الجلد",
      text: "اختار كل تفصيلة... واحنا ننفذ\nتفصيل يدوي... يحمل بصمتك",
      img: PH("cardholder-watch.jpg"),
      btn: "ابدأ تفصيل قطعتك"
    },
    /* السؤال اللي من غير إجابة مابيظهرش في المتجر */
    faq: {
      title: "الأسئلة الشائعة",
      text: "الأسئلة الأكثر شيوعاً",
      items: [
        { q: "هل المنتج عليه ضمان؟", a: "" },
        { q: "إزاي أتواصل معاكم؟", a: "دوس على زرار الواتساب اللي في الصفحة وابعتلنا رسالة، أو كلمنا على الرقم المكتوب تحت في آخر الموقع." },
        { q: "هل ممكن أرجّع المنتج؟", a: "" },
        { q: "إزاي أتابع طلبي؟", a: "دوس على \"تتبع طلبك\" واكتب رقم الطلب، وهتشوف وصل لأنهي مرحلة." },
        { q: "الشحن بكام؟", a: "سعر الشحن بيتحدد حسب المحافظة، وبيظهرلك في السلة قبل ما تأكد الطلب." }
      ]
    },
    /* الكلام اللي تحت زرار السلة في صفحة المنتج */
    info: {
      make: { title: "مدة التنفيذ", text: "كل قطعة بتتعمل مخصوص ليك بعد تأكيد الطلب." },
      ship: { title: "الشحن والدفع", text: "الدفع كاش عند الاستلام أو تحويل." },
      care: { title: "الخامة والعناية", text: "جلد طبيعي 100% بيتغير لونه ويحلو مع الاستعمال. امسحه بقماشة ناشفة وابعده عن المية." }
    },
    /* فقرة التعريف في آخر الصفحة الرئيسية: منها جوجل بيفهم المتجر بيبيع إيه */
    seo: {
      title: "مفيد ستور: شنط ومحافظ جلد طبيعي في إسكندرية",
      text: "مفيد ستور (Mofed Store) متخصص في تصميم وتصنيع شنط جلد طبيعي ومنتجات جلد هاند ميد في إسكندرية: شنط يد، شنط كروس، شنط كتف، محافظ جلد، حامل كروت، جرابات موبايل، ميداليات جلد بالاسم، واكسسوارات جلد.\nتقدر تشتري شنطة جلد جاهزة أونلاين، أو تفصّلها على ذوقك: اختار لون الجلد ولون الخيط ونحفرلك اسمك. الشحن لكل محافظات مصر."
    },
    footer: "جلد طبيعي، صُنع يدوياً... على ذوقك الخاص"
  },
  govs: GOV_NAMES.map((name, i) => ({ id: "g" + (i + 1), name, price: 75, on: true })),
  categories: [
    { id: "bags", name: "شنط", desc: "شنط يد وكتف وضهر من جلد طبيعي.", img: PH("bag-tote.jpg"), shape: "bag", on: true },
    { id: "wallets", name: "محافظ وكارتات", desc: "محافظ وكارت هولدر رفيعة تعيش معاك.", img: PH("wallet-zip-keys.jpg"), shape: "wallet", on: true },
    { id: "cases", name: "جرابات", desc: "جرابات موبايل جلد بتتفصّل على موديلك.", img: PH("phone-case.jpg"), shape: "case", on: true },
    { id: "keychains", name: "ميداليات", desc: "ميداليات جلد بحروف اسمك.", img: PH("keychain-sunglasses.jpg"), shape: "keychain", on: true },
    { id: "accessories", name: "اكسسوارات", desc: "تفاصيل صغيرة من جلد طبيعي.", img: PH("keychains-pouches.jpg"), shape: "none", on: true }
  ],
  colors: [
    { id: "cognac", name: "كونياك", hex: "#9a5b2c", on: true },
    { id: "espresso", name: "بني غامق", hex: "#3b2418", on: true },
    { id: "black", name: "أسود", hex: "#1c1a19", on: true },
    { id: "tan", name: "جملي فاتح", hex: "#c68b54", on: true },
    { id: "olive", name: "زيتي", hex: "#5c5a32", on: true },
    { id: "burgundy", name: "نبيتي", hex: "#6b1f2a", on: true },
    { id: "navy", name: "كحلي", hex: "#22304a", on: true }
  ],
  stitches: [
    { id: "match", name: "نفس اللون", hex: null },
    { id: "cream", name: "بيج", hex: "#eadcc0" },
    { id: "white", name: "أبيض", hex: "#f7f4ee" },
    { id: "gold", name: "دهبي", hex: "#c9a14a" },
    { id: "red", name: "أحمر", hex: "#b4302a" },
    { id: "black", name: "أسود", hex: "#141414" }
  ],
  soles: [],
  materials: [
    { id: "smooth", name: "جلد طبيعي ناعم", add: 0 },
    { id: "suede", name: "شمواه", add: 200 },
    { id: "croc", name: "محفور كروكو", add: 450 }
  ],
  products: [
    { id: "p1", cat: "bags", name: "شنطة توت جلد طبيعي", price: 2200, best: true, on: true, imgs: [PH("bag-tote.jpg")],
      desc: "شنطة يد واسعة تشيل لابتوب 15 بوصة، جيب داخلي بسوستة وبطانة قماش متينة." },
    { id: "p2", cat: "bags", name: "شنطة كروس صغيرة", price: 1400, on: true, imgs: [],
      desc: "شنطة كتف صغيرة بحزام قابل للتعديل، تشيل الموبايل والمحفظة والمفاتيح." },
    { id: "p3", cat: "wallets", name: "محفظة بسوستة", price: 550, best: true, on: true, imgs: [PH("wallet-zip-keys.jpg")],
      desc: "محفظة صغيرة بسوستة حوالين منها، مكان للكروت والفكة والفلوس." },
    { id: "p4", cat: "wallets", name: "كارت هولدر", price: 380, on: true, imgs: [PH("cardholder-keys.jpg")],
      desc: "رفيعة جداً، 4 كروت + جيب في النص، تدخل الجيب الأمامي." },
    { id: "p5", cat: "wallets", name: "محفظة كروت بغطا", price: 450, on: true, imgs: [PH("cardholder-watch.jpg")],
      desc: "محفظة كروت بتتقفل، خياطة يدوية بخيط مشمّع." },
    { id: "p6", cat: "cases", name: "جراب موبايل جلد", price: 450, best: true, on: true, imgs: [PH("phone-case.jpg")],
      desc: "جراب جلد طبيعي بيتفصّل على موديل موبايلك. اكتب الموديل في الملاحظات." },
    { id: "p7", cat: "keychains", name: "ميدالية جلد بحروف", price: 150, best: true, on: true, imgs: [PH("keychain-sunglasses.jpg")],
      desc: "ميدالية جلد بحلقة معدن، ونحفرلك عليها الحروف اللي تختارها." },
    { id: "p8", cat: "accessories", name: "بواتش جلد صغير", price: 300, on: true, imgs: [PH("keychains-pouches.jpg")],
      desc: "بواتش بزرار للسماعة أو الفكة أو الحاجات الصغيرة." }
  ],
  offers: [
    { id: "o1", title: "خصم الافتتاح على المحافظ", target: "wallets", percent: 20, ends: Date.now() + 1000 * 60 * 60 * 30, on: true },
    { id: "o2", title: "جراب الموبايل بسعر خاص", target: "p6", percent: 15, ends: Date.now() + 1000 * 60 * 60 * 8, on: true }
  ],
  orders: []
};

/* =========================================================
   طبقة البيانات
   - FIREBASE_CONFIG متعبّي (firebase-config.js) ← Firestore + Firebase Auth
   - فاضي ← ديمو على localStorage
   Firestore:
     shop/catalog       ← الكتالوج + الإعدادات + محتوى الواجهة في document واحد
     orders/{id}        ← الطلب كامل (الأدمن بس)
     track/{id}         ← الحالة بس، من غير بيانات شخصية (صفحة التتبع)
     private/cloudinary ← مفاتيح رفع ومسح الصور (الأدمن بس)
   ========================================================= */
const CATALOG = ["govs", "settings", "content", "categories", "colors", "stitches", "soles", "materials", "products", "offers"];
const clone = (x) => JSON.parse(JSON.stringify(x));

/* تحديث كلام وصور الواجهة (ديسمبر 2026): أي جزء لسه على القيمة المبدئية القديمة بياخد الجديدة،
   وأي حاجة اتعدّلت من لوحة التحكم بتفضل زي ما هي. بعد أول حفظ من الداشبورد مابيشتغلش تاني (v). */
const CONTENT_V = 5;
const OLD_CONTENT = {
  hero: {
    eyebrow: "Hand Made Leather • إسكندرية",
    title: "جلد طبيعي،\nمتخيّط بإيد.",
    text: "شنط ومحافظ وجرابات بتتقص وتتخيط قطعة قطعة في ورشتنا. اختار اللون والخيط، ونحفرلك حروف اسمك."
  },
  story: {
    eyebrow: "من الورشة",
    title: "كل قطعة ليها حكاية،\nوبتبدأ من جلدة.",
    text: "في ورشتنا في إسكندرية بنختار الجلد، نقصّه، ونخيّطه بالإيد بخيط مشمّع عشان يعيش معاك سنين. مفيش خط إنتاج، فيه صنايعي بيهتم بكل تفصيلة.",
    img: PH("workshop.jpg"),
    img2: PH("tools.jpg")
  },
  steps: "بتختار|بنأكد معاك|بنقص ونخيّط|بيوصلك"
};
function upgradeContent(c) {
  if (!c || (c.v || 0) >= CONTENT_V) return c;
  const n = clone(c), now = SEED.content;
  if (n.footer === "شغل جلد طبيعي يدوي من إسكندرية. كل قطعة بتتعمل مخصوص ليك." || n.footer === "جلد طبيعي،\nصُنع يدوياً... على ذوقك الخاص") n.footer = now.footer;
  if (n.custom?.text === "ضيف حروف اسمك أو اسم حد بتحبه على أي قطعة، وخليها هدية مالهاش زي.") n.custom.text = now.custom.text;
  if (n.custom?.btn === "اختار قطعتك") n.custom.btn = now.custom.btn;
  n.v ??= 0;
  if (n.v < 2) upgradeV2(n, now);
  n.faq ??= clone(now.faq);
  n.v = CONTENT_V;
  return n;
}
function upgradeV2(n, now) {
  for (const sec of ["hero", "story"]) for (const k in OLD_CONTENT[sec]) if (n[sec]?.[k] === OLD_CONTENT[sec][k]) n[sec][k] = now[sec][k];
  if (n.story && n.story.img3 == null && n.story.img === now.story.img) n.story.img3 = now.story.img3;
  if ((n.steps || []).map((s) => s.title).join("|") === OLD_CONTENT.steps) n.steps = clone(now.steps);
}
const FB = "https://www.gstatic.com/firebasejs/13.5.1/";

/* الشيمر: أول ما الصورة توصل (أو تفشل) حاويتها بتاخد ok والشيمر بيقف. load مابيطلعش لفوق فلازم capture */
const imgDone = (e) => {
  const t = e.target; if (t.tagName !== "IMG") return;
  t.classList.add("ok");
  if (t.parentElement?.querySelector("img") === t) t.parentElement.classList.add("ok");
};
document.addEventListener("load", imgDone, true);
document.addEventListener("error", imgDone, true);

window.DB = {
  mode: window.FIREBASE_CONFIG ? "firebase" : "local",
  cache: {},
  orders: [],
  user: null,
  catalogMissing: false,

  /* ---------- تشغيل ---------- */
  async init({ admin = false } = {}) {
    if (this.mode === "local") {
      if (localStorage.getItem("mofed_schema_v") !== String(SCHEMA)) { this.reset(); try { localStorage.setItem("mofed_schema_v", SCHEMA); } catch {} }
      CATALOG.forEach((c) => (this.cache[c] = this._ls(c)));
      this.orders = this._ls("orders");
      return this._apply();
    }
    const cfg = window.FIREBASE_CONFIG;
    if (!this._F) {
      const [A, F, U] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-firestore.js"), admin ? import(FB + "firebase-auth.js") : null]);
      const app = A.initializeApp(cfg);
      this._F = F; this._db = F.getFirestore(app);
      if (cfg.emulator) F.connectFirestoreEmulator(this._db, location.hostname, 8080);
      if (admin) {
        this._U = U; this._auth = U.getAuth(app);
        if (cfg.emulator) U.connectAuthEmulator(this._auth, `http://${location.hostname}:9099`, { disableWarnings: true });
        await new Promise((res) => U.onAuthStateChanged(this._auth, (u) => { this.user = u; res(); }));
      }
    }
    await this._loadCatalog();
  },
  async _loadCatalog() {
    const snap = await this._F.getDoc(this._ref("shop", "catalog"));
    const d = snap.exists() ? snap.data() : {};
    /* أول مرة، أو نسخة قديمة من البيانات التجريبية ← نستخدم البيانات المبدئية لحد ما الأدمن يدخل */
    this.catalogMissing = !snap.exists() || d.schema !== SCHEMA;
    const src = this.catalogMissing ? {} : d;
    CATALOG.forEach((c) => (this.cache[c] = src[c] ?? clone(SEED[c] ?? [])));
    this._apply();
  },
  /* الإعدادات (واتساب، شحن...) تتطبّق على SHOP عشان كل الصفحات تقراها */
  _apply() {
    const s = this.cache.settings || {};
    this.cache.settings = { ...clone(SEED.settings), ...s };
    this.cache.content = { ...clone(SEED.content), ...(upgradeContent(this.cache.content) || {}) };
    Object.assign(SHOP, this.cache.settings);
  },

  /* ---------- الكتالوج: القراءة فورية من الذاكرة، الحفظ async ---------- */
  all(c) { return c === "orders" ? this.orders : (this.cache[c] ??= clone(SEED[c] ?? [])); },
  async setAll(c, rows) { this.cache[c] = rows; await this._persist(c); },
  async save(c, row) {
    const rows = this.all(c), i = rows.findIndex((r) => r.id === row.id);
    i >= 0 ? (rows[i] = row) : rows.push(row);
    await this._persist(c); return row;
  },
  async remove(c, id) { this.cache[c] = this.all(c).filter((r) => r.id !== id); await this._persist(c); },
  async _persist(c) {
    this._apply();
    if (this.mode === "local") return this._lsSet(c, this.cache[c]);
    try { await this._saveCatalog(); }
    catch (e) { await this._loadCatalog().catch(() => {}); throw e; } // رجّع آخر نسخة محفوظة
  },
  async _saveCatalog() {
    const data = { schema: SCHEMA, updatedAt: Date.now() };
    CATALOG.forEach((c) => (data[c] = this.all(c)));
    await this._F.setDoc(this._ref("shop", "catalog"), data);
    this.catalogMissing = false;
  },

  /* ---------- الطلبات ----------
     لوحة التحكم مش بتحمّل كل الطلبات: بتتابع لايف اللي لسه ما خلصش + طلبات النهارده،
     والأقدم بيتحمّل 50 في المرة. الأعداد بتيجي من count من غير تحميل الطلبات نفسها. */
  more: false,      // لسه في طلبات أقدم ما اتحمّلتش
  counts: null,     // { done, cancelled, old } — old = طلبات مقفولة أقدم من مدة الاحتفاظ
  _open: new Map(), _today: new Map(), _old: new Map(), _pics: {},

  async addOrder(o) {
    if (this.mode === "local") { this.orders = [o, ...this._ls("orders")]; return this._lsSet("orders", this.orders); }
    /* صور الزبون في مستند لوحدها عشان قايمة الطلبات تفضل خفيفة. اسم المستند فيه كود سري طويل (picKey)،
       فاللي معاه اللينك بس (pic.html?k=) يقدر يشوف الصورة */
    const pics = {}, strip = (keep) => ({ ...o, items: o.items.map((i, n) => { if (!i.pic) return i; const { pic, picKey, ...rest } = i; pics[n] = pic; return { ...rest, hasPic: true, ...(keep && picKey ? { picKey } : {}) }; }) });
    const light = strip(true), has = Object.keys(pics).length > 0;
    const commit = (order, p, pid = o.id) => {
      const b = this._F.writeBatch(this._db);
      b.set(this._ref("orders", o.id), order);
      b.set(this._ref("track", o.id), { status: o.status, createdAt: o.createdAt, total: o.total });
      if (p) b.set(this._ref("pics", pid), { p });
      return b.commit();
    };
    if (!has) return commit(light);
    /* لو القواعد المنشورة أقدم من الكود: نجرّب الشكل القديم، وبعده الصورة جوه الطلب نفسه */
    const old = (e) => { if (e?.code !== "permission-denied") throw e; };
    try { return await commit(light, pics, this._picId(light)); } catch (e) { old(e); }
    try { return await commit(strip(false), pics); } catch (e) { old(e); }
    await commit({ ...o, items: o.items.map(({ picKey, ...i }) => i) });
  },
  /* الطلب بيكتبه الزبون، فالكود لازم يتأكد شكله قبل ما يتستخدم */
  _picId(o) { const k = (o?.items || []).find((i) => i.picKey)?.picKey; return typeof k === "string" && /^MF\d{6}-[a-f0-9]{32}$/.test(k) && k.startsWith(o.id + "-") ? k : o.id; },
  async getPics(id) { return (this._pics[id] ??= (await this._F.getDoc(this._ref("pics", this._picId(this.orders.find((x) => x.id === id) || { id })))).data()?.p || {}); },
  async getTrack(id) {
    if (this.mode === "local") { const o = stepNow(this._ls("orders").find((x) => x.id === id)); return o ? { status: o.status, createdAt: o.createdAt, total: o.total } : null; }
    const s = await this._F.getDoc(this._ref("track", id));
    return s.exists() ? stepNow(s.data()) : null;
  },

  _merge() { this.orders = [...new Map([...this._old, ...this._today, ...this._open]).values()].map(stepNow).sort((a, b) => b.createdAt - a.createdAt); },
  _cutoff() { const d = +this.all("settings").keepDays; return d > 0 ? Date.now() - d * 864e5 : 0; },
  /* الأدمن: الطلبات الجديدة بتظهر لوحدها من غير refresh */
  watchOrders(cb, onErr) {
    this._cb = cb;
    if (this.mode === "local") { this.orders = this._ls("orders").map(stepNow); return this.refreshCounts().then(cb); }
    const F = this._F, col = F.collection(this._db, "orders"), day = new Date().setHours(0, 0, 0, 0), ready = new Set();
    this._unwatch?.();
    this._open = new Map(); this._today = new Map(); this._old = new Map(); this._last = null; this.more = true;
    const sub = (key, q) => F.onSnapshot(q, (s) => {
      this[key] = new Map(s.docs.map((d) => [d.id, cleanOrder(d.data(), d.id)]));
      ready.add(key); if (ready.size < 2) return; // نستنى الاتنين عشان ما نعتبرش طلب قديم "جديد"
      if (key === "_open") s.docChanges().filter((c) => c.type === "removed").forEach((c) => this._settle(c.doc.id));
      this._merge(); cb(); this._countSoon();
    }, onErr);
    const subs = [sub("_open", F.query(col, F.where("status", "in", OPEN_STATUSES))), sub("_today", F.query(col, F.where("createdAt", ">=", day)))];
    this._unwatch = () => { subs.forEach((u) => u()); clearTimeout(this._ct); };
    this._olderBase = F.query(col, F.where("createdAt", "<", day), F.orderBy("createdAt", "desc"));
    this.loadOlder().then(cb, onErr);
  },
  /* طلب خرج من المفتوحة (خلص / اتلغى / اتمسح): هات آخر نسخة منه */
  async _settle(id) {
    try { const s = await this._F.getDoc(this._ref("orders", id)); s.exists() ? this._old.set(id, cleanOrder(s.data(), id)) : this._old.delete(id); this._merge(); this._cb?.(); }
    catch (e) { console.error(e); }
  },
  async loadOlder(n = 50) {
    if (!this.more) return;
    const F = this._F, s = await F.getDocs(F.query(this._olderBase, ...(this._last ? [F.startAfter(this._last)] : []), F.limit(n)));
    s.docs.forEach((d) => this._old.set(d.id, cleanOrder(d.data(), d.id)));
    this._last = s.docs.at(-1) || this._last; this.more = s.size === n;
    this._merge();
  },
  async loadAll() { while (this.more) await this.loadOlder(500); },
  _countSoon() { clearTimeout(this._ct); this._ct = setTimeout(() => this.refreshCounts().then(() => this._cb?.(), console.error), 500); },
  async refreshCounts() {
    const cut = this._cutoff(), closed = (o) => !OPEN_STATUSES.includes(o.status);
    if (this.mode === "local") {
      const n = (f) => this.orders.filter(f).length;
      this.counts = { done: n((o) => o.status === "delivered"), cancelled: n((o) => o.status === "cancelled"), old: n((o) => closed(o) && o.createdAt < cut) };
      return;
    }
    const F = this._F, col = F.collection(this._db, "orders"), cnt = async (...w) => (await F.getCountFromServer(F.query(col, F.where(...w)))).data().count;
    const [done, cancelled, before] = await Promise.all([cnt("status", "==", "delivered"), cnt("status", "==", "cancelled"), cut ? cnt("createdAt", "<", cut) : 0]);
    this.counts = { done, cancelled, old: Math.max(0, before - [...this._open.values()].filter((o) => o.createdAt < cut).length) };
  },
  /* طلبات خلصت أو اتلغت وأقدم من مدة الاحتفاظ. المفتوحة عمرها ما بتدخل هنا */
  async staleOrders() {
    const cut = this._cutoff(); if (!cut) return [];
    const rows = this.mode === "local" ? this.orders.filter((o) => o.createdAt < cut)
      : (await this._F.getDocs(this._F.query(this._F.collection(this._db, "orders"), this._F.where("createdAt", "<", cut)))).docs.map((d) => cleanOrder(d.data(), d.id));
    return rows.filter((o) => !OPEN_STATUSES.includes(o.status)).sort((a, b) => a.createdAt - b.createdAt);
  },
  async deleteOrders(list) {
    if (this.mode === "local") { const ids = new Set(list.map((o) => o.id)); this.orders = this.orders.filter((x) => !ids.has(x.id)); this._lsSet("orders", this.orders); return this.refreshCounts(); }
    for (let i = 0; i < list.length; i += 150) { // الدفعة أقصاها 500 عملية
      const part = list.slice(i, i + 150), b = this._F.writeBatch(this._db);
      part.forEach((o) => {
        b.delete(this._ref("orders", o.id)); b.delete(this._ref("track", o.id));
        if ((o.items || []).some((x) => x.hasPic)) b.delete(this._ref("pics", this._picId(o)));
      });
      await b.commit();
      part.forEach((o) => { this._old.delete(o.id); this._today.delete(o.id); this._open.delete(o.id); delete this._pics[o.id]; });
      this._merge();
    }
    await this.refreshCounts().catch(console.error);
  },
  async deleteOrder(id) { return this.deleteOrders([this.orders.find((x) => x.id === id) || { id }]); },
  async setOrderStatus(id, status) {
    const o = this.orders.find((x) => x.id === id);
    if (this.mode === "local") { if (o) o.status = status; this._lsSet("orders", this.orders); return this.refreshCounts(); }
    const before = this._old.get(id);
    if (o) this._old.set(id, { ...o, status });
    const b = this._F.writeBatch(this._db);
    b.update(this._ref("orders", id), { status });
    b.update(this._ref("track", id), { status });
    try { await b.commit(); } catch (e) { before ? this._old.set(id, before) : this._old.delete(id); this._merge(); throw e; }
    this._merge(); this._countSoon();
  },

  /* ---------- بيانات خاصة بالأدمن (مفاتيح Cloudinary) ---------- */
  async getPrivate(id) {
    if (this.mode === "local") return this._ls("private_" + id) || null;
    const s = await this._F.getDoc(this._ref("private", id));
    return s.exists() ? s.data() : null;
  },
  async setPrivate(id, data) {
    if (this.mode === "local") return this._lsSet("private_" + id, data);
    await this._F.setDoc(this._ref("private", id), data);
  },

  /* ---------- دخول الأدمن ---------- */
  isAdmin() { return this.mode === "local" ? sessionStorage.getItem("mofed_admin") === "1" : !!this.user; },
  async login(email, pass) {
    if (this.mode === "local") {
      if (pass !== SHOP.adminPass) throw new Error("wrong-password");
      return sessionStorage.setItem("mofed_admin", "1");
    }
    this.user = (await this._U.signInWithEmailAndPassword(this._auth, email, pass)).user;
  },
  async logout() {
    this._unwatch?.(); this._unwatch = null;
    if (this.mode === "local") return sessionStorage.removeItem("mofed_admin");
    await this._U.signOut(this._auth); this.user = null;
  },
  /* أول دخول للأدمن: يرفع البيانات المبدئية لو الكتالوج لسه مش موجود أو قديم */
  async seedIfMissing() { if (this.mode === "firebase" && this.catalogMissing) await this._saveCatalog(); },

  _ref(c, id) { return this._F.doc(this._db, c, id); },
  /* ---------- localStorage (وضع الديمو) ---------- */
  _ls(c) {
    try { const v = localStorage.getItem("mofed_" + c); if (v) return JSON.parse(v); } catch {}
    return c in SEED ? clone(SEED[c]) : null;
  },
  _lsSet(c, rows) { try { localStorage.setItem("mofed_" + c, JSON.stringify(rows)); } catch {} },
  reset() { [...Object.keys(SEED), "private_cloudinary"].forEach((c) => localStorage.removeItem("mofed_" + c)); CATALOG.forEach((c) => (this.cache[c] = clone(SEED[c] ?? []))); this.orders = []; this._apply(); }
};

/* الطلب بيكتبه الزبون: طلب شكله غلط (متبعت من بره الموقع) ما ينفعش يوقّع لوحة التحكم.
   ترتيب القطع بيفضل زي ما هو عشان الصور مربوطة برقم القطعة */
window.cleanOrder = (o, id) => {
  const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : 0), obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  return { ...obj(o), id, createdAt: Math.min(num(o?.createdAt), Date.now()), total: num(o?.total), shipping: num(o?.shipping), customer: obj(o?.customer),
    items: (Array.isArray(o?.items) ? o.items : []).map((i) => ({ ...obj(i), name: String(obj(i).name ?? "قطعة مش معروفة"), qty: num(i?.qty), unit: num(i?.unit) })) };
};

/* ---------- helpers shared by store + admin ---------- */
window.fmt = (n) => Number(n).toLocaleString("en-US") + " " + SHOP.currency;
window.uid = (p) => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 4);
window.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.maxQtyOf = (p) => Math.floor(+p?.max) > 0 ? Math.floor(+p.max) : Math.floor(+SHOP.maxQty) > 0 ? Math.floor(+SHOP.maxQty) : 5;
/* توحيد الحروف العربي عشان البحث: أ/إ/آ=ا، ة=ه، ى=ي، ومن غير تشكيل */
window.normAr = (s) => String(s ?? "").toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
window.nl2br = (s) => esc(s).replace(/\n/g, "<br>");
window.pImgs = (p) => (p.imgs && p.imgs.length ? p.imgs : p.img ? [p.img] : []);
/* صور Cloudinary: نطلب مقاس مناسب بدل الصورة الأصلية التقيلة */
window.imgUrl = (u, w) => (u && /res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(u) && w ? u.replace("/image/upload/", `/image/upload/f_auto,q_auto,c_limit,w_${w}/`) : u || "");
/* روابط كاملة لصورة المنتج ولتصميم الزبون (نفس الصفحة باختياراته) — للواتساب ولوحة التحكم */
/* ألوان خاصة بالمنتج نفسه (p.colors) ليها صورة لكل لون، وبتاخد مكان ألوان القسم */
window.pColors = (p) => (p?.colors?.length ? p.colors : null);
window.colorImg = (p, id) => { const u = pColors(p)?.find((c) => c.id === id)?.img; return u && pImgs(p).includes(u) ? u : pImgs(p)[0]; };
window.photoLink = (p, colorId) => { const u = p && colorImg(p, colorId); return u ? new URL(u, location.href).href : ""; };
window.DESIGN_KEYS = ["leather", "material", "stitch", "sole", "size", "initials"];
window.designLink = (i) => {
  const u = new URL("product.html", location.href); u.searchParams.set("id", i.pid);
  DESIGN_KEYS.forEach((k) => i[k] && u.searchParams.set(k, i[k]));
  return u.href;
};
/* لون أو خيط أو نوع جلد متاح في قسم معين؟ (not = الأقسام اللي مقفول فيها، فالقسم الجديد بياخد الكل) */
window.optIn = (x, cat) => x.on !== false && !(x.not || []).includes(cat);
/* نفس الفكرة على مستوى المنتج: p.hide = { materials: [ids], stitches: [ids] } المقفولة في المنتج ده بس، فالنوع الجديد بيظهر لوحده */
window.optFor = (k, x, p) => optIn(x, p.cat) && !(p.hide?.[k] || []).includes(x.id);
/* زيادة نوع الجلد: الخاصة بالمنتج (p.adds: {النوع: الزيادة}) لو متحددة، وإلا الزيادة العامة من الألوان والخامات */
window.matAdd = (p, id) => { const m = DB.all("materials").find((x) => x.id === id); return m ? +(p?.adds?.[id] ?? m.add) || 0 : 0; };
window.catShape = (p) => p.shape || DB.all("categories").find((c) => c.id === p.cat)?.shape || "none";

/* العرض الشغال على منتج معين (أكبر خصم) */
window.activeOffer = (p, offers) => {
  const now = Date.now();
  return (offers || DB.all("offers"))
    .filter((o) => o.on && o.ends > now && (o.target === "all" || o.target === p.id || o.target === p.cat))
    .sort((a, b) => b.percent - a.percent)[0] || null;
};
/* سعر المقاس (sizePrices: {المقاس: السعر})، ولو مالوش سعر خاص بياخد سعر المنتج */
window.sizePrice = (p, size) => +(size != null && p.sizePrices?.[size]) || p.price;
/* [أقل سعر، أعلى سعر] من غير العرض */
window.priceRange = (p) => { const a = p.sizes?.length ? p.sizes.map((s) => sizePrice(p, s)) : [p.price]; return [Math.min(...a), Math.max(...a)]; };
window.salePrice = (price, offer) => (offer ? Math.round(price * (1 - offer.percent / 100) / 5) * 5 : price);

window.STATUSES = [
  { id: "new", name: "طلب جديد", icon: "🆕" },
  { id: "confirmed", name: "تم تأكيد الطلب", icon: "✅" },
  { id: "preparing", name: "بيتم تجهيزه", icon: "🧵" },
  { id: "ready", name: "الأوردر جاهز", icon: "📦" },
  { id: "shipped", name: "اتشحن", icon: "🚚" },
  { id: "delivered", name: "تم التوصيل", icon: "🎉" },
  { id: "cancelled", name: "اتلغى", icon: "❌" }
];
/* خطوات الشغل بالترتيب (من غير الملغي)، ومجموعات الطلبات في لوحة التحكم */
window.STEPS = STATUSES.filter((s) => s.id !== "cancelled");
window.ORDER_GROUPS = [
  { id: "new", name: "جديدة", icon: "🆕", has: ["new"] },
  { id: "work", name: "بتتنفّذ", icon: "🧵", has: ["confirmed", "preparing", "ready", "shipped"] },
  { id: "done", name: "خلصت", icon: "🎉", has: ["delivered"] },
  { id: "cancelled", name: "ملغية", icon: "❌", has: ["cancelled"] }
];
window.OPEN_STATUSES = ORDER_GROUPS.filter((g) => g.id === "new" || g.id === "work").flatMap((g) => g.has).concat("cutting", "sewing");
/* مراحل قديمة اتدمجت في "بيتم تجهيزه": أي طلب متسجل بيها بيتقرا بالاسم الجديد */
window.stepNow = (o) => o && ["cutting", "sewing"].includes(o.status) ? { ...o, status: "preparing" } : o;
window.groupOf = (o) => ORDER_GROUPS.find((g) => g.has.includes(o.status)) || ORDER_GROUPS[0];

window.SOCIALS = {
  facebook: ["فيسبوك", '<path fill="currentColor" d="M14 22v-8h3l.5-3.5H14V8.3c0-1 .5-2 2-2h1.6V3.2S16.2 3 14.8 3C12 3 10.2 4.7 10.2 7.8v2.7H7V14h3.2v8z"/>'],
  instagram: ["إنستجرام", '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/>'],
  tiktok: ["تيك توك", '<path fill="none" stroke="currentColor" stroke-width="2.4" d="M13.5 2.5V16a4 4 0 1 1-4-4M13.5 2.5c.2 3.3 2.5 5.5 6 5.6"/>'],
  youtube: ["يوتيوب", '<rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M10 9v6l5-3z"/>'],
  x: ["X", '<path fill="currentColor" d="M4 3h4.5l4 5.6L17 3h3l-6 7.3L21 21h-4.5l-4.4-6.1L7 21H4l6.6-8z"/>'],
  whatsapp: ["واتساب", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 21l1.4-4.8A9 9 0 1 1 7.9 19.6z"/><path fill="currentColor" d="M8.7 7.3c.5-.4 1-.3 1.3.2l.8 1.5c.2.4.1.7-.2 1l-.6.7c.7 1.4 1.7 2.4 3.2 3.1l.8-.8c.3-.3.6-.3 1-.1l1.4.8c.5.3.6.8.2 1.3-.7.9-1.7 1.3-2.8 1-3-.8-5.2-3-6-5.8-.3-1.1 0-2.2.9-2.9z"/>'],
  link: ["رابط", '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>']
};
window.socialIcon = (t) => `<svg viewBox="0 0 24 24" aria-hidden="true">${(SOCIALS[t] || SOCIALS.link)[1]}</svg>`;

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

  if (shape === "case") return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}
    <rect x="128" y="18" width="144" height="252" rx="28" fill="${L}"/>
    <rect x="128" y="18" width="144" height="252" rx="28" fill="${tex}"/>
    <rect x="138" y="28" width="124" height="232" rx="21" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 4"/>
    <rect x="148" y="38" width="56" height="62" rx="14" fill="#000" opacity=".55"/>
    <circle cx="164" cy="56" r="9" fill="#222" stroke="#555"/><circle cx="188" cy="56" r="9" fill="#222" stroke="#555"/><circle cx="164" cy="82" r="9" fill="#222" stroke="#555"/>
    <path d="M136 250 L136 46" stroke="#fff" stroke-opacity=".12" stroke-width="6" stroke-linecap="round"/>
    ${initials(200, 210, 30)}</svg>`;

  if (shape === "keychain") return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">${defs}${shadow}
    <circle cx="200" cy="52" r="30" fill="none" stroke="#b9b4aa" stroke-width="7"/>
    <rect x="184" y="78" width="32" height="20" rx="4" fill="#a8a296"/>
    <path d="M150 96 H250 Q262 96 262 108 V214 Q262 260 200 270 Q138 260 138 214 V108 Q138 96 150 96Z" fill="${L}"/>
    <path d="M150 96 H250 Q262 96 262 108 V214 Q262 260 200 270 Q138 260 138 214 V108 Q138 96 150 96Z" fill="${tex}"/>
    <path d="M154 108 H246 Q250 108 250 112 V212 Q250 250 200 258 Q150 250 150 212 V112 Q150 108 154 108Z" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="200" cy="120" r="6" fill="#000" opacity=".35"/>
    ${initials(200, 200, 34)}</svg>`;

  if (shape !== "wallet") return "";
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

/* فقرة التعريف في آخر صفحة القسم (بتساعد جوجل). بتظهر لو القسم مالوش فقرة محفوظة من اللوحة،
   ولو الفقرة اتحفظت فاضية بتختفي */
SHOP.catAbout = (c) => {
  if (typeof c.about === "string") return c.about;
  if (c.id === "offers") return "عروض على الجلد الطبيعي من مفيد ستور: خصومات لفترة محدودة على منتجات جلد طبيعي هاند ميد من شغل إسكندرية. لو فيه عرض على الشنط أو المحافظ الجلد الطبيعي هتلاقيه هنا، والسعر قبل الخصم وبعده مكتوب على كل قطعة.";
  if (c.custom === false) return "";
  return {
    bag: "شنط جلد طبيعي هاند ميد من مفيد ستور في إسكندرية: شنطة يد، شنطة كروس وشنطة كتف، صناعة يدوية من أول القص لحد الخياطة.\nتقدر تشتري شنطة جلد طبيعي أونلاين، أو تطلب تفصيل شنطة جلد على ذوقك: اختار لون الجلد والخيط ونحفرلك اسمك. الشحن لكل محافظات مصر.",
    wallet: "محافظ جلد طبيعي صناعة يدوية في إسكندرية: محفظة رجالي جلد طبيعي، محفظة كروت، ومحفظة نقود صغيرة بسوستة.\nكل محفظة جلد هاند ميد ومتخيّطة يدوي، وبحفر الاسم بتبقى هدية رجالي مميزة. اطلب محفظتك أونلاين والشحن لكل محافظات مصر.\nHandmade Genuine Leather Wallet, made in Egypt.",
    case: "جراب موبايل جلد طبيعي صناعة يدوية بيتفصّل على موديل موبايلك. اختار لون الجلد والخيط، ونحفرلك اسمك أو حروفك.\nشغل جلد طبيعي هاند ميد من إسكندرية، والشحن لكل محافظات مصر.",
    keychain: "ميدالية مفاتيح جلد طبيعي صناعة يدوية، بحفر الاسم أو الحروف. هدية جلد طبيعي بسيطة وعملية من إسكندرية، والشحن لكل محافظات مصر."
  }[c.shape] || (c.id === "accessories" ? "إكسسوارات جلد طبيعي صناعة يدوية للرجالي والحريمي: ميدالية مفاتيح جلد هاند ميد وقطع صغيرة تنفع هدايا جلد طبيعي، وبحفر الاسم كمان.\nمشغولات جلدية يدوية من إسكندرية، والشحن لكل محافظات مصر.\nHandmade Leather Accessories & Leather Keychains, Egypt." : "");
};
