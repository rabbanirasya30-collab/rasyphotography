// Generates local, offline-safe placeholder "photographs" as SVG into public/images.
// Replace any of these with your own photos (keep the same filename or edit src/data/*.ts).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images');
mkdirSync(OUT, { recursive: true });

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

function wrap(id, w, h, defs, body, grain = 0.5) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">
<defs>
${defs}
<filter id="grain-${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 ${grain * 0.35}"/></feComponentTransfer></filter>
<radialGradient id="vig-${id}" cx="50%" cy="50%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.55"/></radialGradient>
</defs>
${body}
<rect width="${w}" height="${h}" fill="url(#vig-${id})"/>
<rect width="${w}" height="${h}" filter="url(#grain-${id})" opacity="0.9"/>
</svg>`;
}

function lg(id, c1, c2, c3) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/>${c3 ? `<stop offset="0.55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/>` : `<stop offset="1" stop-color="${c2}"/>`}</linearGradient>`;
}

const scenes = {
  portrait({ id, w, h, p, r }) {
    const cx = w * (0.45 + r() * 0.1), headY = h * 0.38, hr = w * 0.17;
    const defs = `<radialGradient id="bg-${id}" cx="${f(30 + r() * 40)}%" cy="35%" r="80%"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></radialGradient>
<radialGradient id="skin-${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[3]}"/></radialGradient>
<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.02)}"/></filter>`;
    const body = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<circle cx="${f(w * 0.85)}" cy="${f(h * 0.2)}" r="${f(w * 0.3)}" fill="${p[2]}" opacity="0.18" filter="url(#blur-${id})"/>
<path d="M ${f(cx - w * 0.42)} ${h} C ${f(cx - w * 0.4)} ${f(h * 0.7)}, ${f(cx - w * 0.2)} ${f(h * 0.62)}, ${f(cx)} ${f(h * 0.6)} C ${f(cx + w * 0.2)} ${f(h * 0.62)}, ${f(cx + w * 0.4)} ${f(h * 0.7)}, ${f(cx + w * 0.42)} ${h} Z" fill="${p[4]}"/>
<rect x="${f(cx - w * 0.06)}" y="${f(headY + hr * 0.8)}" width="${f(w * 0.12)}" height="${f(h * 0.14)}" fill="url(#skin-${id})"/>
<ellipse cx="${f(cx)}" cy="${f(headY)}" rx="${f(hr * 0.88)}" ry="${f(hr * 1.12)}" fill="url(#skin-${id})"/>
<path d="M ${f(cx - hr * 0.95)} ${f(headY - hr * 0.1)} C ${f(cx - hr * 1.1)} ${f(headY - hr * 1.5)}, ${f(cx + hr * 1.1)} ${f(headY - hr * 1.5)}, ${f(cx + hr * 0.95)} ${f(headY - hr * 0.1)} C ${f(cx + hr * 0.5)} ${f(headY - hr * 0.9)}, ${f(cx - hr * 0.5)} ${f(headY - hr * 0.9)}, ${f(cx - hr * 0.95)} ${f(headY - hr * 0.1)} Z" fill="${p[5]}"/>
<ellipse cx="${f(cx + hr * 0.9)}" cy="${f(headY)}" rx="${f(hr * 0.12)}" ry="${f(hr * 1.0)}" fill="#fff" opacity="0.18" filter="url(#blur-${id})"/>`;
    return wrap(id, w, h, defs, body);
  },
  street({ id, w, h, p, r }) {
    let b = '';
    const defs = lg(`sky-${id}`, p[0], p[1], p[2]) + `<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.008)}"/></filter>`;
    b += `<rect width="${w}" height="${h}" fill="url(#sky-${id})"/>`;
    const layers = [{ c: p[3], hm: 0.55, o: 0.55 }, { c: p[4], hm: 0.7, o: 1 }];
    layers.forEach((L, li) => {
      let x = -10;
      while (x < w) {
        const bw = w * (0.07 + r() * 0.1), bh = h * (L.hm * (0.45 + r() * 0.55));
        b += `<rect x="${f(x)}" y="${f(h - bh)}" width="${f(bw)}" height="${f(bh)}" fill="${L.c}" opacity="${L.o}"/>`;
        if (li === 1) {
          for (let wy = h - bh + 20; wy < h - 60; wy += 34) {
            for (let wx = x + 10; wx < x + bw - 14; wx += 22) {
              if (r() > 0.62) b += `<rect x="${f(wx)}" y="${f(wy)}" width="9" height="14" fill="${p[5]}" opacity="${f(0.35 + r() * 0.6)}"/>`;
            }
          }
        }
        x += bw + w * 0.005;
      }
    });
    b += `<rect y="${f(h * 0.88)}" width="${w}" height="${f(h * 0.12)}" fill="${p[6]}"/>`;
    b += `<ellipse cx="${f(w * 0.5)}" cy="${f(h * 0.9)}" rx="${f(w * 0.4)}" ry="${f(h * 0.03)}" fill="${p[5]}" opacity="0.25" filter="url(#blur-${id})"/>`;
    for (let i = 0; i < 3; i++) {
      const fx = w * (0.2 + r() * 0.6), fh = h * (0.14 + r() * 0.06), base = h * 0.9;
      b += `<g fill="#0a0a0a"><circle cx="${f(fx)}" cy="${f(base - fh)}" r="${f(fh * 0.1)}"/><path d="M ${f(fx - fh * 0.14)} ${f(base)} L ${f(fx - fh * 0.1)} ${f(base - fh * 0.85)} L ${f(fx + fh * 0.1)} ${f(base - fh * 0.85)} L ${f(fx + fh * 0.14)} ${f(base)} Z"/></g>`;
    }
    b += `<circle cx="${f(w * (0.2 + r() * 0.6))}" cy="${f(h * 0.45)}" r="${f(w * 0.05)}" fill="${p[5]}" opacity="0.3" filter="url(#blur-${id})"/>`;
    return wrap(id, w, h, defs, b);
  },
  human({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1], p[2]) + `<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.03)}"/></filter>`;
    const sx = w * (0.2 + r() * 0.6);
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<circle cx="${f(sx)}" cy="${f(h * 0.3)}" r="${f(w * 0.22)}" fill="${p[3]}" opacity="0.55" filter="url(#blur-${id})"/>
<circle cx="${f(sx)}" cy="${f(h * 0.3)}" r="${f(w * 0.06)}" fill="#fff" opacity="0.85"/>
<rect y="${f(h * 0.8)}" width="${w}" height="${f(h * 0.2)}" fill="${p[4]}"/>`;
    const people = [[0.35, 0.34], [0.55, 0.42], [0.68, 0.28]];
    people.forEach(([px, ps]) => {
      const x = w * px, hh = h * ps, base = h * 0.82;
      b += `<g fill="#0b0b0b"><circle cx="${f(x)}" cy="${f(base - hh)}" r="${f(hh * 0.09)}"/><path d="M ${f(x - hh * 0.16)} ${f(base)} Q ${f(x - hh * 0.2)} ${f(base - hh * 0.6)} ${f(x)} ${f(base - hh * 0.86)} Q ${f(x + hh * 0.2)} ${f(base - hh * 0.6)} ${f(x + hh * 0.16)} ${f(base)} Z"/></g>`;
    });
    return wrap(id, w, h, defs, b);
  },
  landscape({ id, w, h, p, r }) {
    const defs = lg(`sky-${id}`, p[0], p[1], p[2]) + `<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.01)}"/></filter>`;
    let b = `<rect width="${w}" height="${h}" fill="url(#sky-${id})"/>
<circle cx="${f(w * (0.25 + r() * 0.5))}" cy="${f(h * 0.32)}" r="${f(w * 0.07)}" fill="${p[3]}" opacity="0.9"/>
<circle cx="${f(w * 0.5)}" cy="${f(h * 0.32)}" r="0" fill="none"/>`;
    const cols = [p[4], p[5], p[6], p[7]];
    cols.forEach((c, i) => {
      const base = h * (0.5 + i * 0.12);
      let d = `M 0 ${h} L 0 ${f(base)}`;
      const steps = 8;
      for (let s = 1; s <= steps; s++) {
        const x = (w / steps) * s;
        const y = base - h * (0.04 + r() * (0.14 - i * 0.02));
        d += ` L ${f(x - w / steps / 2)} ${f(y)} L ${f(x)} ${f(base - h * r() * 0.03)}`;
      }
      d += ` L ${w} ${h} Z`;
      b += `<path d="${d}" fill="${c}"/>`;
      b += `<rect y="${f(base - h * 0.02)}" width="${w}" height="${f(h * 0.07)}" fill="${p[3]}" opacity="${f(0.1 + i * 0.03)}" filter="url(#blur-${id})"/>`;
    });
    return wrap(id, w, h, defs, b);
  },
  architecture({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1]);
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>`;
    const vx = w * (0.4 + r() * 0.2), vy = h * 0.35;
    for (let i = 0; i <= 14; i++) {
      const x = (w / 14) * i;
      b += `<line x1="${f(x)}" y1="${h}" x2="${f(vx)}" y2="${f(vy)}" stroke="${p[2]}" stroke-width="${i % 3 === 0 ? 3 : 1}" opacity="0.5"/>`;
    }
    b += `<polygon points="0,0 ${f(vx - w * 0.08)},${f(vy - h * 0.06)} ${f(vx - w * 0.08)},${f(vy + h * 0.5)} 0,${h}" fill="${p[3]}"/>`;
    b += `<polygon points="${w},0 ${f(vx + w * 0.08)},${f(vy - h * 0.06)} ${f(vx + w * 0.08)},${f(vy + h * 0.5)} ${w},${h}" fill="${p[4]}"/>`;
    b += `<rect x="${f(vx - w * 0.08)}" y="${f(vy - h * 0.06)}" width="${f(w * 0.16)}" height="${f(h * 0.56)}" fill="${p[5]}"/>`;
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const lx = vx - w * 0.08 - (vx - w * 0.08) * t * t;
      b += `<line x1="${f(lx)}" y1="0" x2="${f(lx)}" y2="${h}" stroke="#000" stroke-width="2" opacity="0.35"/>`;
      const rx = vx + w * 0.08 + (w - vx - w * 0.08) * t * t;
      b += `<line x1="${f(rx)}" y1="0" x2="${f(rx)}" y2="${h}" stroke="#000" stroke-width="2" opacity="0.35"/>`;
    }
    b += `<polygon points="${f(vx - w * 0.08)},${f(vy - h * 0.06)} ${f(vx + w * 0.08)},${f(vy - h * 0.06)} ${w},0 0,0" fill="#000" opacity="0.25"/>`;
    return wrap(id, w, h, defs, b);
  },
  automotive({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1]) + `<linearGradient id="car-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[3]}"/><stop offset="1" stop-color="${p[4]}"/></linearGradient><filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.01)}"/></filter>`;
    const gy = h * 0.68, cw = w * 0.62, cx = w * 0.5, ch = h * 0.2;
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<rect y="${f(gy)}" width="${w}" height="${f(h - gy)}" fill="${p[2]}"/>
<ellipse cx="${f(cx)}" cy="${f(gy + 6)}" rx="${f(cw * 0.55)}" ry="${f(h * 0.03)}" fill="#000" opacity="0.7" filter="url(#blur-${id})"/>
<path d="M ${f(cx - cw / 2)} ${f(gy)} L ${f(cx - cw / 2)} ${f(gy - ch * 0.4)} Q ${f(cx - cw * 0.4)} ${f(gy - ch * 0.55)} ${f(cx - cw * 0.25)} ${f(gy - ch * 0.62)} Q ${f(cx - cw * 0.12)} ${f(gy - ch * 1.15)} ${f(cx + cw * 0.05)} ${f(gy - ch * 1.12)} Q ${f(cx + cw * 0.22)} ${f(gy - ch * 1.1)} ${f(cx + cw * 0.3)} ${f(gy - ch * 0.62)} Q ${f(cx + cw * 0.44)} ${f(gy - ch * 0.55)} ${f(cx + cw / 2)} ${f(gy - ch * 0.35)} L ${f(cx + cw / 2)} ${f(gy)} Z" fill="url(#car-${id})"/>
<path d="M ${f(cx - cw * 0.2)} ${f(gy - ch * 0.62)} Q ${f(cx - cw * 0.1)} ${f(gy - ch * 1.0)} ${f(cx + cw * 0.04)} ${f(gy - ch * 1.0)} Q ${f(cx + cw * 0.18)} ${f(gy - ch * 0.98)} ${f(cx + cw * 0.25)} ${f(gy - ch * 0.62)} Z" fill="#05070a" opacity="0.85"/>
<rect x="${f(cx - cw / 2)}" y="${f(gy - ch * 0.4)}" width="${f(cw)}" height="${f(ch * 0.04)}" fill="${p[5]}" opacity="0.8"/>`;
    [-0.3, 0.3].forEach((o) => {
      b += `<circle cx="${f(cx + cw * o)}" cy="${f(gy)}" r="${f(ch * 0.34)}" fill="#050505"/><circle cx="${f(cx + cw * o)}" cy="${f(gy)}" r="${f(ch * 0.18)}" fill="${p[4]}"/>`;
    });
    b += `<rect x="${f(w * 0.08)}" y="${f(h * 0.22)}" width="${f(w * 0.84)}" height="3" fill="${p[5]}" opacity="0.6"/>`;
    b += `<ellipse cx="${f(cx + cw * 0.48)}" cy="${f(gy - ch * 0.3)}" rx="${f(w * 0.03)}" ry="${f(h * 0.01)}" fill="${p[5]}"/>`;
    return wrap(id, w, h, defs, b);
  },
  transport({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1], p[2]) + `<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.006)}"/></filter>`;
    const vx = w * (0.45 + r() * 0.1), vy = h * 0.5;
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<rect y="${f(vy)}" width="${w}" height="${f(h - vy)}" fill="${p[3]}"/>`;
    [-0.55, -0.35, 0.35, 0.55].forEach((o) => {
      b += `<line x1="${f(vx + w * o * 2.2)}" y1="${h}" x2="${f(vx + w * o * 0.02)}" y2="${f(vy)}" stroke="${p[4]}" stroke-width="5"/>`;
    });
    for (let i = 1; i < 18; i++) {
      const t = i / 18, y = vy + (h - vy) * t * t;
      const half = w * 0.9 * t * t + w * 0.004;
      b += `<line x1="${f(vx - half)}" y1="${f(y)}" x2="${f(vx + half)}" y2="${f(y)}" stroke="#000" stroke-width="${f(1 + t * 5)}" opacity="0.55"/>`;
    }
    for (let i = 0; i < 6; i++) {
      const x = w * (0.1 + i * 0.16);
      b += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f(vy)}" stroke="#000" stroke-width="2" opacity="0.4"/>`;
    }
    b += `<circle cx="${f(vx)}" cy="${f(vy)}" r="${f(w * 0.05)}" fill="${p[5]}" opacity="0.8" filter="url(#blur-${id})"/><circle cx="${f(vx)}" cy="${f(vy)}" r="${f(w * 0.012)}" fill="#fff"/>`;
    return wrap(id, w, h, defs, b);
  },
  experimental({ id, w, h, p, r }) {
    const defs = `<radialGradient id="bg-${id}" cx="50%" cy="50%" r="80%"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></radialGradient><filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.015)}"/></filter>`;
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>`;
    for (let i = 0; i < 7; i++) {
      const c = p[2 + (i % 4)];
      b += `<circle cx="${f(w * r())}" cy="${f(h * r())}" r="${f(w * (0.1 + r() * 0.22))}" fill="${c}" opacity="${f(0.25 + r() * 0.4)}" style="mix-blend-mode:screen" filter="url(#blur-${id})"/>`;
    }
    for (let i = 0; i < 5; i++) {
      b += `<rect x="${f(w * r() * 0.7)}" y="${f(h * r() * 0.9)}" width="${f(w * (0.1 + r() * 0.4))}" height="${f(2 + r() * 6)}" fill="#fff" opacity="${f(0.15 + r() * 0.25)}"/>`;
    }
    return wrap(id, w, h, defs, b, 0.8);
  },
  book({ id, w, h, p }) {
    const defs = lg(`bg-${id}`, p[0], p[1]);
    const b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<rect x="${f(w * 0.08)}" y="${f(h * 0.08)}" width="${f(w * 0.84)}" height="${f(h * 0.84)}" fill="none" stroke="${p[2]}" stroke-width="1.5" opacity="0.7"/>
<rect x="${f(w * 0.14)}" y="${f(h * 0.14)}" width="${f(w * 0.72)}" height="${f(h * 0.5)}" fill="${p[3]}"/>
<circle cx="${f(w * 0.62)}" cy="${f(h * 0.3)}" r="${f(w * 0.09)}" fill="${p[2]}" opacity="0.8"/>
<path d="M ${f(w * 0.14)} ${f(h * 0.64)} L ${f(w * 0.14)} ${f(h * 0.5)} L ${f(w * 0.34)} ${f(h * 0.4)} L ${f(w * 0.5)} ${f(h * 0.52)} L ${f(w * 0.7)} ${f(h * 0.36)} L ${f(w * 0.86)} ${f(h * 0.48)} L ${f(w * 0.86)} ${f(h * 0.64)} Z" fill="${p[4]}"/>
<text x="${f(w * 0.14)}" y="${f(h * 0.77)}" font-family="Georgia, serif" font-size="${f(w * 0.12)}" fill="${p[2]}" letter-spacing="2">SAMPLE</text>
<text x="${f(w * 0.14)}" y="${f(h * 0.85)}" font-family="Georgia, serif" font-style="italic" font-size="${f(w * 0.06)}" fill="${p[2]}" opacity="0.8">Title Placeholder</text>`;
    return wrap(id, w, h, defs, b, 0.6);
  },
  page({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1]);
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<rect x="${f(w * 0.04)}" y="${f(h * 0.06)}" width="${f(w * 0.92)}" height="${f(h * 0.88)}" fill="${p[2]}"/>
<line x1="${f(w * 0.5)}" y1="${f(h * 0.06)}" x2="${f(w * 0.5)}" y2="${f(h * 0.94)}" stroke="#000" stroke-width="3" opacity="0.25"/>
<rect x="${f(w * 0.08)}" y="${f(h * 0.14)}" width="${f(w * 0.38)}" height="${f(h * 0.5)}" fill="${p[3]}"/>
<path d="M ${f(w * 0.08)} ${f(h * 0.64)} L ${f(w * 0.2)} ${f(h * 0.4)} L ${f(w * 0.3)} ${f(h * 0.54)} L ${f(w * 0.46)} ${f(h * 0.3)} L ${f(w * 0.46)} ${f(h * 0.64)} Z" fill="${p[4]}"/>`;
    for (let i = 0; i < 9; i++) {
      b += `<rect x="${f(w * 0.56)}" y="${f(h * (0.16 + i * 0.07))}" width="${f(w * (0.22 + r() * 0.2))}" height="5" fill="${p[4]}" opacity="0.55"/>`;
    }
    b += `<rect x="${f(w * 0.56)}" y="${f(h * 0.8)}" width="${f(w * 0.14)}" height="${f(h * 0.06)}" fill="${p[3]}"/>`;
    return wrap(id, w, h, defs, b, 0.6);
  },
  game({ id, w, h, p, r }) {
    const defs = lg(`bg-${id}`, p[0], p[1], p[2]) + `<filter id="blur-${id}"><feGaussianBlur stdDeviation="${f(w * 0.006)}"/></filter>`;
    let b = `<rect width="${w}" height="${h}" fill="url(#bg-${id})"/>
