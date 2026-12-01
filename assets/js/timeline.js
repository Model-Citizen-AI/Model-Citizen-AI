// Open AI timeline on the About page, ported from Mike Turquette's About page
// mockup (Nov 2026). Draws the legend and the compact strip from the JSON that
// the timeline shortcode embeds (data/timeline.yaml). The full list is
// rendered by Hugo, so the page still works without JavaScript.
(() => {
  "use strict";
  const root = document.querySelector(".tl");
  const viz = root && root.querySelector("[data-tl-strip]");
  const dataEl = root && root.querySelector("[data-tl-data]");
  if (!viz || !dataEl) return;

  const D = JSON.parse(dataEl.textContent);
  const GROUPS = D.groups;
  const NOTES = D.notes || {};
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // "YYYY-MM-DD", or "YYYY-MM" (drawn mid-month) or "YYYY" (drawn mid-year).
  function parseDate(s) {
    const [y, m, d] = s.split("-").map(Number);
    if (!m) return { t: y + 0.5, when: String(y) };
    return { t: y + (m - 1 + (d ? (d - 0.5) / 31 : 0.5)) / 12, when: (d ? d + " " : "") + MON[m - 1] + " " + y };
  }

  const ITEMS = D.entries.map((e, i) => {
    const date = String(e.date);
    return {
      g: e.group, year: Number(date.slice(0, 4)), name: e.name, desc: e.desc,
      lic: e.license || "", flags: e.flags || [], label: e.label, key: i, ...parseDate(date)
    };
  });

  // ---------- Time scale ----------
  // Three linear segments, each wider per year than the last: decades before
  // YEARS_FROM, years until MONTHS_FROM, then months up to the latest entry,
  // where the axis ends.
  const YEARS_FROM = 2010, MONTHS_FROM = 2023;
  const T_END = Math.max(...ITEMS.map(i => i.t));
  function makeScale(times, L, R) {
    const xEnd = R;
    const t0 = Math.floor(Math.min(...times));
    const early = t0 < 1995 ? .16 : .13, mid = .35;
    const parts = [[t0, YEARS_FROM, early, "decade"], [YEARS_FROM, MONTHS_FROM, mid, "year"], [MONTHS_FROM, T_END, 1 - early - mid, "month"]];
    const w = xEnd - L; let px = L;
    const segs = parts.map(([a, b, f, unit]) => { const s = { a, b, unit, px0: px, px1: px + f * w }; px = s.px1; return s; });
    const segOf = t => segs.find(s => t <= s.b) || segs[segs.length - 1];
    const x = t => { const s = segOf(t); return s.px0 + (clamp(t, s.a, s.b) - s.a) * (s.px1 - s.px0) / (s.b - s.a); };
    return { segs, x, xEnd, L, R };
  }
  // Stack marks that would overlap: each mark takes the lowest level where it clears its neighbours.
  function stackLevels(list, x, minD) {
    const last = [];
    list.slice().sort((a, b) => a.t - b.t).forEach(it => {
      const cx = x(it.t); let k = 0;
      while (last[k] !== undefined && cx - last[k] < minD) k++;
      last[k] = cx; it._k = k; it._x = cx;
    });
    return last.length;
  }
  // Dotted guides behind the marks where the scale changes speed.
  function guidesSVG(sc, top, bottom) {
    let s = "";
    for (const g of sc.segs.slice(1)) s += `<line x1="${g.px0}" x2="${g.px0}" y1="${top}" y2="${bottom}" stroke="var(--muted)" stroke-dasharray="2 3" opacity=".45"/>`;
    return s;
  }
  // The axis line, its ticks and year labels. Returns { svg, h } where h is the height used below y.
  function axisSVG(sc, y) {
    let s = "", lastR = -1e9;
    const tick = (x, h, op = .9) => `<line x1="${x}" x2="${x}" y1="${y - h}" y2="${y + h}" stroke="var(--muted)" stroke-width="1" opacity="${op}"/>`;
    const label = (x, str, anchor = "middle") => {
      const w = str.length * 6.7, left = anchor === "start" ? x : x - w / 2;
      if (left < lastR + 5 || left + w > sc.xEnd + 4) return "";
      lastR = left + w;
      return `<text class="yr" x="${x}" y="${y + 17}" text-anchor="${anchor}">${str}</text>`;
    };
    for (const g of sc.segs) {
      s += `<line x1="${g.px0}" x2="${g.px1}" y1="${y}" y2="${y}" stroke="var(--muted)" stroke-width="1"/>`;
      const ppy = (g.px1 - g.px0) / (g.b - g.a);
      if (g.unit === "decade") {
        s += tick(g.px0, 4);
        s += label(g.px0, String(g.a), "start");
        for (let yr = Math.ceil((g.a + 1) / 10) * 10; yr < g.b; yr += 10) { s += tick(sc.x(yr), 4); s += label(sc.x(yr), String(yr)); }
      } else if (g.unit === "year") {
        const step = ppy >= 30 ? 1 : ppy >= 15 ? 2 : ppy >= 6.5 ? 5 : 10;
        for (let yr = g.a; yr <= g.b; yr++) s += tick(sc.x(yr), yr % 5 === 0 || yr === g.a ? 4 : 2.5, yr % 5 === 0 || yr === g.a ? .9 : .5);
        for (let yr = g.a; yr < g.b; yr++) if (yr % step === 0) s += label(sc.x(yr + .5), String(yr));
      } else {
        // The last year is cut short at T_END: only its elapsed months get ticks,
        // and its label sits in the middle of the part that is drawn.
        for (let yr = g.a; yr < g.b; yr++) for (let m = 0; m < 12 && yr + m / 12 <= g.b; m++) s += tick(sc.x(yr + m / 12), m === 0 ? 4 : m % 3 === 0 ? 2.5 : 1.5, m === 0 ? .9 : .5);
        for (let yr = g.a; yr < g.b; yr++) s += label(sc.x((yr + Math.min(yr + 1, g.b)) / 2), String(yr));
      }
    }
    return { svg: s, h: 22 };
  }

  // ---------- Helpers ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ctx = document.createElement("canvas").getContext("2d");
  const textW = (s, size = 12, weight = 600) => { ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; return ctx.measureText(s).width; };
  const colorVar = g => `var(--c${g})`;

  function shapeSVG(item, cx, cy, r) {
    const c = colorVar(item.g);
    const hollow = item.flags.includes("ow");
    const fill = hollow ? "var(--bg)" : c;
    const sw = hollow ? 2 : 0;
    const rr = hollow ? r - 1 : r;
    const shape = GROUPS[item.g].shape;
    if (shape === "circle") return `<circle class="mk" cx="${cx}" cy="${cy}" r="${rr}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
    if (shape === "square") { const s = rr * 1.75; return `<rect class="mk" x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" rx="1.5" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`; }
    const d = rr * 1.25;
    return `<path class="mk" d="M${cx} ${cy - d}L${cx + d} ${cy}L${cx} ${cy + d}L${cx - d} ${cy}Z" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
  }
  function pointSVG(item, cx, cy, r, hitW, hitH, idx) {
    const label = `${item.when}, ${item.name}, ${GROUPS[item.g].name}`;
    return `<g class="pt" tabindex="-1" role="button" data-idx="${idx}" aria-label="${esc(label)}">` +
      `<rect x="${cx - hitW / 2}" y="${cy - hitH / 2}" width="${hitW}" height="${hitH}" fill="transparent"/>` +
      shapeSVG(item, cx, cy, r) +
      `<circle class="ring" cx="${cx}" cy="${cy}" r="${r + 3.5}"/></g>`;
  }
  function legendSVG(g, flag) {
    const it = { g, flags: flag ? [flag] : [] };
    return `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">${shapeSVG(it, 7, 7, 5.5)}</svg>`;
  }
  // Place labels into rows so none overlap. labels: [{x, w, h, ...}] -> adds .row and .left
  function placeRows(labels, minX, maxX, gap = 8) {
    // A label must not overlap a label in its own rows, must not sit on the leader line of a
    // label in a farther row, and its own leader must not cross a label in a nearer row.
    // A label may span several rows (L.h, default 1) when its text wraps.
    const placed = [];
    // Labels in the left half hang to the right of their leader; labels in the right half end at it.
    // Each half is placed from the middle outward so every leader passes beside the labels nearer the axis.
    const mid = (minX + maxX) / 2;
    const leftHalf = labels.filter(L => L.x < mid).sort((a, b) => b.x - a.x);
    const rightHalf = labels.filter(L => L.x >= mid).sort((a, b) => a.x - b.x);
    for (const L of [...leftHalf, ...rightHalf]) {
      L.h = L.h || 1;
      L.left = L.x < mid ? clamp(L.x - 4, minX, maxX - L.w) : clamp(L.x + 4 - L.w, minX, maxX - L.w);
      const right = L.left + L.w;
      const hits = (P, r) => {
        const pTop = P.row, pBot = P.row + P.h - 1, lTop = r, lBot = r + L.h - 1;
        return (pTop <= lBot && lTop <= pBot && P.left < right + gap && L.left < P.left + P.w + gap) ||
          (pBot < lTop && L.x > P.left - 3 && L.x < P.left + P.w + 3) ||
          (pTop > lBot && P.x > L.left - 3 && P.x < right + 3);
      };
      let r = 0;
      while (r < 14 && placed.some(P => hits(P, r))) r++;
      if (r >= 14) { r = 0; while (placed.some(P => P.row <= r + L.h - 1 && r <= P.row + P.h - 1 && P.left < right + gap && L.left < P.left + P.w + gap)) r++; }
      L.row = r;
      placed.push(L);
    }
    return placed.length ? Math.max(...placed.map(P => P.row + P.h)) : 0;
  }
  // Break a label into lines no wider than maxW.
  function wrapLabel(text, fs, maxW, weight = 600) {
    const words = text.split(" "), lines = [];
    let cur = "";
    for (const w of words) { const t = cur ? cur + " " + w : w; if (cur && textW(t, fs, weight) > maxW) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    return lines;
  }

  // ---------- Card / interaction ----------
  // Set by bindPoints on each render; the document click handler below uses it
  // so a click outside the strip also clears the pinned point.
  let hideCard = () => {};
  function bindPoints(items) {
    let card = viz.querySelector(".tl-card");
    if (!card) { card = document.createElement("div"); card.className = "tl-card"; card.hidden = true; card.setAttribute("role", "status"); viz.appendChild(card); }
    const pts = [...viz.querySelectorAll(".pt")];
    const labs = [...viz.querySelectorAll(".lab")];
    let pinned = null;
    const order = pts.slice().sort((a, b) => a.getBBox().x - b.getBBox().x || a.getBBox().y - b.getBBox().y);
    if (order.length) order[0].tabIndex = 0;
    // "from" is what the pointer is on: the point itself (card above or below
    // the mark) or its label under the axis (card hangs from the label's
    // bottom-left corner, so it never covers the label).
    function show(el, from = el) {
      const it = items[+el.dataset.idx];
      pts.forEach(p => p.classList.toggle("on", p === el));
      labs.forEach(l => l.classList.toggle("on", l.dataset.idx === el.dataset.idx));
      const chips = [];
      if (it.lic) chips.push(`<span class="chip">${esc(it.lic)}</span>`);
      if (it.flags.includes("ow")) chips.push(`<span class="chip">Open weights</span>`);
      const notes = it.flags.filter(f => NOTES[f]).map(f => `<div class="desc" style="font-size:12.5px">${esc(NOTES[f])}</div>`).join("");
      card.innerHTML = `<div class="meta"><span>${esc(it.when)} · ${esc(GROUPS[it.g].long)}</span></div>` +
        `<div class="name">${esc(it.name)}</div><div class="desc">${esc(it.desc)}</div>` +
        (chips.length ? `<div class="chips">${chips.join("")}</div>` : "") + notes;
      card.hidden = false;
      const vr = viz.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
      if (from !== el) {
        const tr = [...from.querySelectorAll("text")].map(t => t.getBoundingClientRect());
        const left = Math.min(...tr.map(r => r.left)), bottom = Math.max(...tr.map(r => r.bottom));
        card.style.left = clamp(left - vr.left, 0, vr.width - cw) + "px";
        card.style.top = bottom - vr.top + 6 + "px";
        return;
      }
      const er = el.querySelector(".mk").getBoundingClientRect();
      const cx = er.left - vr.left + er.width / 2;
      card.style.left = clamp(cx - cw / 2, 0, vr.width - cw) + "px";
      let top = er.top - vr.top - ch - 12;
      if (top < -vr.top + 8 && er.bottom - vr.top + ch + 12 < vr.height + 200) top = er.bottom - vr.top + 12;
      card.style.top = top + "px";
    }
    function hide() { card.hidden = true; pts.forEach(p => p.classList.remove("on")); labs.forEach(l => l.classList.remove("on")); pinned = null; }
    hideCard = hide;
    // Mouse hover previews the card; a click pins it. "target" is the element
    // under the pointer, "el" the point whose card it opens.
    function bindHover(target, el) {
      target.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !pinned) show(el, target); });
      target.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && !pinned) hide(); });
      target.addEventListener("click", e => { e.stopPropagation(); if (pinned === el) { hide(); return; } show(el, target); pinned = el; });
    }
    labs.forEach(lab => { const el = pts.find(p => p.dataset.idx === lab.dataset.idx); if (el) bindHover(lab, el); });
    pts.forEach(el => {
      bindHover(el, el);
      el.addEventListener("focus", () => { order.forEach(p => p.tabIndex = -1); el.tabIndex = 0; show(el); });
      el.addEventListener("blur", () => { if (pinned !== el) hide(); });
      el.addEventListener("keydown", e => {
        const i = order.indexOf(el);
        let j = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") j = Math.min(order.length - 1, i + 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = Math.max(0, i - 1);
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = order.length - 1;
        else if (e.key === "Escape") { hide(); return; }
        else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(el); pinned = el; return; }
        if (j !== null) { e.preventDefault(); pinned = null; order[j].focus(); }
      });
    });
  }
  document.addEventListener("click", e => { if (!viz.contains(e.target)) hideCard(); });

  // ---------- Compact strip ----------
  // Entries with a "label" are printed under the axis; every other entry is an
  // unlabelled mark with a hover card.
  function renderStrip() {
    const W = viz.clientWidth; if (!W) return;
    const narrow = W < 560;
    const L = 4, R = W - 6; // the last entry sits on R; leave room for a diamond's half-width
    const all = ITEMS;
    const sc = makeScale(all.map(i => i.t), L, R);
    const r = narrow ? 2.6 : 4, pitch = 2 * r + 1.5, minD = 2 * r + 1;
    const maxStack = stackLevels(all, sc.x, minD);
    const items = [];
    const axisY = 8 + maxStack * pitch + 4;
    all.forEach(it => { it._cx = it._x; it._cy = axisY - 3 - pitch * (it._k + 0.5); items.push(it); });
    const fs = narrow ? 10.5 : 11.5;
    const ax = axisSVG(sc, axisY);
    const labels = all.filter(it => it.label).map(it => {
      const lines = wrapLabel(it.label, fs, narrow ? Math.min(220, W * 0.62) : 300);
      return { it, x: it._cx, lines, h: lines.length, w: Math.max(...lines.map(l => textW(l, fs))) };
    });
    const rows = placeRows(labels, 0, W, 10);
    const rowH = fs + 5;
    const labTop = axisY + ax.h;
    const H = labTop + rows * rowH + 4;
    let s = guidesSVG(sc, 0, axisY - 1);
    s += ax.svg;
    for (const Lb of labels) {
      const ly = labTop + (Lb.row + 1) * rowH - 4;
      // Hovering or clicking a label acts on its point (see bindPoints); the
      // transparent rect gives the text a solid hit area. Screen readers get
      // the entry from the point itself.
      s += `<g class="lab" data-idx="${items.indexOf(Lb.it)}" aria-hidden="true">`;
      s += `<rect x="${Lb.left - 3}" y="${ly - fs - 1}" width="${Lb.w + 6}" height="${(Lb.lines.length - 1) * rowH + fs + 5}" fill="transparent"/>`;
      // the leader skips the band of year labels so it never runs through them
      s += `<line x1="${Lb.x}" x2="${Lb.x}" y1="${axisY + 1}" y2="${axisY + 5}" stroke="var(--muted)" opacity=".6"/>`;
      s += `<line x1="${Lb.x}" x2="${Lb.x}" y1="${axisY + ax.h - 3}" y2="${ly - fs + 1}" stroke="var(--muted)" opacity=".6"/>`;
      Lb.lines.forEach((ln, i) => {
        s += `<text class="lbl" x="${Lb.left}" y="${ly + i * rowH}" style="font-size:${fs}px">${esc(ln)}</text>`;
      });
      s += `</g>`;
    }
    const pts = items.map((it, i) => pointSVG(it, it._cx, it._cy, r, 2 * r + 1, pitch, i)).join("");
    const first = Math.min(...all.map(i => i.year)), last = Math.max(...all.map(i => i.year));
    viz.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="group" aria-label="Compact strip of ${all.length} open AI milestones, ${first} to ${last}, on a scale that widens toward today. Use the arrow keys to move between entries, Enter to open one, and Escape to close it.">${s}${pts}</svg>`;
    bindPoints(items);
  }

  root.querySelector("[data-tl-legend]").innerHTML =
    Object.keys(GROUPS).map(g => `<span>${legendSVG(g)}${esc(GROUPS[g].long)}</span>`).join("") +
    `<span>${legendSVG("B", "ow")}Open weights with use restrictions</span>`;

  let lastW = 0, timer;
  const draw = () => { const w = viz.clientWidth; if (!w || w === lastW) return; lastW = w; renderStrip(); };
  draw();
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(draw, 60); }).observe(viz);
})();
