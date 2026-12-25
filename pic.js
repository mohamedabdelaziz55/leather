/* بيفتح صورة العميل من اللينك اللي في رسالة الواتساب: pic.html?k=MF123456-<كود سري>&n=0 */
(async () => {
  const box = document.getElementById("pv"), q = new URLSearchParams(location.search), cfg = window.FIREBASE_CONFIG;
  const k = q.get("k") || "", n = q.get("n") || "0", id = k.split("-")[0];
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const msg = (text, ...btns) => box.replaceChildren(el("h3", { textContent: text }), el("div", {}, ...btns));
  if (!cfg || !/^MF\d{6}-[a-f0-9]{32}$/.test(k) || !/^\d{1,2}$/.test(n)) return msg("اللينك مش مظبوط. افتحه من رسالة الواتساب نفسها.");
  const retry = el("button", { className: "btn", textContent: "جرّب تاني", onclick: () => location.reload() });
  try {
    const host = cfg.emulator ? `http://${location.hostname}:8080` : "https://firestore.googleapis.com";
    const r = await fetch(`${host}/v1/projects/${cfg.projectId}/databases/(default)/documents/pics/${k}?key=${cfg.apiKey}`);
    if (r.status === 404 || r.status === 403) return msg("الصورة لسه ما وصلتش أو الطلب اتمسح. استنى دقيقة وجرّب تاني.", retry, el("a", { className: "btn ghost", href: `admin.html?o=${id}`, textContent: "افتح الطلب في اللوحة" }));
    if (!r.ok) throw new Error(r.status);
    const src = (await r.json()).fields?.p?.mapValue?.fields?.[n]?.stringValue || "";
    if (!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src)) return msg("الصورة مش موجودة.", retry);
    box.replaceChildren(el("b", { textContent: `صورة العميل — طلب ${id}` }), el("img", { src, alt: "صورة العميل" }), el("div", {}, el("a", { className: "btn", href: src, download: `${id}-design.jpg`, textContent: "⬇ نزّل الصورة" })));
  } catch (e) { console.error(e); msg("مفيش نت أو حصلت مشكلة.", retry); }
})();
