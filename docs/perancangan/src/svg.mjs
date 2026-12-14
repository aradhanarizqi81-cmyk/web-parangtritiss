// Primitif SVG untuk diagram perancangan database.
 // Semua koordinat dalam satuan viewBox (1 satuan ~ 0.23 mm saat dicetak).

export const INK = "#1f2937";
export const LINE = "#4b5563";
export const MUTED = "#6b7280";
export const SOFT = "#9ca3af";
export const FILL = "#f8fafc";
export const FILL2 = "#eef2f7";
export const ACCENT = "#0f4c5c";

const n = (v) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

export const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const NARROW = new Set([..."iljtfrI.,:;!|()[]{}/\\'`\""]);
const WIDE = new Set([..."mwMW@%"]);

export function textWidth(s, size, bold = false) {
  let w = 0;
  for (const ch of String(s)) {
    let r;
    if (ch === " ") r = 0.27;
    else if (NARROW.has(ch)) r = 0.32;
    else if (WIDE.has(ch)) r = 0.82;
    else if (ch >= "A" && ch <= "Z") r = 0.66;
    else if (ch >= "0" && ch <= "9") r = 0.56;
    else if (ch === "_") r = 0.5;
    else r = 0.53;
    w += r * size * (bold ? 1.06 : 1);
  }
  return w;
}

