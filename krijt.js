'use strict';
// Getekende stijl: krijt en plakkaatverf op papier. Elk onderdeel wordt in drie
// net verschillende versies geschilderd die elkaar afwisselen, zodat de randen
// zacht "leven", zoals in een handgetekende animatie.

const TAU = Math.PI * 2;
const klem = (v, a, b) => Math.max(a, Math.min(b, v));

function mengKleur(a, b, f) {
  const p = (h, i) => parseInt(h.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * f).toString(16).padStart(2, '0')).join('');
}

// Vaste "toevalsgetallen", zodat elk plaatje er steeds hetzelfde uitziet.
function zaad(n) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const Krijt = (() => {
  const PAPIER = '#f8f5ee';
  const BRUIN = '#4a342c';
  const SCHERPTE = 1.5;
  const MAX_BEWAARD = 70;
  let r = zaad(1);        // voor de randen: per versie anders
  let rs = zaad(2);       // voor de penseelstreken: per onderdeel vast
  const tussen = (a, b, bron = r) => a + bron() * (b - a);
  const beeldje = (t) => Math.floor(t * 5) % 3;
  const knip = (t, fase = 0) => (t + fase) % 3.7 < 0.16;

  // ── Penseel en krijt ──

  // Vloeiende lijn door punten [x, y, x, y, ...], opgedeeld in kleine stukjes.
  function kromme(p, dicht = true, stap = 5) {
    const n = p.length / 2;
    const at = (i) => {
      const j = dicht ? ((i % n) + n) % n : klem(i, 0, n - 1);
      return [p[j * 2], p[j * 2 + 1]];
    };
    const uit = [];
    for (let i = 0; i < (dicht ? n : n - 1); i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / stap));
      for (let j = 0; j < m; j++) {
        const t = j / m;
        uit.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
          + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
      }
    }
    if (!dicht) uit.push(at(n - 1));
    return uit;
  }
  const ruw = (q, amp) => q.map(([x, y]) => [x + (r() - 0.5) * amp, y + (r() - 0.5) * amp]);
  function spoor(g, q, dicht) {
    g.beginPath();
    g.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]);
    if (dicht) g.closePath();
  }

  // Een geschilderd vlak met rafelrand en zichtbare streken.
  function vlek(g, p, kleur, o = {}) {
    const amp = o.amp ?? 2.2;
    const q = ruw(kromme(p), amp);
    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    spoor(g, q, true);
    g.fillStyle = kleur;
    g.fill();
    g.globalAlpha *= 0.55;
    g.strokeStyle = kleur;
    g.lineWidth = 2;
    spoor(g, ruw(q, amp * 1.8), true);
    g.stroke();
    g.restore();

    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const licht = mengKleur(kleur, '#fff8e8', 0.5);
    const donker = mengKleur(kleur, '#7a3e2c', 0.3);
    const alfa = g.globalAlpha;
    g.save();
    spoor(g, q, true);
    g.clip();
    g.lineCap = 'round';
    const aantal = Math.min(o.streken ?? 240, ((x1 - x0) * (y1 - y0)) / 120);
    for (let i = 0; i < aantal; i++) {
      const x = tussen(x0, x1, rs);
      const y = tussen(y0, y1, rs);
      const l = tussen(6, 20, rs);
      g.strokeStyle = rs() < 0.55 ? licht : donker;
      g.globalAlpha = alfa * tussen(0.08, 0.3, rs);
      g.lineWidth = tussen(1.2, 3.6, rs);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + l * 0.55, y - l * 0.83);
      g.stroke();
    }
    // Onderaan loopt de verf iets donkerder uit.
    g.globalAlpha = alfa * 0.2;
    g.strokeStyle = donker;
    g.lineWidth = 9;
    spoor(g, q.map(([x, y]) => [x - 4, y - 5]), true);
    g.stroke();
    g.restore();
  }

  // Een krijtlijn: twee keer net naast elkaar.
  function streep(g, p, kleur = BRUIN, dikte = 3, amp = 1.2) {
    const q = kromme(p, false, 4);
    const alfa = g.globalAlpha;
    g.save();
    g.strokeStyle = kleur;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.globalAlpha = alfa * 0.9;
    g.lineWidth = dikte * 0.85;
    spoor(g, ruw(q, amp * 0.6), false);
    g.stroke();
    g.globalAlpha = alfa * 0.45;
    g.lineWidth = dikte * 0.6;
    spoor(g, ruw(q, amp * 1.8), false);
    g.stroke();
    g.restore();
  }

  function ring(x, y, rx, ry, n = 9, hoek = 0) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * ry;
      p.push(x + px * Math.cos(hoek) - py * Math.sin(hoek), y + px * Math.sin(hoek) + py * Math.cos(hoek));
    }
    return p;
  }
  const bol = (g, x, y, rx, ry, kleur, o, hoek = 0) => vlek(g, ring(x, y, rx, ry, 9, hoek), kleur, o);
  const sterpunten = (x, y, s) => ring(0, 0, 1, 1, 10).map((v, i) => {
    const k = Math.floor(i / 2) % 2 ? s * 0.5 : s;
    return i % 2 ? y + ring(0, 0, 1, 1, 10)[i] * k : x + v * k;
  });

  function wang(g, x, y, s) {
    g.save();
    g.globalAlpha *= 0.8;
    bol(g, x, y, s, s * 0.9, '#f08a7e', { amp: 2.4 });
    g.restore();
  }
  function oog(g, x, y, dicht, s = 5) {
    if (dicht) streep(g, [x - s * 1.3, y - 1, x, y + s * 0.6, x + s * 1.3, y - 1], BRUIN, s * 0.75);
    else {
      bol(g, x, y, s, s * 1.15, BRUIN, { amp: 0.8, streken: 0 });
      g.fillStyle = '#fffaf0';
      g.beginPath();
      g.arc(x + s * 0.3, y - s * 0.4, s * 0.32, 0, TAU);
      g.fill();
    }
  }

  // ── Papierkorrel en bewaarde onderdelen ──

  const korrel = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const d = g.createImageData(256, 256);
    const k = zaad(99);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const a = k() < 0.17 ? 30 + k() * 140 : 0;
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) d.data[((y * 2 + dy) * 256 + x * 2 + dx) * 4 + 3] = a;
      }
    }
    g.putImageData(d, 0, 0);
    return c;
  })();

  function korrelig(g, c, sterkte = 1) {
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.globalAlpha = sterkte;
    g.fillStyle = g.createPattern(korrel, 'repeat');
    g.fillRect(0, 0, c.width, c.height);
    g.restore();
  }

  function doek(w, h, s, teken, grein = 1) {
    const c = document.createElement('canvas');
    c.width = Math.round(w * s);
    c.height = Math.round(h * s);
    const g = c.getContext('2d');
    g.setTransform(s, 0, 0, s, 0, 0);
    teken(g);
    korrelig(g, c, grein);
    return c;
  }

  const bewaard = new Map();
  function deel(naam, w, h, teken) {
    let d = bewaard.get(naam);
    if (d) {
      bewaard.delete(naam);
      bewaard.set(naam, d);
    } else {
      const n = [...naam].reduce((a, l) => a * 31 + l.charCodeAt(0), 7) | 0;
      const vorig = r;
      d = { w, h, c: [0, 1, 2].map((k) => { r = zaad(n + k * 101); rs = zaad(n); return doek(w, h, SCHERPTE, teken); }) };
      r = vorig;
      bewaard.set(naam, d);
      if (bewaard.size > MAX_BEWAARD) bewaard.delete(bewaard.keys().next().value);
    }
    return d;
  }
  const zet = (g, d, k) => g.drawImage(d.c[k], 0, 0, d.w, d.h);

  // Draaien of rekken rond een punt.
  function om(g, x, y, hoek, sx, sy, teken) {
    g.save();
    g.translate(x, y);
    g.rotate(hoek);
    g.scale(sx, sy);
    g.translate(-x, -y);
    teken();
    g.restore();
  }

  // Alles wat per beeldje live getekend wordt, trilt in hetzelfde tempo mee.
  function begin(t, n) {
    const k = beeldje(t);
    r = zaad(n * 13 + k);
    rs = zaad(n);
    return k;
  }

  const grond = (g, x, y, rx) => {
    g.save();
    g.globalAlpha *= 0.55;
    bol(g, x, y, rx, 7, '#d9c9a8', { amp: 4 });
    g.restore();
  };

  // Zachte lichtgloed.
  const gloedKaartjes = new Map();
  function gloed(g, x, y, straal, rgb, sterkte = 1) {
    let k = gloedKaartjes.get(rgb);
    if (!k) {
      k = document.createElement('canvas');
      k.width = k.height = 128;
      const c = k.getContext('2d');
      const v = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      v.addColorStop(0, `rgba(${rgb},1)`);
      v.addColorStop(0.4, `rgba(${rgb},.4)`);
      v.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = v;
      c.fillRect(0, 0, 128, 128);
      gloedKaartjes.set(rgb, k);
    }
    const oudeAlfa = g.globalAlpha;
    g.globalAlpha = oudeAlfa * sterkte;
    g.drawImage(k, x - straal, y - straal, straal * 2, straal * 2);
    g.globalAlpha = oudeAlfa;
  }

  // ── Tina, in een vak van 300 × 360; haar voeten staan op y = 345 ──

  const VACHT = '#efe7d6';
  const TUTU = '#e8868f';

  const tinaDeel = (naam, teken) => deel('tina-' + naam, 300, 360, teken);
  const been = (naam, heup, voet) => tinaDeel(naam, (c) => {
    vlek(c, [heup - 8, 276, heup + 8, 276, voet + 6, 330, voet - 6, 330], VACHT);
    bol(c, voet - 8, 336, 20, 10, '#d9626f', {}, -0.08);
    streep(c, [voet - 7, 316, voet + 6, 326, voet - 6, 333], '#d9626f', 3);
    streep(c, [voet + 7, 316, voet - 6, 326], '#d9626f', 3);
  });

  function tina(g, x, y, s, t, staat, kroon) {
    const k = begin(t, 20);
    const rust = staat.draai == null ? staat.rust : null;
    const f = rust ? rust.f : 0;
    const golf = rust ? Math.sin(f * Math.PI) : 0;

    let spring = 0, breed = 1, hurk = Math.sin(t * 2.2) * 0.006, beenR = 0;
    let armL = Math.sin(t * 2) * 0.06, armR = -armL, kop = Math.sin(t * 1.1) * 0.025;
    let oorL = Math.sin(t * 1.7) * 0.035, oorR = -Math.sin(t * 1.4) * 0.035;
    if (staat.draai != null) {
      spring = Math.sin(staat.draai * Math.PI) * 46;
      const c = Math.cos(staat.draai * TAU * 2);
      breed = (c < 0 ? -1 : 1) * Math.max(0.3, Math.abs(c));
      armL = 2.1; armR = -2.1;
    } else if (staat.wijs) { armL = 1.75 + Math.sin(t * 5) * 0.18; kop = -0.08 + Math.sin(t * 2.5) * 0.03; }
    else if (rust?.naam === 'sprongetje') { spring = Math.abs(Math.sin(f * TAU)) * 28; armL += golf * 1.4; armR -= golf * 1.4; }
    else if (rust?.naam === 'arabesque') { beenR = -golf * 1.05; armL += golf * 1.5; armR -= golf * 0.9; }
    else if (rust?.naam === 'plie') { hurk += golf * 0.07; armL += golf * 0.9; armR -= golf * 0.9; }
    else if (rust?.naam === 'oor') oorR += golf * 0.75;
    else if (rust?.naam === 'kijk') kop -= golf * 0.16;

    const rechterbeen = been('beenR', 164, 170);
    const linkerbeen = been('beenL', 136, 132);
    const armRechts = tinaDeel('armR', (c) => {
      vlek(c, [164, 214, 178, 208, 204, 238, 210, 250, 198, 256, 186, 240], '#ddd2c0');
    });
    const lijf = tinaDeel('lijf', (c) => {
      vlek(c, [126, 198, 150, 192, 176, 200, 180, 248, 150, 256, 122, 248], '#c9606f');
      vlek(c, [122, 240, 150, 236, 180, 240, 206, 266, 228, 284, 204, 292, 182, 284, 158, 298, 134, 286, 108, 296, 74, 284, 98, 266], TUTU, { amp: 3 });
      for (const [a, b] of [[130, 106], [142, 132], [156, 160], [170, 190]]) streep(c, [a, 250, b, 284], '#c9606f', 3.5, 2);
      streep(c, [120, 241, 150, 246, 182, 240], '#f6c3bd', 7, 2);
    });
    const oorA = tinaDeel('oorR', (c) => {
      vlek(c, [158, 100, 164, 50, 186, 16, 208, 12, 214, 34, 200, 76, 184, 108], '#ddd2c0');
      vlek(c, [172, 90, 178, 52, 196, 28, 204, 34, 194, 68, 182, 92], '#ee9d93');
    });
    const oorB = tinaDeel('oorL', (c) => {
      vlek(c, [118, 104, 102, 58, 104, 18, 122, 6, 142, 24, 148, 70, 148, 100], VACHT);
      vlek(c, [126, 88, 116, 52, 116, 28, 126, 26, 136, 50, 138, 86], '#ee9d93');
    });
    const hoofd = tinaDeel('hoofd', (c) => {
      vlek(c, [150, 82, 194, 96, 214, 138, 202, 180, 164, 200, 122, 198, 96, 184, 78, 166, 82, 150, 98, 138, 108, 100], VACHT, { amp: 2.6 });
      wang(c, 140, 170, 18);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        bol(c, 190 + Math.cos(a) * 13, 102 + Math.sin(a) * 13, 10, 10, '#9d8fc0', { amp: 1.4 });
      }
      bol(c, 190, 102, 8, 8, '#f5c043', { amp: 1 });
      bol(c, 82, 157, 8, 6.5, '#d9626f', { amp: 1 });
      for (const [a, b] of [[146, 90], [156, 86]]) streep(c, [a, b, a - 8, b - 12], '#c9b89c', 3);
    });
    const armLinks = tinaDeel('armL', (c) => {
      vlek(c, [136, 208, 124, 204, 96, 236, 88, 248, 100, 256, 114, 240], VACHT);
    });

    g.save();
    g.translate(x, y - spring * s);
    g.scale(s * breed, s * (1 - hurk));
    g.translate(-150, -345);
    om(g, 164, 282, beenR, 1, 1, () => zet(g, rechterbeen, k));
    zet(g, linkerbeen, k);
    om(g, 171, 212, armR, 1, 1, () => zet(g, armRechts, k));
    zet(g, lijf, k);
    om(g, 150, 195, kop, 1, 1, () => {
      om(g, 170, 104, oorR, 1, 1, () => zet(g, oorA, k));
      om(g, 134, 102, oorL, 1, 1, () => zet(g, oorB, k));
      zet(g, hoofd, k);
      const blij = staat.draai != null || staat.blij;
      oog(g, 116, 142, blij || knip(t), 6);
      streep(g, blij ? [90, 174, 102, 188, 118, 176] : [90, 176, 101, 182, 113, 178], BRUIN, 3.4);
      if (kroon) {
        const kr = deel('kroontje', 90, 70, (c) => {
          vlek(c, [14, 58, 8, 16, 8, 16, 28, 34, 45, 6, 45, 6, 62, 34, 82, 16, 82, 16, 76, 58, 45, 62], '#f5ad2c', { amp: 1.6 });
          bol(c, 45, 46, 7, 7, '#d9622b', { amp: 1 });
        });
        g.translate(103, 34);
        zet(g, kr, k);
      }
    });
    om(g, 129, 210, armL, 1, 1, () => zet(g, armLinks, k));
    g.restore();
  }

  // ── Het landschap op papier ──

  let achter = null;
  function maakAchtergrond() {
    r = zaad(5);
    rs = zaad(6);
    achter = doek(1280, 720, 1.5, (g) => {
      g.fillStyle = PAPIER;
      g.fillRect(0, 0, 1280, 720);
      g.globalAlpha = 0.2;
      for (const [x, y, rx, ry] of [[220, 60, 420, 150], [760, 30, 520, 120], [1180, 120, 320, 170]]) bol(g, x, y, rx, ry, '#bfdce6', { amp: 14, streken: 900 });
      g.globalAlpha = 0.6;
      vlek(g, [-60, 470, 170, 400, 420, 440, 640, 500, 860, 430, 1100, 390, 1340, 450, 1340, 760, -60, 760], '#c6d3b2', { amp: 8, streken: 1400 });
      g.globalAlpha = 0.75;
      vlek(g, [-60, 560, 220, 510, 520, 570, 860, 600, 1120, 530, 1340, 560, 1340, 760, -60, 760], '#aec494', { amp: 8, streken: 1400 });
      g.globalAlpha = 1;
      for (const [x, y, s] of [[64, 500, 1], [132, 488, 0.7], [1112, 440, 1.15], [1214, 462, 0.8]]) {
        streep(g, [x, y + 30 * s, x + 2, y - 20 * s], '#a9714b', 11 * s);
        bol(g, x, y - 40 * s, 40 * s, 46 * s, '#8fab75', { amp: 5 });
      }
      vlek(g, [-60, 652, 260, 628, 620, 656, 980, 678, 1340, 640, 1340, 760, -60, 760], '#94b079', { amp: 7, streken: 900 });
      streep(g, [-20, 692, 240, 668, 520, 682, 800, 704, 1060, 682, 1300, 672], '#e6cfa8', 20, 5);
      for (let i = 0; i < 70; i++) {
        const x = tussen(0, 1280);
        const y = tussen(636, 716);
        streep(g, [x, y, x + tussen(-6, 6), y - tussen(8, 20)], i % 3 ? '#6f8f58' : '#a9c08a', 3.4);
      }
      const kleuren = ['#ee9d93', '#f5ad2c', '#9d8fc0', '#d9622b'];
      [[58, 650], [128, 674], [236, 640], [318, 706], [612, 650], [905, 712], [1010, 660], [1246, 700]].forEach(([x, y], i) => {
        streep(g, [x, y + 20, x + 2, y], '#6f8f58', 3.5);
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * TAU;
          bol(g, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 6, 6, kleuren[i % 4], { amp: 1.2 });
        }
        bol(g, x, y, 4.5, 4.5, '#fffaf0', { amp: 0.8, streken: 0 });
      });
    }, 0.45);
  }

  function scene(g, t, echt, staat) {
    g.fillStyle = PAPIER;
    const v = staat.vlak || { x: 0, y: 0, w: 1280, h: 720 };
    g.fillRect(v.x - 2, v.y - 2, v.w + 4, v.h + 4);
    if (!achter) maakAchtergrond();
    g.drawImage(achter, 0, 0, 1280, 720);
    if (v.x < -0.5) {                               // breder scherm: links en rechts gespiegeld verder
      for (const om2 of [0, 2560]) { g.save(); g.translate(om2, 0); g.scale(-1, 1); g.drawImage(achter, 0, 0, 1280, 720); g.restore(); }
    }
    if (v.y < -0.5) { g.fillStyle = '#95b07d'; g.fillRect(v.x, 719, v.w, v.h + v.y); }   // hoger scherm: meer gras
    const k = begin(t, 30);

    const zon = deel('zon', 160, 160, (c) => {
      bol(c, 80, 80, 52, 52, '#f5c043', { amp: 3 });
      wang(c, 54, 96, 9);
      wang(c, 108, 96, 9);
    });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + t * 0.1;
      streep(g, [190 + Math.cos(a) * 64, 188 + Math.sin(a) * 64, 190 + Math.cos(a) * 84, 188 + Math.sin(a) * 84], '#f5ad2c', 7);
    }
    g.save();
    g.translate(110, 108);
    zet(g, zon, k);
    g.restore();
    oog(g, 175, 180, knip(t), 4.5);
    oog(g, 205, 180, knip(t), 4.5);
    streep(g, [178, 200, 190, 208, 202, 200], BRUIN, 3.4);

    const wolk = deel('wolk', 200, 110, (c) => {
      vlek(c, [20, 80, 22, 56, 50, 50, 62, 24, 100, 20, 122, 40, 150, 34, 172, 56, 186, 80, 150, 92, 96, 90, 52, 94], '#d3e6ec', { amp: 3 });
      streep(c, [50, 76, 70, 82, 92, 74], '#fffaf0', 5);
    });
    for (const [snel, start, y, s] of [[7, 380, 130, 0.85], [5, 1010, 100, 1.1]]) {
      g.save();
      g.translate(((t * snel + start) % 1560) - 220, y + Math.sin(t * 0.6 + start) * 5);
      g.scale(s, s);
      zet(g, wolk, k);
      g.restore();
    }
    for (let i = 0; i < 5; i++) {
      const f = (t * 0.045 + i * 0.21) % 1;
      const x = ((i * 283 + 120) % 1220) + Math.sin(f * 12 + i) * 30;
      bol(g, x, f * 700, 10, 6, ['#d9622b', '#f5ad2c', '#8fab75'][i % 3], { amp: 1.6, streken: 8 }, Math.sin(f * 16 + i));
    }

    bloemen(g, t, staat.bloemen || 0, k);

    const tn = staat.tina;
    if (tn) {
      grond(g, tn.x, tn.y, 90 * tn.s);
      tina(g, tn.x, tn.y, tn.s, t, tn, tn.kroon);
      if (tn.denk) wolkje(g, t, tn);
    }
    if (staat.feest) {
      r = zaad(beeldje(t) + 41);
      for (let i = 0; i < 26; i++) {
        const y = ((echt * (60 + (i % 7) * 14) + i * 137) % 780) - 40;
        const x = ((i * 211) % 1280) + Math.sin(echt * 2 + i) * 18;
        vlek(g, sterpunten(x, y, 10 + (i % 4) * 3), ['#f5ad2c', '#ee9d93', '#8fb3c4', '#9d8fc0'][i % 4], { amp: 1.2, streken: 6 });
      }
    }
  }

  // Elke afgemaakte ronde laat een bloem groeien op de heuvel.
  function bloemen(g, t, aantal, k) {
    const kleuren = ['#d9502f', '#f5ad2c', '#9d8fc0', '#ee9d93', '#fffaf0', '#6fa3b8'];
    const plek = zaad(314);
    for (let i = 0; i < Math.min(aantal, 40); i++) {
      const x = 30 + plek() * 1220;
      const y = 590 + plek() * 105;
      const kleur = kleuren[i % kleuren.length];
      const bloem = deel('bloem-' + (i % kleuren.length), 60, 80, (c) => {
        streep(c, [30, 76, 33, 54, 30, 32], '#5f7f48', 4);
        bol(c, 41, 58, 9, 5, '#8fb262', { amp: 1 }, -0.5);
        for (let j = 0; j < 5; j++) {
          const a = (j / 5) * TAU - Math.PI / 2;
          bol(c, 30 + Math.cos(a) * 11, 28 + Math.sin(a) * 11, 9, 9, kleur, { amp: 1.2 });
        }
        bol(c, 30, 28, 6.5, 6.5, '#f5c043', { amp: 0.8 });
      });
      om(g, x, y + 30, Math.sin(t * 1.6 + i) * 0.07, 1, 1, () => {
        g.translate(x - 30, y - 46);
        zet(g, bloem, k);
      });
    }
  }

  // Tina denkt mee: een wolkje met daarin wat je kunt proberen.
  function wolkje(g, t, tn) {
    const k = begin(t, 33);
    const cx = tn.x - 40;
    const cy = tn.y - 360 * tn.s - 72;
    const d = deel('wolkje', 240, 200, (c) => {
      vlek(c, [32, 96, 30, 58, 62, 46, 82, 20, 128, 22, 158, 14, 192, 40, 212, 62, 208, 108, 184, 132, 140, 136, 104, 146, 66, 130, 40, 126],
        '#fffcf4', { amp: 3, streken: 50 });
    });
    for (const [dx, dy, s] of [[44, 74, 10], [62, 96, 6]]) bol(g, cx + dx, cy + dy, s, s * 0.85, '#fffcf4', { amp: 1.6 });
    g.save();
    g.translate(cx - 120, cy - 80);
    zet(g, d, k);
    g.restore();
    g.save();
    g.translate(cx - 62, cy - 58);
    g.scale(0.52, 0.52);
    tn.denk(g, t);
    g.restore();
  }

  // ── Sterren en de zon-klok ──

  function sterren(g, aantal, nieuw, t, totaal = 5) {
    const k = beeldje(t);
    const schuif = (5 - totaal) * 27;               // minder sterren staan in het midden
    for (let i = 0; i < totaal; i++) {
      const vol = i < aantal;
      const d = deel(vol ? 'ster-vol' : 'ster-leeg', 60, 60, (c) => vlek(c, sterpunten(30, 31, 25), vol ? '#f5ad2c' : '#e3d8bd', { amp: 1.6 }));
      const vers = i === aantal - 1 ? nieuw : 0;
      const s = 1 + Math.sin(vers * Math.PI) * 0.4;
      om(g, schuif + 42 + i * 54, 36, vers * TAU, s, s, () => {
        g.translate(schuif + 12 + i * 54, 6);
        zet(g, d, k);
      });
    }
  }

  function zonklok(g, deelTijd, t) {
    begin(t, 40);
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI - (i / 10) * Math.PI;
      bol(g, 90 + Math.cos(a) * 66, 66 - Math.sin(a) * 46, 3, 3, '#c9b89c', { amp: 0.8, streken: 0 });
    }
    streep(g, [14, 68, 90, 71, 166, 68], '#8fab75', 7);
    const a = Math.PI - (0.08 + 0.84 * deelTijd) * Math.PI;
    bol(g, 90 + Math.cos(a) * 66, 66 - Math.sin(a) * 46, 15, 15, '#f5ad2c', { amp: 1.6 });
  }

  // ── Papieren kaartjes en knoppen, als achtergrondplaatjes voor de CSS ──

  function lus(cx, cy, rx, ry) {
    const p = [];
    for (let i = 0; i <= 18; i++) {
      const a = -2 + (i / 17) * TAU;
      const c = Math.cos(a);
      const s = Math.sin(a);
      p.push(cx + rx * Math.sign(c) * Math.abs(c) ** 0.45, cy + ry * Math.sign(s) * Math.abs(s) ** 0.45);
    }
    return p;
  }

  function blad(w, h, kleur, extra) {
    const c = doek(w, h, 2, (g) => {
      const [x0, y0, x1, y1] = [w * 0.05, h * 0.06, w * 0.95, h * 0.94];
      const p = [x0, y0, w / 2, y0 - 3, x1, y0, x1 + 2, h / 2, x1, y1, w / 2, y1 + 2, x0, y1, x0 - 2, h / 2];
      g.save();
      g.translate(3, 5);
      g.globalAlpha = 0.7;
      vlek(g, p, '#ddcfb2', { amp: 3, streken: 0 });
      g.restore();
      vlek(g, p, kleur, { amp: 2.6, streken: 60 });
      extra?.(g);
    }, 0.35);
    return `url(${c.toDataURL()})`;
  }

  function maakPapier() {
    r = zaad(61);
    rs = zaad(62);
    const rond = (w, h) => (g) => streep(g, lus(w / 2, h / 2, w * 0.455, h * 0.455), '#d9622b', 9, 3);
    const stijl = document.documentElement.style;
    stijl.setProperty('--k-kaart', blad(270, 290, '#fffcf4'));
    stijl.setProperty('--k-gekozen', blad(270, 290, '#fff0c4', rond(270, 290)));
    stijl.setProperty('--k-goed', blad(270, 290, '#e8f2d6', (g) => streep(g, lus(135, 145, 123, 132), '#6f9a55', 9, 3)));
    stijl.setProperty('--k-letter', blad(190, 200, '#fbe2a0'));
    stijl.setProperty('--k-knop', blad(110, 110, '#fffcf4'));
    stijl.setProperty('--k-bord', blad(300, 80, '#fffcf4'));
    stijl.setProperty('--k-groot', blad(330, 340, '#fffcf4'));
    stijl.setProperty('--k-groot-gekozen', blad(330, 340, '#fff0c4', rond(330, 340)));
    stijl.setProperty('--k-tegel', blad(150, 165, '#fbe2a0'));
    stijl.setProperty('--k-tegel-gekozen', blad(150, 165, '#ffd97a', rond(150, 165)));
    stijl.setProperty('--k-tegel-goed', blad(150, 165, '#d9ecc0', (g) => streep(g, lus(75, 82, 68, 75), '#6f9a55', 8, 2.4)));
    stijl.setProperty('--k-vak', blad(150, 165, '#efe8d8'));
    stijl.setProperty('--k-knop-gekozen', blad(110, 110, '#fff0c4', rond(110, 110)));
  }

  return {
    BRUIN, PAPIER, vlek, bol, streep, ring, sterpunten, oog, wang, grond, gloed, deel, zet, om, begin, knip, beeldje, doek,
    scene, tina, sterren, zonklok, maakPapier,
  };
})();