<circle cx="${f(w * 0.72)}" cy="${f(h * 0.25)}" r="${f(w * 0.08)}" fill="${p[3]}" opacity="0.9"/>`;
    for (let i = 0; i < 3; i++) {
      const base = h * (0.55 + i * 0.12);
      let d = `M 0 ${h} L 0 ${f(base)}`;
      for (let s = 1; s <= 10; s++) d += ` L ${f((w / 10) * s)} ${f(base - h * (0.02 + r() * 0.1))}`;
      d += ` L ${w} ${h} Z`;
      b += `<path d="${d}" fill="${p[4 + i]}"/>`;
    }
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + r() * 0.8), y = h * (0.7 + r() * 0.2);
      b += `<rect x="${f(x)}" y="${f(y)}" width="${f(w * 0.05)}" height="${f(h * 0.015)}" fill="${p[3]}" opacity="0.7"/>`;
    }
    b += `<g fill="#0a0a0a"><rect x="${f(w * 0.3)}" y="${f(h * 0.5)}" width="${f(w * 0.03)}" height="${f(h * 0.12)}"/><circle cx="${f(w * 0.315)}" cy="${f(h * 0.47)}" r="${f(w * 0.014)}"/></g>`;
    b += `<g stroke="${p[3]}" stroke-width="2" fill="none" opacity="0.8"><rect x="${f(w * 0.03)}" y="${f(h * 0.04)}" width="${f(w * 0.16)}" height="${f(h * 0.03)}"/><rect x="${f(w * 0.03)}" y="${f(h * 0.04)}" width="${f(w * 0.1)}" height="${f(h * 0.03)}" fill="${p[3]}"/></g>`;
    return wrap(id, w, h, defs, b);
  },
};

const PAL = {
  warm: ['#3a2418', '#120a07', '#e8b88e', '#a8683f', '#1f1410', '#2a1b12'],
  cool: ['#1d2b3a', '#080d13', '#d9c3ad', '#9c7556', '#141b24', '#0d1218'],
  mono: ['#3b3b3b', '#0a0a0a', '#d8d4cc', '#8e8a82', '#1a1a1a', '#262626'],
  sage: ['#2f3b33', '#0b100d', '#d9cdb4', '#a38e6a', '#18211b', '#1f2a22'],
  dusk: ['#1c2540', '#e9906a', '#f6c48b', '#4a3a5a', '#1b1c33', '#ffd9a0', '#0f0e18'],
  sunrise: ['#232b4a', '#c46a5a', '#f1b37a', '#ffe2a8', '#2a2f4c', '#1f2440', '#171a30', '#0d0f1e'],
  mist: ['#8fa3ad', '#c9d1d0', '#e8e4da', '#fff4d6', '#5a6f78', '#44575f', '#2f3f45', '#1b272c'],
  forest: ['#7b8f7a', '#b9c1a0', '#e6dcc0', '#fff1c8', '#4f6350', '#384a3b', '#27362b', '#17221a'],
  concrete: ['#d9d5cc', '#6e6a63', '#a9a49a', '#4a4741', '#2c2a27', '#e8e4da'],
  steel: ['#cdd4d8', '#5d6a72', '#94a1a8', '#38434a', '#202a30', '#eef2f4'],
  car: ['#15181d', '#050608', '#242a31', '#8b1e1e', '#3a0d0d', '#ffcf9a'],
  car2: ['#1b1f24', '#07080a', '#2c3239', '#1e3a5f', '#0e1c30', '#bfe3ff'],
  rail: ['#1a2430', '#e6b07a', '#fbe3b0', '#1a1d22', '#40464e', '#ffdca0'],
  neon: ['#12031f', '#02010a', '#ff3d8b', '#38d6ff', '#ffb347', '#7b5cff'],
  bloom: ['#2b0f2e', '#0a0410', '#ff8a5c', '#5cc8ff', '#c77dff', '#ffd166'],
  gold: ['#2b1d0f', '#0c0804', '#d9b778', '#4b3721', '#8a6a3d'],
  nightGame: ['#0b1026', '#2a1f4a', '#7a3b6e', '#ffd27a', '#1a1636', '#120f28', '#0a0818'],
  desertGame: ['#f2b27a', '#d97a5a', '#7a3d4a', '#ffe9b0', '#a8503f', '#6b2f3c', '#3a1a2a'],
  jungleGame: ['#173b33', '#2f6b4f', '#0b1a17', '#d9ffb0', '#1f5240', '#143a2e', '#0b241d'],
};

const portraitPal = (a, b, c, d, e) => [a, b, c, d, e, '#14100d'];

const MANIFEST = [
  // featured photography
  ['portrait-01', 'portrait', 1000, 1250, portraitPal('#4a3526', '#120c08', '#e7b894', '#b27a54', '#1c1815'), 11],
  ['portrait-02', 'portrait', 1000, 1250, portraitPal('#26323f', '#080b10', '#d3a888', '#94644a', '#10151b'), 12],
  ['street-01', 'street', 1500, 1000, PAL.dusk, 21],
  ['street-02', 'street', 1000, 1400, [...PAL.dusk].map((c, i) => (i === 0 ? '#2a1a33' : c)), 22],
  ['human-01', 'human', 1300, 1000, ['#f3b27a', '#a85a3a', '#2b1a14', '#ffe0a8', '#1a100c'], 31],
  ['human-02', 'human', 1000, 1300, ['#8fb0c4', '#d9cbb0', '#4a3d34', '#fff1c8', '#201914'], 32],
  ['landscape-01', 'landscape', 1600, 1000, PAL.sunrise, 41],
  ['landscape-02', 'landscape', 1000, 1400, PAL.mist, 42],
  ['landscape-03', 'landscape', 1500, 900, PAL.forest, 43],
  ['architecture-01', 'architecture', 1000, 1400, PAL.concrete, 51],
  ['architecture-02', 'architecture', 1400, 1000, PAL.steel, 52],
  ['automotive-01', 'automotive', 1600, 900, PAL.car, 61],
  ['automotive-02', 'automotive', 1100, 1100, PAL.car2, 62],
  ['transport-01', 'transport', 1600, 900, PAL.rail, 71],
  ['transport-02', 'transport', 1000, 1300, [...PAL.rail].map((c, i) => (i === 1 ? '#7aa6c4' : c)), 72],
  ['experimental-01', 'experimental', 1100, 1100, PAL.neon, 81],
  ['experimental-02', 'experimental', 1000, 1400, PAL.bloom, 82],
  // site
  ['hero', 'landscape', 2000, 1200, PAL.sunrise, 101],
  ['about-profile', 'portrait', 1000, 1250, portraitPal('#3c3027', '#0f0b08', '#e0b08c', '#a8704c', '#181410'), 102],
  ['about-field', 'street', 1200, 800, PAL.dusk, 103],
  // projects: photography book
  ['book-cover', 'book', 900, 1200, PAL.gold, 111],
  ['book-page-1', 'page', 1400, 1000, PAL.gold, 112],
  ['book-page-2', 'page', 1400, 1000, PAL.gold, 113],
  ['book-page-3', 'page', 1400, 1000, PAL.gold, 114],
  ['book-process-1', 'architecture', 1200, 900, PAL.concrete, 115],
  ['book-process-2', 'page', 1200, 900, PAL.gold, 116],
  // projects: game
  ['game-cover', 'game', 1600, 1000, PAL.nightGame, 121],
  ['game-shot-1', 'game', 1600, 900, PAL.desertGame, 122],
  ['game-shot-2', 'game', 1600, 900, PAL.jungleGame, 123],
  ['game-shot-3', 'game', 1600, 900, PAL.nightGame, 124],
  ['game-character', 'portrait', 1000, 1250, portraitPal('#2b2a4a', '#0a0a18', '#c9b8e8', '#7a6aa8', '#121226'), 125],
  ['game-environment', 'game', 1600, 900, PAL.jungleGame, 126],
  // projects: visual experiment
  ['experiment-cover', 'experimental', 1400, 1000, PAL.bloom, 131],
  ['experiment-1', 'experimental', 1200, 1200, PAL.neon, 132],
  ['experiment-2', 'experimental', 1200, 1200, PAL.bloom, 133],
  ['experiment-3', 'experimental', 1200, 1200, [...PAL.neon].reverse(), 134],
  // projects: documentary
  ['doc-cover', 'human', 1600, 1000, ['#e0a46a', '#8a4a30', '#25160f', '#ffe0a8', '#17100b'], 141],
  ['doc-1', 'street', 1400, 1000, PAL.dusk, 142],
  ['doc-2', 'human', 1200, 1200, ['#8fb0c4', '#d9cbb0', '#4a3d34', '#fff1c8', '#201914'], 143],
  ['doc-3', 'landscape', 1400, 1000, PAL.forest, 144],
];

for (const [id, scene, w, h, p, seed] of MANIFEST) {
  const svg = scenes[scene]({ id, w, h, p, r: rng(seed) });
  writeFileSync(join(OUT, `${id}.svg`), svg);
}
console.log(`Generated ${MANIFEST.length} placeholder images in public/images`);