export function wrapText(s, maxW, size, bold = false) {
  const words = String(s).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = "";
  for (const word of words) {
    const cand = cur ? `${cur} ${word}` : word;
    if (!cur || textWidth(cand, size, bold) <= maxW) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = word;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function clipRayRect(cx, cy, dx, dy, w, h) {
  const hw = w / 2;
  const hh = h / 2;
  const tx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const ty = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty);
  return { x: cx + dx * t, y: cy + dy * t };
}

export function clipRayEllipse(cx, cy, dx, dy, rx, ry) {
  const t = 1 / Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
  return { x: cx + dx * t, y: cy + dy * t };
}

export function clipRayDiamond(cx, cy, dx, dy, w, h) {
  const t = 1 / (Math.abs(dx) / (w / 2) + Math.abs(dy) / (h / 2));
  return { x: cx + dx * t, y: cy + dy * t };
}

export class Canvas {
  constructor(w, h, { bg = "#ffffff" } = {}) {
    this.w = w;
    this.h = h;
    this.bg = bg;
    this.parts = [];
    this.markers = new Set();
    this.nodes = [];
    this.edges = [];
    this.texts = [];
  }

  addNode(node) {
    const id = node.id ?? `n${this.nodes.length + 1}`;
    this.nodes.push({ ...node, id });
    return id;
  }

  addEdge(points, from, to) {
    this.edges.push({ points, from, to });
  }

  raw(html) {
    this.parts.push(html);
    return this;
  }

  rect(x, y, w, h, o = {}) {
    const { rx = 0, fill = "#ffffff", stroke = INK, sw = 1.2, dash = "", opacity = 1 } = o;
    this.raw(
      `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${
        dash ? ` stroke-dasharray="${dash}"` : ""
      } opacity="${opacity}"/>`
    );
    return this;
  }

  ellipse(cx, cy, rx, ry, o = {}) {
    const { fill = "#ffffff", stroke = SOFT, sw = 1.1, dash = "" } = o;
    this.raw(
      `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${
        dash ? ` stroke-dasharray="${dash}"` : ""
      }/>`
    );
    return this;
  }

  diamond(cx, cy, w, h, o = {}) {
    const { fill = FILL2, stroke = INK, sw = 1.2 } = o;
    const pts = [
      [cx, cy - h / 2],
      [cx + w / 2, cy],
      [cx, cy + h / 2],
      [cx - w / 2, cy],
    ]
      .map(([x, y]) => `${n(x)},${n(y)}`)
      .join(" ");
    this.raw(`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
    return this;
  }

  polygon(points, o = {}) {
    const { fill = "#ffffff", stroke = INK, sw = 1.2 } = o;
    const pts = points.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
    this.raw(`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
    return this;
  }

  path(d, o = {}) {
    const { fill = "none", stroke = LINE, sw = 1.2, dash = "", arrow = false, color = LINE } = o;
    if (arrow) this.markers.add(color);
    this.raw(
      `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${
        dash ? ` stroke-dasharray="${dash}"` : ""
      }${arrow ? ` marker-end="url(#ah-${color.replace("#", "")})"` : ""}/>`
    );
    return this;
  }

  line(x1, y1, x2, y2, o = {}) {
    const { stroke = LINE, sw = 1.1, dash = "", arrow = false, color = LINE } = o;
    if (arrow) this.markers.add(color);
    this.raw(
      `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${stroke}" stroke-width="${sw}"${
        dash ? ` stroke-dasharray="${dash}"` : ""
      }${arrow ? ` marker-end="url(#ah-${color.replace("#", "")})"` : ""}/>`
    );
    return this;
  }

  text(x, y, s, o = {}) {
    const {
      size = 13,
      anchor = "start",
      weight = 400,
      color = INK,
      italic = false,
      family = "Arial, Helvetica, sans-serif",
      ls = 0,
      halo = false,
      underline = false,
    } = o;
    const tw = textWidth(s, size, weight >= 600);
    const x0 = anchor === "middle" ? x - tw / 2 : anchor === "end" ? x - tw : x;
    this.texts.push({ s: String(s), x: x0, y: y - size * 0.82, w: tw, h: size * 1.02 });
    this.raw(
      `<text x="${n(x0)}" y="${n(y - size * 0.82)}" font-family="${family}" font-size="${n(size)}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${
        italic ? ' font-style="italic"' : ""
      }${underline ? ' text-decoration="underline"' : ""}${ls ? ` letter-spacing="${ls}"` : ""}${
        halo ? ' stroke="#ffffff" stroke-width="4" paint-order="stroke"' : ""
      }>${esc(s)}</text>`
    );
    return this;
  }

  // Blok teks vertikal-centris; y adalah titik tengah blok.
  block(cx, cy, lines, o = {}) {    const { size = 13, lh = 16, anchor = "middle", weight = 400, color = INK, italic = false, halo = false } = o;
    const arr = Array.isArray(lines) ? lines : [lines];
    const total = arr.length * lh;
    const start = cy - total / 2 + lh / 2 + size * 0.34;
    const widest = Math.max(...arr.map((l) => textWidth(l, size, weight >= 600)));
    const x0 = anchor === "middle" ? cx - widest / 2 : anchor === "end" ? cx - widest : cx;
    for (let i = 0; i < arr.length; i++) {
      const line = arr[i];
      const y = cy - total / 2 + lh / 2 + i * lh;
      this.texts.push({ s: line, x: x0, y: y - size * 0.82, w: textWidth(line, size, weight >= 600), h: size * 1.02 });
      this.raw(
        `<text x="${n(x0)}" y="${n(y - size * 0.82)}" font-family="Arial, Helvetica, sans-serif" font-size="${n(size)}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${
          italic ? ' font-style="italic"' : ""
        }${halo ? ' stroke="#ffffff" stroke-width="4" paint-order="stroke"' : ""}>${esc(line)}</text>`
      );
    }
  }

  toString() {
    const defs = [...this.markers]
      .map(
        (color) =>
          `<marker id="ah-${color.replace("#", "")}" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L8,3 z" fill="${color}"/></marker>`
      )
      .join("");
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}">` +
      `<rect x="0" y="0" width="${this.w}" height="${this.h}" fill="${this.bg}"/>` +
      (defs ? `<defs>${defs}</defs>` : "") +
      this.parts.join("") +
      `</svg>`
    );
  }
}
export function port(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
export function validate(canvas) {
  const issues = [];
  for (let i = 0; i < canvas.nodes.length; i++) {
    for (let j = i + 1; j < canvas.nodes.length; j++) {
      const a = canvas.nodes[i];
      const b = canvas.nodes[j];
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (w > 0 && h > 0) {
        issues.push({ type: "overlap", nodeA: a.id, nodeB: b.id, x: w, y: h });
      }
    }
  }
  for (const t of canvas.texts) {
    if (t.x < -1 || t.y < -1 || t.x + t.w > canvas.w + 1 || t.y + t.h > canvas.h + 1) {
      issues.push({ type: "text-clip", text: t.s, x: t.x, y: t.y, w: t.w, h: t.h });
    }
  }
  return issues;
}
