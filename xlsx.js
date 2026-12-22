/* =========================================================
   ملفات Excel (xlsx) من غير مكتبات خارجية — لوحة التحكم بس
   كل النصوص بتتكتب كنص عادي: رقم الموبايل بيفضل بالصفر، ومفيش حاجة بتتنفذ كمعادلة.
   ========================================================= */
(() => {
  const xml = (s) => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const colName = (i) => (i >= 26 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + (i % 26));
  const serial = (t) => (t - new Date(t).getTimezoneOffset() * 6e4) / 864e5 + 25569;

  /* ---------- zip (من غير ضغط) ---------- */
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const rec = (len, fields) => { const v = new DataView(new ArrayBuffer(len)); fields.forEach(([o, n, x]) => (n === 4 ? v.setUint32(o, x, true) : v.setUint16(o, x, true))); return new Uint8Array(v.buffer); };
    for (const [name, text] of files) {
      const n = enc.encode(name), d = enc.encode(text), c = crc(d);
      parts.push(rec(30, [[0, 4, 0x04034b50], [4, 2, 20], [6, 2, 0x800], [12, 2, 0x21], [14, 4, c], [18, 4, d.length], [22, 4, d.length], [26, 2, n.length]]), n, d);
      dir.push(rec(46, [[0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [8, 2, 0x800], [14, 2, 0x21], [16, 4, c], [20, 4, d.length], [24, 4, d.length], [28, 2, n.length], [42, 4, at]]), n);
      at += 30 + n.length + d.length;
    }
    const size = dir.reduce((a, b) => a + b.length, 0);
    const all = [...parts, ...dir, rec(22, [[0, 4, 0x06054b50], [8, 2, files.length], [10, 2, files.length], [12, 4, size], [16, 4, at]])];
    const out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0;
    all.forEach((b) => { out.set(b, p); p += b.length; });
    return out;
  }

  /* ---------- الورقة ----------
     cols: [{ h: العنوان, w: العرض, t: "text" | "num" | "money" | "date" }]
     foot: صف الإجمالي (اختياري) */
  const STYLE = { text: 1, num: 2, money: 3, date: 4 }, FOOT = 5, FOOT_MONEY = 6, HEAD = 7;
  window.makeXlsx = (title, cols, rows, foot) => {
    const cell = (v, c, r, s) => {
      const ref = colName(c) + r;
      return v == null || v === "" ? `<c r="${ref}" s="${s}"/>` : typeof v === "number" ? `<c r="${ref}" s="${s}"><v>${v}</v></c>` : `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    };
    const val = (v, t) => t === "date" ? (v ? serial(v) : "") : t === "text" ? String(v ?? "") : +v || 0;
    const body = rows.map((row, i) => {
      const lines = Math.max(1, ...row.map((v, c) => cols[c].t === "text" ? String(v ?? "").split("\n").reduce((a, l) => a + Math.max(1, Math.ceil(l.length / (cols[c].w * 1.05))), 0) : 1));
      return `<row r="${i + 2}" ht="${Math.min(400, lines * 17 + 7)}" customHeight="1">${row.map((v, c) => cell(val(v, cols[c].t), c, i + 2, STYLE[cols[c].t])).join("")}</row>`;
    });
    const last = colName(cols.length - 1), n = rows.length + 2;
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      + `<cols>${cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.w}" customWidth="1"/>`).join("")}</cols><sheetData>`
      + `<row r="1" ht="26" customHeight="1">${cols.map((c, i) => cell(c.h, i, 1, HEAD)).join("")}</row>${body.join("")}`
      + (foot ? `<row r="${n}" ht="26" customHeight="1">${cols.map((_, i) => cell(foot[i], i, n, typeof foot[i] === "number" ? FOOT_MONEY : FOOT)).join("")}</row>` : "")
      + `</sheetData>${rows.length ? `<autoFilter ref="A1:${last}${rows.length + 1}"/>` : ""}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/></worksheet>`;
    const xf = (num, font, fill, h) => `<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="center" wrapText="1" readingOrder="2"/></xf>`;
    const side = (s) => `<${s} style="thin"><color rgb="FFE3D8C8"/></${s}>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0&quot; ج.م&quot;"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts>`
      + `<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FF4A2C1A"/><name val="Calibri"/></font></fonts>`
      + `<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF4A2C1A"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3E9DA"/></patternFill></fill></fills>`
      + `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${["left", "right", "top", "bottom"].map(side).join("")}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
      + `<cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(49, 0, 0, "right")}${xf(1, 0, 0, "center")}${xf(164, 0, 0, "center")}${xf(165, 0, 0, "center")}${xf(49, 2, 3, "right")}${xf(164, 2, 3, "center")}${xf(49, 1, 2, "center")}</cellXfs></styleSheet>`;
    const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", P = "http://schemas.openxmlformats.org/package/2006", H = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`, M = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
    return zip([
      ["[Content_Types].xml", `${H}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${M}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}styles+xml"/></Types>`],
      ["_rels/.rels", `${H}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="${xml(title)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${H}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", styles],
      ["xl/worksheets/sheet1.xml", sheet]
    ]);
  };

  /* ---------- الملفات اللي لوحة التحكم بتنزّلها ---------- */
  window.ordersXlsx = (list) => {
    const sold = list.filter((o) => o.status !== "cancelled"), sum = (k) => sold.reduce((a, o) => a + (+o[k] || 0), 0);
    return makeXlsx("الطلبات", [
      { h: "رقم الطلب", w: 13, t: "text" }, { h: "التاريخ", w: 13, t: "date" }, { h: "الحالة", w: 12, t: "text" }, { h: "الاسم", w: 20, t: "text" }, { h: "الموبايل", w: 15, t: "text" },
      { h: "المحافظة", w: 14, t: "text" }, { h: "العنوان", w: 30, t: "text" }, { h: "المنتجات", w: 52, t: "text" }, { h: "الدفع", w: 17, t: "text" }, { h: "الشحن", w: 12, t: "money" }, { h: "الإجمالي", w: 14, t: "money" }
    ], list.map((o) => [o.id, o.createdAt, STATUSES.find((s) => s.id === o.status)?.name, o.customer?.name, o.customer?.phone, o.customer?.city, o.customer?.addr,
      (o.items || []).map((i) => `${i.qty}× ${i.name}${i.desc ? ` (${i.desc})` : ""}${i.note ? " — ملاحظة: " + i.note : ""}`).join("\n"), o.pay, o.shipping, o.total]),
    ["الإجمالي", "", "", `${sold.length} طلب من غير الملغي`, "", "", "", "", "", sum("shipping"), sum("total")]);
  };
  window.customersXlsx = (list) => makeXlsx("العملاء", [
    { h: "الاسم", w: 22, t: "text" }, { h: "الموبايل", w: 15, t: "text" }, { h: "المحافظة", w: 14, t: "text" }, { h: "العنوان", w: 36, t: "text" }, { h: "عدد الطلبات", w: 13, t: "num" }, { h: "إجمالي المشتريات", w: 18, t: "money" }, { h: "أول طلب", w: 13, t: "date" }, { h: "آخر طلب", w: 13, t: "date" }
  ], list.map((c) => [c.name, c.phone, c.city, c.addr, c.orders, c.total, c.first, c.last]));
})();
