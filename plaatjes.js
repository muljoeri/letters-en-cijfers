'use strict';
// Alle plaatjes, geschilderd met het penseel uit krijt.js.
// Een voorwerp past in een vak van 240 × 210; de grond ligt rond y = 195.

const Plaatjes = (() => {
  const { BRUIN, vlek, bol, streep, ring, sterpunten, oog, wang, grond, gloed, deel, zet, om, begin, knip, beeldje } = Krijt;

  // ── Voorwerpen, elk in een vak van 240 × 210 ──

  function maan(g, t) {
    const k = begin(t, 1);
    const lijf = deel('maan', 240, 210, (c) => {
      const p = [];
      for (let i = 0; i <= 8; i++) {
        const a = ((-60 - i * 30) * Math.PI) / 180;
        p.push(120 + 80 * Math.cos(a), 105 + 80 * Math.sin(a));
      }
      p.push(160, 174);
      for (let i = 1; i <= 5; i++) {
        const a = ((104.5 + (i * 151) / 6) * Math.PI) / 180;
        p.push(178 + 71.6 * Math.cos(a), 105 + 71.6 * Math.sin(a));
      }
      p.push(160, 36);
      vlek(c, p, '#f5c043');
      wang(c, 70, 122, 12);
    });
    om(g, 100, 105, Math.sin(t * 0.9) * 0.08, 1, 1, () => {
      g.translate(0, Math.sin(t * 1.4) * 5);
      zet(g, lijf, k);
      oog(g, 71, 98, knip(t, 0.5), 5.5);
      streep(g, [76, 134, 87, 141, 99, 136], BRUIN, 3.6);
    });
    const ster = deel('maanster', 40, 40, (c) => vlek(c, sterpunten(20, 21, 18), '#f5ad2c', { amp: 1.4 }));
    for (const [x, y, s, f] of [[198, 50, 1, 0], [186, 122, 0.66, 2]]) {
      om(g, x, y, Math.sin(t + f) * 0.3, s * (1 + Math.sin(t * 3 + f) * 0.14), s * (1 + Math.sin(t * 3 + f) * 0.14), () => {
        g.translate(x - 20, y - 20);
        zet(g, ster, k);
      });
    }
  }

  function vis(g, t) {
    const k = begin(t, 2);
    const staart = deel('visstaart', 240, 210, (c) => vlek(c, [166, 112, 190, 92, 216, 74, 206, 112, 218, 150, 190, 132], '#d9622b'));
    const lijf = deel('vis', 240, 210, (c) => {
      vlek(c, [84, 76, 108, 50, 134, 54, 142, 80], '#d9622b');
      vlek(c, [36, 116, 52, 86, 96, 66, 144, 76, 176, 110, 146, 144, 98, 158, 54, 142], '#ee8a34');
      for (const x of [118, 142]) streep(c, [x, 88, x + 10, 112, x, 138], '#f6c063', 6, 2);
      bol(c, 72, 100, 15, 16, '#fffaf0', { amp: 1.6 });
      wang(c, 72, 128, 10);
    });
    const vin = deel('visvin', 240, 210, (c) => vlek(c, [108, 116, 136, 106, 140, 134, 116, 132], '#f6b04a'));
    g.save();
    g.translate(0, Math.sin(t * 2) * 6);
    om(g, 168, 112, Math.sin(t * 5) * 0.2, 1, 1, () => zet(g, staart, k));
    zet(g, lijf, k);
    om(g, 110, 116, Math.sin(t * 5 + 1) * 0.22, 1, 1, () => zet(g, vin, k));
    oog(g, 70, 101, knip(t, 1), 6);
    streep(g, [40, 122, 50, 129, 61, 127], BRUIN, 3.2);
    g.restore();
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.3 + i / 3) % 1;
      const x = 28 + Math.sin(f * 7 + i) * 8;
      const y = 92 - f * 72;
      const s = 4 + f * 7;
      g.globalAlpha = 1 - f * 0.8;
      streep(g, [x - s, y, x, y - s, x + s, y, x, y + s, x - s, y], '#66a9b8', 3);
    }
    g.globalAlpha = 1;
  }

  function boom(g, t) {
    const k = begin(t, 3);
    const stam = deel('stam', 240, 210, (c) => {
      grond(c, 122, 196, 66);
      vlek(c, [104, 198, 112, 160, 108, 108, 134, 108, 128, 160, 140, 198], '#a9714b');
      streep(c, [118, 180, 120, 150, 117, 128], '#7d4f35', 3);
      for (const x of [80, 96, 150, 166]) streep(c, [x, 198, x + 3, 186], '#7f9e68', 3.5);
    });
    const kruin = deel('kruin', 240, 210, (c) => {
      vlek(c, [46, 104, 38, 72, 64, 56, 70, 28, 108, 26, 128, 8, 160, 24, 190, 36, 188, 66, 208, 92, 186, 122, 152, 118, 126, 136, 94, 122, 62, 130],
        '#7f9e68', { amp: 3.4 });
      for (const [x, y] of [[78, 90], [120, 48], [164, 70], [138, 100]]) {
        bol(c, x, y, 12, 12, '#d9622b', { amp: 1.4 });
        streep(c, [x, y - 11, x + 3, y - 18], BRUIN, 2.6);
      }
      for (const [x, y] of [[66, 72], [100, 40], [178, 90], [104, 106], [150, 42]]) streep(c, [x - 8, y + 3, x, y - 4, x + 9, y + 2], '#a9c08a', 4);
    });
    zet(g, stam, k);
    om(g, 120, 128, Math.sin(t * 1.2) * 0.04, 1, 1, () => zet(g, kruin, k));
    const f = (t * 0.2) % 1;
    if (f < 0.8) bol(g, 190 + Math.sin(f * 9) * 14, 96 + f * 118, 9, 5, '#a9c08a', { amp: 1, streken: 6 }, Math.sin(f * 11));
  }

  function mol(g, t) {
    const k = begin(t, 4);
    const lijf = deel('mol', 240, 210, (c) => {
      grond(c, 118, 196, 80);
      vlek(c, [60, 192, 54, 140, 70, 86, 118, 62, 166, 86, 184, 140, 178, 192, 120, 200], '#8b6f66', { amp: 3 });
      vlek(c, [92, 190, 88, 152, 118, 134, 150, 152, 146, 190, 120, 196], '#b59a8c');
      bol(c, 116, 124, 30, 22, '#efd9c6');
      bol(c, 114, 112, 14, 11, '#e58078', { amp: 1.4 });
      wang(c, 82, 126, 10);
      wang(c, 156, 126, 10);
      bol(c, 70, 186, 20, 12, '#ee9d93', {}, -0.2);
      for (const x of [58, 68, 79]) streep(c, [x, 188, x - 2, 196], BRUIN, 2);
    });
    const arm = deel('molarm', 240, 210, (c) => {
      bol(c, 186, 134, 19, 15, '#ee9d93', {}, -0.5);
      for (const [x, y] of [[188, 122], [198, 128], [203, 138]]) streep(c, [x, y, x + 5, y - 6], BRUIN, 2.2);
    });
    g.save();
    om(g, 118, 196, 0, 1, 1 + Math.sin(t * 3) * 0.015, () => {
      zet(g, lijf, k);
      oog(g, 98, 94, knip(t), 4.6);
      oog(g, 136, 94, knip(t), 4.6);
      streep(g, [106, 138, 116, 144, 127, 138], BRUIN, 3);
      for (const s of [-1, 1]) {
        streep(g, [116 + s * 22, 118, 116 + s * 48, 113], '#efe6d2', 2);
        streep(g, [116 + s * 22, 126, 116 + s * 47, 130], '#efe6d2', 2);
      }
    });
    om(g, 172, 156, (t % 6 < 2.4 ? Math.sin(t * 8) * 0.28 : 0), 1, 1, () => zet(g, arm, k));
    g.restore();
  }

  function kikker(g, t) {
    const k = begin(t, 5);
    const lijf = deel('kikker', 240, 210, (c) => {
      grond(c, 116, 196, 84);
      bol(c, 56, 178, 34, 18, '#6f8f58', {}, -0.35);
      bol(c, 176, 178, 34, 18, '#6f8f58', {}, 0.35);
      vlek(c, [58, 182, 52, 134, 68, 104, 68, 80, 90, 68, 110, 84, 118, 98, 126, 84, 146, 68, 168, 80, 168, 104, 182, 134, 176, 182, 118, 196],
        '#8fb262', { amp: 2.6 });
      bol(c, 117, 164, 40, 28, '#e4e8b4');
      for (const x of [90, 146]) bol(c, x, 90, 15, 16, '#fffaf0', { amp: 1.4 });
      wang(c, 74, 128, 11);
      wang(c, 160, 128, 11);
      for (const x of [86, 148]) bol(c, x, 190, 18, 9, '#8fb262');
    });
    om(g, 118, 196, 0, 1 - Math.sin(t * 3) * 0.008, 1 + Math.sin(t * 3) * 0.018, () => {
      zet(g, lijf, k);
      for (const x of [92, 144]) {
        if (knip(t, 2)) {
          bol(g, x, 90, 16, 17, '#8fb262', { amp: 1 });
          oog(g, x, 92, true, 6);
        } else oog(g, x, 92, false, 6.5);
      }
      streep(g, [88, 124, 102, 137, 118, 140, 134, 137, 148, 124], BRUIN, 3.6);
    });
    const vx = 200 + Math.cos(t * 4) * 16;
    const vy = 66 + Math.sin(t * 6) * 14;
    bol(g, vx, vy, 5, 4, BRUIN, { amp: 1, streken: 0 });
    for (const s of [-1, 1]) bol(g, vx + s * 4, vy - 6, 3, 5, '#bcd9e4', { amp: 0.8, streken: 0 }, s * 0.6);
  }

  function taart(g, t) {
    const k = begin(t, 6);
    const lijf = deel('taart', 240, 210, (c) => {
      bol(c, 120, 188, 94, 13, '#8fb3c4');
      vlek(c, [50, 184, 48, 132, 84, 126, 156, 126, 192, 132, 190, 184, 120, 190], '#ee9d93');
      vlek(c, [72, 130, 70, 90, 120, 84, 170, 90, 168, 130, 120, 134], '#f5c96a');
      vlek(c, [66, 92, 78, 78, 120, 74, 164, 78, 176, 92, 164, 108, 150, 96, 136, 112, 118, 96, 100, 112, 86, 96, 72, 106], '#fffaf0');
      streep(c, [54, 156, 76, 166, 98, 154, 120, 166, 142, 154, 164, 166, 188, 156], '#fffaf0', 7, 2);
      for (const x of [86, 120, 154]) bol(c, x, 73, 11, 12, '#d9502f', { amp: 1.2 });
      for (const x of [103, 137]) vlek(c, [x - 5, 76, x - 5, 40, x + 5, 40, x + 5, 76], '#8fb3c4', { amp: 1.4 });
    });
    zet(g, lijf, k);
    for (const x of [103, 137]) {
      gloed(g, x, 26, 26, '255,200,90', 0.7);
      const f = Math.sin(t * 11 + x) * 2;
      vlek(g, [x - 7, 30, x + f, 8, x + 7, 30, x, 37], '#f5ad2c', { amp: 1.4, streken: 8 });
      bol(g, x, 29, 3, 5, '#ffe58a', { amp: 0.8, streken: 0 });
    }
  }

  function bij(g, t) {
    const k = begin(t, 7);
    const bloem = deel('bloem', 240, 210, (c) => {
      streep(c, [120, 208, 116, 190, 120, 176], '#7f9e68', 7);
      vlek(c, [118, 196, 96, 182, 88, 194, 104, 202], '#8fb262');
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU - Math.PI / 2;
        bol(c, 120 + Math.cos(a) * 17, 170 + Math.sin(a) * 17, 13, 13, '#ee9d93', { amp: 1.4 });
      }
      bol(c, 120, 170, 10, 10, '#f5c043', { amp: 1 });
    });
    const vleugel = deel('vleugel', 240, 210, (c) => {
      bol(c, 110, 52, 20, 32, '#c7e0e8', {}, -0.45);
      bol(c, 148, 52, 20, 32, '#d8eaee', {}, 0.45);
    });
    const lijf = deel('bijlijf', 240, 210, (c) => {
      vlek(c, [66, 104, 80, 74, 124, 66, 172, 82, 182, 108, 160, 134, 116, 142, 78, 132], '#f5c043');
      for (const x of [116, 146]) streep(c, [x + 4, 74, x - 6, 104, x + 2, 134], '#6b4a39', 13, 2.4);
      vlek(c, [178, 100, 194, 108, 178, 118], '#6b4a39', { amp: 1 });
      streep(c, [84, 78, 72, 56, 60, 52], BRUIN, 3);
      streep(c, [102, 72, 98, 48, 86, 40], BRUIN, 3);
      bol(c, 60, 52, 5, 5, BRUIN, { amp: 1, streken: 0 });
      bol(c, 86, 40, 5, 5, BRUIN, { amp: 1, streken: 0 });
      wang(c, 90, 116, 9);
    });
    om(g, 120, 208, Math.sin(t * 1.3) * 0.05, 1, 1, () => zet(g, bloem, k));
    g.save();
    g.translate(Math.sin(t * 1.7) * 18 - 4, Math.sin(t * 3.4) * 8 - 6);
    om(g, 130, 82, 0, 1, 0.78 + Math.abs(Math.sin(t * 11)) * 0.22, () => zet(g, vleugel, k));
    zet(g, lijf, k);
    oog(g, 88, 100, knip(t, 1.5), 5);
    streep(g, [72, 112, 78, 118, 87, 117], BRUIN, 2.8);
    g.restore();
  }

  function wortel(g, t) {
    const k = begin(t, 8);
    const blad = deel('wortelblad', 240, 210, (c) => {
      for (const [x, y, h] of [[108, 38, -0.6], [136, 32, 0], [164, 46, 0.6]]) bol(c, x, y, 12, 30, '#7f9e68', {}, h);
    });
    const lijf = deel('wortel', 240, 210, (c) => {
      grond(c, 100, 196, 52);
      vlek(c, [108, 70, 140, 56, 164, 76, 156, 108, 122, 148, 84, 190, 80, 186, 94, 142, 100, 96], '#ee8a34');
      for (const [a, b] of [[112, 92], [136, 110], [106, 132], [110, 154]]) streep(c, [a, b, a + 9, b + 3, a + 17, b + 1], '#b9551f', 3);
    });
    om(g, 138, 68, Math.sin(t * 2) * 0.09, 1, 1, () => zet(g, blad, k));
    zet(g, lijf, k);
  }

  // ── Vorm met rechte hoeken ──
  const vak = (x0, y0, x1, y1) => [x0, y0, x0 + 3, y0, (x0 + x1) / 2, y0, x1 - 3, y0, x1, y0, x1, y0 + 3, x1, (y0 + y1) / 2, x1, y1 - 3, x1, y1, x1 - 3, y1, (x0 + x1) / 2, y1, x0 + 3, y1, x0, y1, x0, y1 - 3, x0, (y0 + y1) / 2, x0, y0 + 3];
  const deel2 = (naam, teken) => deel(naam, 240, 210, teken);

  function muis(g, t) {
    const k = begin(t, 11);
    const staart = deel2('muisstaart', (c) => streep(c, [150, 184, 190, 188, 214, 166, 204, 140, 186, 146], '#d08f86', 8, 1.6));
    const lijf = deel2('muis', (c) => {
      grond(c, 116, 197, 66);
      vlek(c, [74, 192, 70, 152, 92, 124, 134, 124, 158, 156, 158, 192, 116, 199], '#b3a29a', { amp: 2.6 });
      bol(c, 115, 168, 26, 28, '#efe4d6');
      for (const x of [88, 142]) bol(c, x, 194, 17, 8, '#ee9d93');
    });
    const oorL = deel2('muisoorL', (c) => { bol(c, 68, 62, 32, 31, '#b3a29a'); bol(c, 70, 64, 19, 18, '#ee9d93'); });
    const oorR = deel2('muisoorR', (c) => { bol(c, 162, 62, 32, 31, '#b3a29a'); bol(c, 160, 64, 19, 18, '#ee9d93'); });
    const kop = deel2('muiskop', (c) => {
      vlek(c, [115, 62, 154, 74, 166, 108, 146, 136, 115, 148, 84, 136, 64, 108, 76, 74], '#bfafa7', { amp: 2.4 });
      wang(c, 84, 118, 11);
      wang(c, 146, 118, 11);
    });
    om(g, 150, 182, Math.sin(t * 2.2) * 0.1, 1, 1, () => zet(g, staart, k));
    zet(g, lijf, k);
    om(g, 115, 142, Math.sin(t * 1.1) * 0.05, 1, 1, () => {
      om(g, 86, 84, Math.sin(t * 1.7) * 0.07, 1, 1, () => zet(g, oorL, k));
      om(g, 144, 84, -Math.sin(t * 1.4) * 0.07, 1, 1, () => zet(g, oorR, k));
      zet(g, kop, k);
      oog(g, 97, 100, knip(t, 0.3), 5);
      oog(g, 133, 100, knip(t, 0.3), 5);
      bol(g, 115, 119, 8, 6, '#d9626f', { amp: 1, streken: 6 });
      streep(g, [105, 130, 115, 135, 125, 130], BRUIN, 2.6);
      for (const s of [-1, 1]) {
        streep(g, [115 + s * 14, 121, 115 + s * 44, 115], '#8a746a', 1.8);
        streep(g, [115 + s * 14, 126, 115 + s * 43, 130], '#8a746a', 1.8);
      }
    });
    for (const x of [99, 131]) bol(g, x, 160, 9, 8, '#ee9d93', { amp: 1, streken: 6 });
  }

  function muts(g, t) {
    const k = begin(t, 12);
    const lijf = deel2('muts', (c) => {
      grond(c, 120, 194, 84);
      vlek(c, [56, 162, 58, 114, 82, 76, 120, 62, 158, 76, 182, 114, 184, 162, 120, 170], '#d9502f', { amp: 2.6 });
      for (const x of [92, 120, 148]) streep(c, [x, 82, x + (x - 120) * 0.25, 114, x + (x - 120) * 0.35, 148], '#b9401f', 4, 2);
      vlek(c, [46, 152, 120, 144, 194, 152, 196, 184, 120, 194, 44, 184], '#ee9d93', { amp: 2.4 });
      for (let x = 62; x <= 180; x += 20) streep(c, [x, 156, x - 3, 182], '#fffaf0', 4.5, 1.4);
    });
    const pom = deel2('pompon', (c) => bol(c, 120, 48, 28, 26, '#f6efe0', { amp: 8 }));
    zet(g, lijf, k);
    om(g, 120, 68, Math.sin(t * 2.5) * 0.14, 1, 1 + Math.sin(t * 5) * 0.02, () => zet(g, pom, k));
  }

  function vos(g, t) {
    const k = begin(t, 13);
    const staart = deel2('vosstaart', (c) => {
      vlek(c, [146, 188, 174, 152, 192, 108, 214, 94, 228, 126, 220, 172, 188, 194], '#e07b34', { amp: 3 });
      vlek(c, [194, 110, 214, 94, 226, 118, 214, 128, 198, 126], '#fff6e6');
    });
    const lijf = deel2('vos', (c) => {
      grond(c, 112, 197, 76);
      vlek(c, [72, 194, 78, 150, 100, 118, 128, 118, 152, 150, 160, 194, 116, 199], '#e07b34', { amp: 2.6 });
      vlek(c, [98, 132, 130, 132, 134, 164, 114, 188, 96, 164], '#fff6e6');
      for (const x of [94, 136]) bol(c, x, 193, 14, 8, '#6b4a39');
    });
    const kop = deel2('voskop', (c) => {
      vlek(c, [62, 26, 80, 34, 96, 56, 84, 70, 68, 82], '#e07b34');
      vlek(c, [166, 26, 148, 34, 132, 56, 144, 70, 160, 82], '#e07b34');
      vlek(c, [70, 42, 84, 56, 74, 68], '#6b4a39', { amp: 1, streken: 6 });
      vlek(c, [158, 42, 144, 56, 154, 68], '#6b4a39', { amp: 1, streken: 6 });
      vlek(c, [114, 52, 152, 62, 176, 100, 142, 122, 114, 144, 86, 122, 52, 100, 76, 62], '#ea8a3c', { amp: 2.4 });
      vlek(c, [54, 100, 90, 104, 114, 128, 114, 144, 86, 124], '#fff6e6');
      vlek(c, [174, 100, 138, 104, 114, 128, 114, 144, 142, 124], '#fff6e6');
    });
    om(g, 152, 186, Math.sin(t * 1.8) * 0.13, 1, 1, () => zet(g, staart, k));
    zet(g, lijf, k);
    om(g, 114, 132, Math.sin(t * 0.9) * 0.06, 1, 1, () => {
      zet(g, kop, k);
      oog(g, 94, 94, knip(t, 0.8), 5);
      oog(g, 134, 94, knip(t, 0.8), 5);
      bol(g, 114, 133, 9, 7, BRUIN, { amp: 1, streken: 0 });
    });
  }

  function bal(g, t) {
    const k = begin(t, 14);
    const f = Math.abs(Math.sin(t * 2.6));
    const lijf = deel2('bal', (c) => {
      bol(c, 120, 120, 68, 68, '#fffaf0', { amp: 1.6 });
      vlek(c, [120, 56, 146, 68, 160, 102, 158, 150, 136, 182, 122, 186, 136, 150, 136, 100], '#d9502f', { amp: 1.6 });
      vlek(c, [120, 56, 90, 66, 64, 94, 54, 130, 72, 164, 82, 120, 98, 82], '#f5c043', { amp: 1.6 });
      vlek(c, [120, 56, 106, 100, 104, 150, 118, 186, 94, 180, 80, 164, 84, 118, 100, 80], '#8fb3c4', { amp: 1.6 });
      bol(c, 120, 62, 13, 9, '#9d8fc0', { amp: 1.2 });
    });
    grond(g, 120, 195, 70 - f * 22);
    om(g, 120, 188, 0, 1 + (1 - f) * 0.05, 1 - (1 - f) * 0.06, () => {
      g.translate(0, -f * 22);
      zet(g, lijf, k);
    });
  }

  function boot(g, t) {
    const k = begin(t, 15);
    const schip = deel2('boot', (c) => {
      streep(c, [118, 150, 118, 34], '#7d4f35', 6);
      vlek(c, [110, 40, 112, 92, 108, 136, 52, 136, 80, 92], '#fffaf0');
      vlek(c, [128, 52, 154, 92, 180, 136, 126, 136], '#ee9d93');
      vlek(c, [119, 30, 150, 38, 119, 50], '#f5c043', { amp: 1 });
      vlek(c, [40, 146, 120, 150, 204, 144, 176, 182, 120, 188, 68, 184], '#d9502f', { amp: 2.4 });
      streep(c, [54, 158, 120, 162, 190, 157], '#fffaf0', 4);
      for (const x of [84, 120, 154]) bol(c, x, 172, 6, 6, '#f5c043', { amp: 0.8 });
    });
    const golf = deel2('golven', (c) => {
      vlek(c, [8, 182, 40, 170, 80, 182, 120, 172, 160, 184, 200, 172, 232, 182, 228, 204, 120, 208, 12, 204], '#8fb3c4', { amp: 2.6 });
      streep(c, [30, 193, 52, 187, 74, 193], '#fffaf0', 3);
      streep(c, [142, 197, 164, 191, 186, 197], '#fffaf0', 3);
    });
    om(g, 120, 170, Math.sin(t * 1.6) * 0.06, 1, 1, () => {
      g.translate(0, Math.sin(t * 3.2) * 3);
      zet(g, schip, k);
    });
    g.save();
    g.translate(Math.sin(t * 1.6) * 6, 0);
    zet(g, golf, k);
    g.restore();
  }

  function kat(g, t) {
    const k = begin(t, 16);
    const lijf = deel2('kat', (c) => {
      grond(c, 120, 197, 72);
      vlek(c, [76, 194, 74, 150, 96, 118, 138, 118, 162, 150, 162, 194, 118, 199], '#a6a0a8', { amp: 2.6 });
      bol(c, 117, 164, 24, 30, '#efe9e2');
      for (const x of [98, 136]) bol(c, x, 193, 15, 9, '#efe9e2');
    });
    const kop = deel2('katkop', (c) => {
      vlek(c, [66, 34, 86, 40, 104, 62, 86, 76, 68, 92], '#a6a0a8');
      vlek(c, [168, 34, 148, 40, 130, 62, 148, 76, 166, 92], '#a6a0a8');
      vlek(c, [74, 48, 92, 62, 78, 74], '#ee9d93', { amp: 1, streken: 6 });
      vlek(c, [160, 48, 142, 62, 156, 74], '#ee9d93', { amp: 1, streken: 6 });
      vlek(c, [117, 58, 158, 70, 174, 102, 158, 130, 117, 142, 76, 130, 60, 102, 76, 70], '#b5afb6', { amp: 2.4 });
      for (const x of [103, 117, 131]) streep(c, [x, 64, x + (x - 117) * 0.1, 80], '#837c86', 4);
      wang(c, 82, 116, 10);
      wang(c, 152, 116, 10);
    });
    om(g, 156, 184, Math.sin(t * 2) * 0.16, 1, 1, () => streep(g, [156, 184, 192, 182, 208, 154, 200, 126, 206, 108], '#a6a0a8', 17, 2));
    zet(g, lijf, k);
    om(g, 117, 138, Math.sin(t * 1.2) * 0.05, 1, 1, () => {
      zet(g, kop, k);
      oog(g, 97, 98, knip(t, 1.3), 5.5);
      oog(g, 137, 98, knip(t, 1.3), 5.5);
      vlek(g, [110, 112, 124, 112, 117, 121], '#d9626f', { amp: 1, streken: 0 });
      streep(g, [106, 128, 112, 132, 117, 125, 122, 132, 128, 128], BRUIN, 2.4);
      for (const s of [-1, 1]) {
        streep(g, [117 + s * 22, 118, 117 + s * 58, 112], '#837c86', 1.8);
        streep(g, [117 + s * 22, 125, 117 + s * 56, 129], '#837c86', 1.8);
      }
    });
  }

  function kip(g, t) {
    const k = begin(t, 17);
    const lijf = deel2('kip', (c) => {
      grond(c, 128, 197, 70);
      for (const x of [112, 146]) {
        streep(c, [x, 168, x, 194], '#e98a2c', 6);
        streep(c, [x - 12, 196, x, 190, x + 12, 196], '#e98a2c', 4);
      }
      vlek(c, [164, 112, 190, 66, 206, 82, 202, 100, 218, 104, 196, 134], '#efe2c8');
      vlek(c, [60, 122, 88, 98, 124, 108, 172, 90, 198, 118, 176, 162, 130, 178, 86, 168, 62, 146], '#fff6e6', { amp: 2.8 });
      vlek(c, [106, 124, 140, 118, 170, 124, 156, 150, 124, 154, 108, 142], '#efe2c8');
    });
    const kop = deel2('kipkop', (c) => {
      for (const [x, y] of [[66, 48], [80, 40], [95, 48]]) bol(c, x, y, 10, 12, '#d9502f', { amp: 1.4 });
      vlek(c, [80, 52, 108, 66, 112, 100, 120, 128, 80, 136, 64, 104, 52, 82, 58, 62], '#fff6e6', { amp: 2.4 });
      vlek(c, [56, 80, 28, 90, 56, 100], '#f5a23a', { amp: 1 });
      bol(c, 60, 108, 7, 11, '#d9502f', { amp: 1 });
      wang(c, 84, 92, 9);
    });
    zet(g, lijf, k);
    const pik = t % 5 < 1.2 ? Math.abs(Math.sin((t % 5) * 7.8)) : 0;
    om(g, 98, 130, -pik * 0.38 + Math.sin(t * 1.4) * 0.03, 1, 1, () => {
      zet(g, kop, k);
      oog(g, 74, 76, knip(t, 0.6), 5);
    });
  }

  function kaas(g, t) {
    const k = begin(t, 18);
    const lijf = deel2('kaas', (c) => {
      grond(c, 120, 195, 92);
      vlek(c, [36, 172, 38, 116, 40, 112, 120, 116, 200, 118, 204, 122, 204, 172, 200, 178, 120, 188, 40, 178], '#f5b93a', { amp: 2 });
      vlek(c, [40, 114, 90, 92, 148, 70, 154, 72, 180, 94, 202, 118, 120, 120], '#fbdc7a', { amp: 2 });
      for (const [x, y, s] of [[70, 148, 13], [128, 162, 10], [168, 142, 15], [106, 134, 7], [130, 100, 8], [160, 108, 5]]) bol(c, x, y, s, s * 0.85, '#dd9a26', { amp: 1 });
    });
    om(g, 120, 184, Math.sin(t * 2) * 0.025, 1, 1 + Math.sin(t * 4) * 0.012, () => {
      zet(g, lijf, k);
      oog(g, 96, 152, knip(t, 2.2), 5);
      oog(g, 146, 156, knip(t, 2.2), 5);
      streep(g, [108, 170, 121, 178, 134, 172], BRUIN, 3);
    });
  }

  function tas(g, t) {
    const k = begin(t, 19);
    const lijf = deel2('tas', (c) => {
      streep(c, [78, 92, 82, 44, 120, 32, 158, 44, 162, 92], '#7d4f35', 11, 2);
      vlek(c, [52, 88, 120, 84, 188, 88, 198, 186, 190, 194, 120, 198, 50, 194, 42, 186], '#c9703a', { amp: 2.4 });
      vlek(c, [50, 86, 120, 82, 190, 86, 182, 130, 150, 142, 120, 146, 90, 142, 58, 130], '#e58a45', { amp: 2 });
      bol(c, 120, 140, 13, 14, '#f5c043', { amp: 1 });
      bol(c, 120, 140, 4, 5, '#7d4f35', { amp: 0.6, streken: 0 });
      for (let x = 60; x < 180; x += 16) streep(c, [x, 182, x + 8, 182], '#fbe0b8', 2.6, 0.6);
    });
    grond(g, 120, 197, 82);
    om(g, 120, 38, Math.sin(t * 2.1) * 0.05, 1, 1, () => zet(g, lijf, k));
  }

  function tent(g, t) {
    const k = begin(t, 21);
    const lijf = deel2('tent', (c) => {
      grond(c, 120, 193, 100);
      streep(c, [120, 52, 120, 20], '#7d4f35', 5);
      vlek(c, [120, 44, 150, 94, 208, 186, 204, 190, 120, 192, 36, 190, 32, 186, 90, 94], '#e07b34', { amp: 2.4 });
      vlek(c, [120, 46, 138, 110, 164, 188, 120, 190, 76, 188, 102, 110], '#f5c043', { amp: 2 });
      vlek(c, [120, 90, 132, 140, 146, 188, 120, 190, 94, 188, 108, 140], '#6b4a39', { amp: 1.6 });
      vlek(c, [120, 90, 112, 150, 92, 188, 100, 142], '#e07b34', { amp: 1.4 });
      streep(c, [36, 188, 18, 198], '#7d4f35', 4);
      streep(c, [204, 188, 222, 198], '#7d4f35', 4);
    });
    zet(g, lijf, k);
    const w = Math.sin(t * 4) * 5;
    vlek(g, [121, 20, 140, 22 + w * 0.5, 162, 28 + w, 140, 34 + w * 0.5, 121, 38], '#d9502f', { amp: 1, streken: 6 });
  }

  function sok(g, t) {
    const k = begin(t, 22);
    const lijf = deel2('sok', (c) => {
      vlek(c, [94, 58, 120, 56, 146, 58, 144, 100, 142, 124, 148, 138, 178, 150, 186, 172, 168, 190, 130, 188, 104, 170, 96, 140, 94, 100], '#e8868f', { amp: 2.4 });
      for (const y of [96, 118]) streep(c, [98, y, 120, y + 3, 140, y], '#fffaf0', 8, 1.6);
      vlek(c, [90, 52, 120, 48, 150, 52, 148, 78, 120, 80, 92, 78], '#fffaf0');
      for (let x = 100; x <= 140; x += 10) streep(c, [x, 56, x, 72], '#d9cdb4', 2.4);
      bol(c, 110, 160, 17, 16, '#d9626f', { amp: 1.4 });
      bol(c, 171, 171, 15, 18, '#d9626f', { amp: 1.4 }, -0.7);
    });
    streep(g, [12, 30, 120, 42, 228, 30], '#8a746a', 3.4);
    om(g, 120, 42, Math.sin(t * 2) * 0.1, 1, 1, () => {
      zet(g, lijf, k);
      vlek(g, vak(112, 28, 128, 64), '#f5c043', { amp: 1, streken: 6 });
    });
  }

  function sap(g, t) {
    const k = begin(t, 23);
    const glas = deel2('sap', (c) => {
      grond(c, 120, 194, 66);
      streep(c, [138, 150, 158, 70, 164, 40, 190, 28], '#d9502f', 9, 1);
      vlek(c, [66, 66, 120, 64, 174, 66, 168, 124, 160, 190, 152, 194, 88, 194, 80, 190, 72, 124], '#d6e9ee', { amp: 1.6 });
      vlek(c, [76, 96, 120, 100, 164, 96, 160, 130, 154, 184, 120, 188, 86, 184, 80, 130], '#f5a23a', { amp: 1.6 });
      streep(c, [138, 150, 154, 86], '#d9502f', 7, 0.6);
      bol(c, 72, 66, 26, 26, '#f08a24', { amp: 1.4 });
      bol(c, 72, 66, 19, 19, '#fbd58a', { amp: 1 });
      for (let i = 0; i < 6; i++) streep(c, [72, 66, 72 + Math.cos((i / 6) * TAU) * 17, 66 + Math.sin((i / 6) * TAU) * 17], '#f08a24', 2);
      streep(c, [88, 110, 94, 170], '#fffaf0', 6);
    });
    zet(g, glas, k);
    oog(g, 104, 138, knip(t, 1.8), 5);
    oog(g, 138, 138, knip(t, 1.8), 5);
    streep(g, [110, 154, 121, 162, 132, 154], BRUIN, 3);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.4 + i / 3) % 1;
      bol(g, 100 + i * 22 + Math.sin(f * 8) * 4, 182 - f * 76, 3.5, 3.5, '#fde6bb', { amp: 0.6, streken: 0 });
    }
  }

  function soep(g, t) {
    const k = begin(t, 24);
    const kom = deel2('soep', (c) => {
      grond(c, 120, 194, 94);
      streep(c, [168, 122, 214, 82], '#b9b4c4', 10);
      vlek(c, [40, 120, 120, 114, 200, 120, 186, 166, 154, 188, 120, 192, 86, 188, 54, 166], '#6fa3b8', { amp: 2.4 });
      bol(c, 120, 120, 80, 19, '#fffaf0', { amp: 1.6 });
      bol(c, 120, 121, 68, 12, '#e8772e', { amp: 1.4 });
      for (const [x, y] of [[88, 119], [118, 124], [150, 118]]) streep(c, [x - 9, y, x, y - 5, x + 9, y], '#fbd58a', 4);
      for (const x of [70, 96, 144, 170]) bol(c, x, 156 + (x % 3) * 4, 6, 6, '#fffaf0', { amp: 0.8 });
    });
    zet(g, kom, k);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.35 + i * 0.33) % 1;
      const x = 90 + i * 30;
      g.globalAlpha = Math.sin(f * Math.PI) * 0.9;
      const y = 104 - f * 46;
      streep(g, [x, y, x + 10, y - 12, x - 4, y - 26, x + 6, y - 40], '#b9c9cf', 5);
    }
    g.globalAlpha = 1;
    oog(g, 104, 150, knip(t), 5);
    oog(g, 138, 150, knip(t), 5);
    streep(g, [111, 164, 121, 171, 131, 164], BRUIN, 3);
  }

  function roos(g, t) {
    const k = begin(t, 25);
    const steel = deel2('roossteel', (c) => {
      grond(c, 120, 197, 50);
      streep(c, [120, 198, 124, 160, 118, 120, 120, 96], '#5f7f48', 8);
      bol(c, 92, 150, 28, 13, '#7f9e68', {}, 0.5);
      bol(c, 150, 136, 28, 13, '#7f9e68', {}, -0.5);
      streep(c, [72, 140, 92, 150, 116, 162], '#5f7f48', 3);
      streep(c, [170, 126, 150, 136, 124, 148], '#5f7f48', 3);
    });
    const bloem = deel2('roos', (c) => {
      for (const [x, y] of [[92, 74], [148, 74], [120, 52], [100, 98], [142, 98]]) bol(c, x, y, 27, 25, '#c9402f', { amp: 2.4 });
      bol(c, 120, 80, 36, 33, '#dd5540', { amp: 2 });
      streep(c, [96, 82, 110, 104, 136, 102, 146, 80, 132, 62, 108, 64, 104, 82, 118, 92, 132, 84, 128, 72, 116, 72, 118, 80], '#a83224', 4);
    });
    om(g, 120, 198, Math.sin(t * 1.4) * 0.06, 1, 1, () => {
      zet(g, steel, k);
      zet(g, bloem, k);
    });
  }

  function raam(g, t) {
    const k = begin(t, 26);
    const kozijn = deel2('raam', (c) => {
      vlek(c, vak(48, 34, 192, 180), '#a9714b', { amp: 2 });
      vlek(c, vak(62, 48, 178, 166), '#bfdce6', { amp: 1.4 });
      vlek(c, [62, 166, 62, 140, 92, 128, 122, 144, 150, 132, 178, 142, 178, 166], '#8fab75', { amp: 1.4 });
      vlek(c, vak(36, 180, 204, 194), '#c98d5f', { amp: 1.4 });
    });
    const kruis = deel2('raamkruis', (c) => {
      streep(c, [120, 48, 120, 166], '#a9714b', 8, 0.8);
      streep(c, [62, 108, 178, 108], '#a9714b', 8, 0.8);
      streep(c, [30, 30, 210, 30], '#7d4f35', 6);
    });
    const gordijnL = deel2('gordijnL', (c) => {
      vlek(c, [38, 32, 70, 34, 98, 32, 88, 80, 68, 120, 74, 168, 56, 176, 36, 170, 42, 100], '#e8868f', { amp: 2.4 });
      streep(c, [44, 118, 62, 124, 78, 118], '#f5c043', 6);
    });
    const gordijnR = deel2('gordijnR', (c) => {
      vlek(c, [202, 32, 170, 34, 142, 32, 152, 80, 172, 120, 166, 168, 184, 176, 204, 170, 198, 100], '#e8868f', { amp: 2.4 });
      streep(c, [196, 118, 178, 124, 162, 118], '#f5c043', 6);
    });
    zet(g, kozijn, k);
    bol(g, 82 + ((t * 7) % 78), 72, 14, 9, '#fffaf0', { amp: 2, streken: 6 });
    bol(g, 154, 72, 10, 10, '#f5c043', { amp: 1, streken: 6 });
    zet(g, kruis, k);
    om(g, 50, 34, 0, 1 + Math.sin(t * 2) * 0.04, 1, () => zet(g, gordijnL, k));
    om(g, 190, 34, 0, 1 + Math.sin(t * 2 + 1) * 0.04, 1, () => zet(g, gordijnR, k));
  }

  function rok(g, t) {
    const k = begin(t, 27);
    const lijf = deel2('rok', (c) => {
      vlek(c, [82, 66, 120, 62, 158, 66, 184, 130, 210, 176, 182, 190, 154, 176, 122, 194, 90, 176, 60, 190, 30, 176, 56, 130], '#e8868f', { amp: 3 });
      for (const [a, b] of [[94, 62], [110, 92], [132, 148], [148, 178]]) streep(c, [a, 86, b, 172], '#c9606f', 4, 2);
      vlek(c, vak(78, 52, 162, 76), '#c9606f', { amp: 1.6 });
      streep(c, [82, 64, 120, 66, 158, 64], '#f6c3bd', 5);
      for (const [x, y] of [[76, 150], [120, 130], [166, 152]]) bol(c, x, y, 7, 7, '#fffaf0', { amp: 1 });
    });
    grond(g, 120, 198, 70);
    om(g, 120, 62, Math.sin(t * 2.3) * 0.07, 1 + Math.sin(t * 4.6) * 0.03, 1, () => zet(g, lijf, k));
  }

  function peer(g, t) {
    const k = begin(t, 28);
    const lijf = deel2('peer', (c) => {
      vlek(c, [120, 46, 138, 62, 144, 96, 170, 128, 172, 164, 148, 190, 120, 194, 92, 190, 68, 164, 70, 128, 96, 96, 102, 62], '#c3c94f', { amp: 2.4 });
      streep(c, [120, 50, 118, 34, 126, 20], '#7d4f35', 6);
      bol(c, 143, 32, 19, 9, '#7f9e68', {}, -0.4);
      wang(c, 90, 152, 13);
      wang(c, 152, 152, 13);
    });
    grond(g, 120, 196, 70);
    om(g, 120, 192, Math.sin(t * 2.2) * 0.07, 1, 1, () => {
      zet(g, lijf, k);
      oog(g, 104, 134, knip(t, 0.9), 5.5);
      oog(g, 138, 134, knip(t, 0.9), 5.5);
      streep(g, [108, 154, 121, 164, 134, 154], BRUIN, 3.4);
    });
  }

  function pan(g, t) {
    const k = begin(t, 29);
    const pot = deel2('pan', (c) => {
      grond(c, 120, 194, 84);
      for (const x of [44, 196]) bol(c, x, 130, 17, 11, BRUIN, { amp: 1.4 });
      vlek(c, [54, 114, 120, 110, 186, 114, 182, 180, 170, 190, 120, 192, 70, 190, 58, 180], '#d9502f', { amp: 2.2 });
      streep(c, [60, 138, 120, 142, 180, 138], '#fffaf0', 6);
    });
    const deksel = deel2('deksel', (c) => {
      vlek(c, [50, 112, 68, 92, 120, 80, 172, 92, 190, 112, 120, 118], '#b9b4c4', { amp: 1.8 });
      bol(c, 120, 74, 14, 10, BRUIN, { amp: 1 });
    });
    zet(g, pot, k);
    const r = t % 4 < 1.4 ? Math.sin(t * 22) : 0;
    g.save();
    g.translate(0, -Math.abs(r) * 4);
    om(g, 120, 112, r * 0.04, 1, 1, () => zet(g, deksel, k));
    g.restore();
    for (const x of [76, 164]) {
      const f = (t * 0.45 + (x % 7) * 0.13) % 1;
      g.globalAlpha = Math.sin(f * Math.PI) * 0.9;
      streep(g, [x, 84 - f * 40, x + 9, 72 - f * 40, x - 2, 58 - f * 40], '#b9c9cf', 5);
    }
    g.globalAlpha = 1;
    oog(g, 100, 158, knip(t, 3), 5);
    oog(g, 140, 158, knip(t, 3), 5);
    streep(g, [108, 172, 120, 178, 132, 172], BRUIN, 3);
  }

  function pet(g, t) {
    const k = begin(t, 31);
    const lijf = deel2('pet', (c) => {
      vlek(c, [146, 128, 186, 128, 222, 146, 222, 158, 188, 160, 150, 154], '#3f6d8c', { amp: 1.8 });
      vlek(c, [42, 152, 46, 110, 74, 78, 112, 66, 150, 76, 174, 106, 178, 144, 120, 158, 76, 158], '#4f86a8', { amp: 2.4 });
      bol(c, 112, 66, 10, 7, '#d9502f', { amp: 1 });
      streep(c, [112, 72, 88, 94, 74, 126, 72, 154], '#3f6d8c', 3.6);
      streep(c, [112, 72, 136, 96, 146, 126, 146, 152], '#3f6d8c', 3.6);
      vlek(c, sterpunten(112, 116, 20), '#f5c043', { amp: 1 });
    });
    grond(g, 120, 188, 92);
    om(g, 112, 150, Math.sin(t * 1.8) * 0.06, 1, 1, () => {
      g.translate(0, Math.sin(t * 3.6) * 2);
      zet(g, lijf, k);
    });
  }

  function inktvis(g, t) {
    const k = begin(t, 32);
    const hoofd = deel2('inktvis', (c) => {
      vlek(c, [120, 28, 166, 46, 180, 94, 164, 134, 120, 144, 76, 134, 60, 94, 74, 46], '#9d8fc0', { amp: 2.6 });
      wang(c, 82, 112, 11);
      wang(c, 158, 112, 11);
      for (const [x, y] of [[96, 50], [142, 46], [118, 40]]) bol(c, x, y, 6, 5, '#b9aed6', { amp: 0.8 });
    });
    [-72, -44, -15, 15, 44, 72].forEach((dx, i) => {
      const s = Math.sin(t * 2.4 + i * 1.1) * 11;
      const x = 120 + dx * 0.75;
      streep(g, [x, 124, x + dx * 0.25 + s * 0.4, 158, x + dx * 0.5 - s * 0.3, 182, x + dx * 0.6 + s, 192], i % 2 ? '#8e7fb4' : '#9d8fc0', 15, 1.6);
    });
    g.save();
    g.translate(0, Math.sin(t * 2) * 3);
    zet(g, hoofd, k);
    for (const x of [98, 142]) {
      bol(g, x, 92, 14, 15, '#fffaf0', { amp: 1, streken: 0 });
      oog(g, x + 2, 94, knip(t, 1.6), 6);
    }
    streep(g, [108, 116, 120, 125, 132, 116], BRUIN, 3.4);
    g.restore();
  }

  function emmer(g, t) {
    const k = begin(t, 34);
    const lijf = deel2('emmer', (c) => {
      vlek(c, [10, 196, 50, 180, 120, 190, 190, 178, 232, 194, 228, 208, 120, 210, 14, 208], '#e6cfa8', { amp: 2.6 });
      vlek(c, [56, 90, 120, 94, 176, 90, 164, 150, 154, 188, 120, 194, 78, 188, 68, 150], '#4f86a8', { amp: 2.2 });
      bol(c, 116, 90, 62, 16, '#8fb3c4', { amp: 1.4 });
      bol(c, 116, 90, 52, 11, '#d9b77e', { amp: 1.4 });
      vlek(c, sterpunten(116, 140, 24), '#f5c043', { amp: 1 });
      streep(c, [192, 188, 206, 130], '#d9502f', 9);
      vlek(c, [180, 176, 200, 178, 210, 196, 192, 206, 178, 196], '#d9502f', { amp: 1.4 });
    });
    zet(g, lijf, k);
    om(g, 116, 92, Math.sin(t * 2) * 0.09, 1, 1, () => streep(g, [56, 92, 70, 42, 116, 28, 162, 42, 176, 92], '#8a746a', 5));
  }

  function appel(g, t) {
    const k = begin(t, 35);
    const lijf = deel2('appel', (c) => {
      vlek(c, [120, 70, 146, 58, 178, 70, 192, 108, 180, 154, 150, 190, 120, 182, 90, 190, 60, 154, 48, 108, 62, 70, 94, 58], '#d9502f', { amp: 2.4 });
      bol(c, 78, 96, 10, 18, '#ee8a70', { amp: 1.4 }, 0.6);
      streep(c, [120, 72, 120, 50, 130, 32], '#7d4f35', 6);
      bol(c, 148, 46, 23, 11, '#7f9e68', {}, -0.35);
      wang(c, 80, 136, 12);
      wang(c, 160, 136, 12);
    });
    grond(g, 120, 194, 72);
    om(g, 120, 188, Math.sin(t * 2) * 0.06, 1, 1, () => {
      zet(g, lijf, k);
      oog(g, 100, 116, knip(t, 2), 5.5);
      oog(g, 140, 116, knip(t, 2), 5.5);
      streep(g, [106, 136, 120, 147, 134, 136], BRUIN, 3.4);
    });
  }

  function huis(g, t) {
    const k = begin(t, 36);
    const lijf = deel2('huis', (c) => {
      grond(c, 120, 194, 98);
      vlek(c, vak(154, 44, 176, 92), '#a9714b', { amp: 1.4 });
      vlek(c, vak(60, 98, 180, 192), '#f5dfae', { amp: 2 });
      vlek(c, [38, 108, 40, 104, 120, 34, 200, 104, 202, 108, 120, 102], '#d9502f', { amp: 2.2 });
      vlek(c, [104, 192, 104, 150, 120, 138, 136, 150, 136, 192, 120, 193], '#4f86a8', { amp: 1.4 });
      bol(c, 129, 168, 3, 3, '#f5c043', { amp: 0.5, streken: 0 });
      for (const x of [68, 146]) {
        vlek(c, vak(x, 122, x + 27, 150), '#bfdce6', { amp: 1 });
        streep(c, [x + 13, 122, x + 13, 150], '#fffaf0', 3);
        streep(c, [x, 136, x + 27, 136], '#fffaf0', 3);
      }
    });
    zet(g, lijf, k);
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.25 + i / 3) % 1;
      g.globalAlpha = 1 - f;
      bol(g, 166 + f * 26 + Math.sin(f * 7) * 5, 40 - f * 32, 6 + f * 9, 5 + f * 7, '#c9d3d8', { amp: 2, streken: 4 });
    }
    g.globalAlpha = 1;
  }

  function hoed(g, t) {
    const k = begin(t, 37);
    const lijf = deel2('hoed', (c) => {
      bol(c, 120, 154, 100, 28, '#e6b866', { amp: 2.4 });
      vlek(c, [70, 154, 76, 92, 96, 68, 120, 64, 146, 68, 166, 92, 170, 154, 120, 164], '#efc67c', { amp: 2.4 });
      streep(c, [76, 132, 120, 142, 166, 132], '#d9502f', 16, 1.4);
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * TAU;
        bol(c, 158 + Math.cos(a) * 11, 132 + Math.sin(a) * 11, 9, 9, '#fffaf0', { amp: 1 });
      }
      bol(c, 158, 132, 7, 7, '#f5c043', { amp: 0.8 });
    });
    grond(g, 120, 188, 96);
    const h = t % 4.5 < 0.9 ? Math.sin((t % 4.5) / 0.9 * Math.PI) : 0;
    g.save();
    g.translate(0, -h * 14);
    om(g, 120, 160, -h * 0.14, 1, 1, () => zet(g, lijf, k));
    g.restore();
  }

  function zon(g, t) {
    const k = begin(t, 38);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + t * 0.2;
      const u = 92 + Math.sin(t * 3 + i * 2) * 4;
      streep(g, [120 + Math.cos(a) * 74, 106 + Math.sin(a) * 74, 120 + Math.cos(a) * u, 106 + Math.sin(a) * u], '#f5ad2c', 9);
    }
    const lijf = deel2('zonbol', (c) => {
      bol(c, 120, 106, 60, 60, '#f5c043', { amp: 3 });
      wang(c, 88, 122, 11);
      wang(c, 152, 122, 11);
    });
    zet(g, lijf, k);
    oog(g, 102, 96, knip(t), 5.5);
    oog(g, 138, 96, knip(t), 5.5);
    streep(g, [103, 126, 120, 140, 137, 126], BRUIN, 3.6);
  }

  function ster(g, t) {
    const k = begin(t, 39);
    const lijf = deel2('grotester', (c) => {
      vlek(c, sterpunten(120, 112, 90), '#f5ad2c', { amp: 2.4 });
      wang(c, 98, 128, 10);
      wang(c, 142, 128, 10);
    });
    om(g, 120, 112, Math.sin(t * 1.6) * 0.14, 1, 1, () => {
      zet(g, lijf, k);
      oog(g, 105, 108, knip(t, 1.1), 5);
      oog(g, 135, 108, knip(t, 1.1), 5);
      streep(g, [108, 130, 120, 139, 132, 130], BRUIN, 3.2);
    });
  }

  // ── Plaatjes voor het menu en de spelletjes ──

  // Een houten blok met een letter of cijfer.
  function blok(g, t, x, y, s, teken, kleur, scheef = 0) {
    const k = beeldje(t);
    const d = deel('blok-' + kleur, 100, 100, (c) => {
      vlek(c, vak(10, 10, 90, 90), kleur, { amp: 2.2 });
      vlek(c, vak(20, 20, 80, 80), '#fffcf4', { amp: 1.6 });
    });
    om(g, x, y, scheef, s, s, () => {
      g.save();
      g.translate(x - 50, y - 50);
      zet(g, d, k);
      g.restore();
      g.fillStyle = BRUIN;
      g.font = `700 ${teken.length > 1 ? 38 : 50}px Andika, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(teken, x, y - 3);
    });
  }

  function blokken(g, t, [a, b, c]) {
    begin(t, 41);
    grond(g, 150, 232, 130);
    blok(g, t, 92, 180, 1.05, a, '#8fb3c4', Math.sin(t * 1.3) * 0.03);
    blok(g, t, 206, 180, 1.05, b, '#ee9d93', -Math.sin(t * 1.1) * 0.03);
    blok(g, t, 150, 78 + Math.sin(t * 2) * 4, 1.05, c, '#f5c043', Math.sin(t * 1.7) * 0.1);
  }

  const schaal = (g, x, y, s, teken) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    teken();
    g.restore();
  };

  const iconen = {
    naam: (g, t) => {
      begin(t, 42);
      [['I', '#8fb3c4'], ['m', '#ee9d93'], ['r', '#f5c043'], ['e', '#8fb262']].forEach(([l, kleur], i) =>
        blok(g, t, 30 + i * 60, 105 + Math.sin(t * 2.4 + i) * 8, 0.66, l, kleur, Math.sin(t * 1.5 + i) * 0.06));
    },
    plaatje: (g, t) => {
      schaal(g, 0, 34, 0.56, () => maan(g, t));
      schaal(g, 108, 66, 0.56, () => vis(g, t));
      blok(g, t, 126, 42, 0.74, 'm', '#f5c043');
    },
    niet: (g, t) => {
      schaal(g, 2, 6, 0.5, () => appel(g, t));
      schaal(g, 118, 6, 0.5, () => appel(g, t + 0.4));
      schaal(g, 2, 104, 0.5, () => appel(g, t + 0.9));
      schaal(g, 118, 104, 0.5, () => kip(g, t));
      begin(t, 43);
      streep(g, ring(179, 157, 56, 50, 12).concat(ring(179, 157, 56, 50, 12).slice(0, 4)), '#d9502f', 6, 3);
    },
    woord: (g, t) => {
      begin(t, 44);
      ['v', 'i', 's'].forEach((l, i) => blok(g, t, 46 + i * 74, 154, 0.82, l, ['#8fb3c4', '#f5c043', '#8fb3c4'][i]));
      schaal(g, 54, -4, 0.55, () => vis(g, t));
    },
    klank: (g, t) => {
      schaal(g, -6, 2, 0.55, () => muis(g, t));
      schaal(g, 110, 6, 0.55, () => maan(g, t));
      begin(t, 45);
      blok(g, t, 120, 158 + Math.sin(t * 2) * 4, 0.92, '?', '#ee9d93', Math.sin(t * 1.4) * 0.08);
    },
    cijfer: (g, t) => {
      begin(t, 46);
      blok(g, t, 118, 100 + Math.sin(t * 1.8) * 4, 1.5, '7', '#8fb3c4', Math.sin(t) * 0.05);
      begin(t, 47);
      streep(g, ring(172, 138, 36, 36, 10).concat(ring(172, 138, 36, 36, 10).slice(0, 4)), '#7d4f35', 9, 2);
      streep(g, [196, 166, 222, 196], '#7d4f35', 14);
    },
    hoeveel: (g, t) => {
      schaal(g, 0, 0, 0.5, () => appel(g, t));
      schaal(g, 118, 0, 0.5, () => appel(g, t + 0.4));
      schaal(g, 58, 56, 0.5, () => appel(g, t + 0.9));
      begin(t, 48);
      blok(g, t, 120, 180, 0.66, '3', '#f5c043');
    },
    trein: (g, t) => {
      schaal(g, 0, 30, 0.82, () => loco(g, t, true));
      schaal(g, 122, 30, 0.82, () => wagon(g, t, '1', 0, true));
    },
    raket: (g, t) => schaal(g, 62, 4, 0.66, () => raket(g, t, 1)),
  };

  // ── Trein en raket ──
  function wiel(g, x, y, hoek) {
    bol(g, x, y, 17, 17, BRUIN, { amp: 1.4, streken: 6 });
    bol(g, x, y, 7, 7, '#e6cfa8', { amp: 0.8, streken: 0 });
    streep(g, [x, y, x + Math.cos(hoek) * 13, y + Math.sin(hoek) * 13], '#e6cfa8', 3);
  }

  // Vak van 150 × 150; getal null = lege wagon.
  function wagon(g, t, getal, kleurNr = 0, rijdt = false) {
    const k = begin(t, 49);
    const kleur = ['#8fb3c4', '#ee9d93', '#f5c043', '#8fb262', '#9d8fc0'][kleurNr % 5];
    const bak = deel('wagon-' + kleur, 150, 150, (c) => {
      streep(c, [0, 108, 150, 108], '#8a746a', 6);
      vlek(c, vak(12, 34, 138, 110), kleur, { amp: 2.4 });
      vlek(c, vak(30, 44, 120, 100), '#fffcf4', { amp: 1.8 });
    });
    const hop = rijdt ? Math.sin(t * 12 + kleurNr) * 1.5 : 0;
    g.save();
    g.translate(0, hop);
    zet(g, bak, k);
    g.fillStyle = getal == null ? '#c9b89c' : BRUIN;
    g.font = '700 56px Andika, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(getal ?? '?', 75, 70);
    g.restore();
    const a = rijdt ? t * 8 : 0;
    wiel(g, 42, 120, a);
    wiel(g, 108, 120, a);
  }

  function loco(g, t, rijdt = false) {
    const k = begin(t, 50);
    const lijf = deel('loco', 150, 150, (c) => {
      vlek(c, vak(78, 26, 142, 110), '#d9502f', { amp: 2.4 });
      vlek(c, vak(90, 40, 130, 70), '#bfdce6', { amp: 1.4 });
      vlek(c, [14, 66, 50, 60, 90, 64, 90, 110, 50, 112, 14, 108], '#e8772e', { amp: 2 });
      vlek(c, vak(30, 36, 52, 66), BRUIN, { amp: 1.4 });
      vlek(c, vak(70, 18, 148, 34), '#7d4f35', { amp: 1.4 });
      bol(c, 16, 86, 11, 13, '#f5c043', { amp: 1 });
    });
    g.save();
    g.translate(0, rijdt ? Math.sin(t * 12) * 1.5 : 0);
    zet(g, lijf, k);
    oog(g, 44, 82, knip(t), 4.5);
    oog(g, 68, 82, knip(t), 4.5);
    streep(g, [46, 96, 56, 102, 66, 96], BRUIN, 3);
    g.restore();
    for (let i = 0; i < 3; i++) {
      const f = (t * (rijdt ? 0.9 : 0.35) + i / 3) % 1;
      g.globalAlpha = 1 - f;
      bol(g, 41 + f * 30, 30 - f * 28, 6 + f * 9, 5 + f * 7, '#c9d3d8', { amp: 2, streken: 4 });
    }
    g.globalAlpha = 1;
    const a = rijdt ? t * 8 : 0;
    wiel(g, 42, 120, a);
    wiel(g, 112, 120, a);
  }

  // Vak van 170 × 290.
  function raket(g, t, vuur = 0) {
    const k = begin(t, 51);
    if (vuur) {
      const u = 40 + Math.sin(t * 24) * 9;
      vlek(g, [60, 212, 70, 228, 85, 222 + u, 100, 228, 110, 212, 85, 218], '#f5ad2c', { amp: 4, streken: 10 });
      vlek(g, [72, 214, 85, 214 + u * 0.6, 98, 214], '#ffe58a', { amp: 2, streken: 4 });
    }
    const lijf = deel('raket', 170, 290, (c) => {
      vlek(c, [52, 150, 20, 196, 18, 224, 52, 206], '#d9502f', { amp: 1.6 });
      vlek(c, [118, 150, 150, 196, 152, 224, 118, 206], '#d9502f', { amp: 1.6 });
      vlek(c, [85, 12, 118, 56, 126, 130, 112, 210, 85, 214, 58, 210, 44, 130, 52, 56], '#f4eee0', { amp: 2.4 });
      vlek(c, [85, 12, 104, 34, 115, 56, 85, 60, 55, 56, 66, 34], '#d9502f', { amp: 1.6 });
      bol(c, 85, 102, 27, 27, '#d9502f', { amp: 1.4 });
      bol(c, 85, 102, 20, 20, '#bfdce6', { amp: 1 });
      streep(c, [58, 182, 85, 186, 112, 182], '#8fb3c4', 8);
    });
    zet(g, lijf, k);
    oog(g, 77, 100, knip(t), 4);
    oog(g, 93, 100, knip(t), 4);
    streep(g, [79, 111, 85, 115, 91, 111], BRUIN, 2.6);
  }

  // Vak van 100 × 110: een wolkje met een cijfer.
  function cijferwolk(g, t, getal, i = 0) {
    const k = begin(t, 52);
    const leeg = getal == null;
    const d = deel(leeg ? 'cwolk-leeg' : 'cwolk', 100, 110, (c) => {
      vlek(c, [10, 72, 8, 48, 26, 38, 32, 18, 56, 14, 70, 30, 88, 36, 94, 60, 82, 82, 56, 88, 30, 86], leeg ? '#fbe2a0' : '#d9e9ef', { amp: 2.6 });
    });
    g.save();
    g.translate(0, Math.sin(t * 2 + i) * 3);
    zet(g, d, k);
    g.fillStyle = leeg ? '#b9a06c' : BRUIN;
    g.font = `700 ${getal >= 10 ? 36 : 44}px Andika, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(getal ?? '?', 50, 52);
    g.restore();
  }

  // ── Oogpauze ──
  // Vak van 480 × 300.
  function tenen(g, t) {
    const k = begin(t, 53);
    for (const [spiegel, f] of [[-1, 0], [1, 1.6]]) {
      g.save();
      g.translate(240 + spiegel * 105, 0);
      g.scale(spiegel, 1);
      const voet = deel('voet', 200, 300, (c) => {
        vlek(c, [44, 108, 92, 90, 150, 100, 166, 150, 146, 220, 140, 296, 70, 296, 66, 220, 42, 160], '#f2c3a2', { amp: 3 });
      });
      g.save();
      g.translate(-100, 0);
      zet(g, voet, k);
      g.restore();
      [[-44, 74, 24], [-6, 64, 18], [24, 68, 16], [48, 80, 14], [66, 98, 12]].forEach(([x, y, s], i) => {
        const w = Math.max(0, Math.sin(t * 5 + i * 0.9 + f)) * 12;
        bol(g, x, y - w, s, s * 1.25, '#f2c3a2', { amp: 1.6, streken: 10 });
        bol(g, x, y - w - s * 0.55, s * 0.5, s * 0.4, '#f8ddd0', { amp: 0.8, streken: 0 });
      });
      g.restore();
    }
  }

  function buiten(g, t) {
    const k = begin(t, 54);
    const zicht = deel('buiten', 480, 300, (c) => {
      vlek(c, vak(30, 10, 450, 280), '#a9714b', { amp: 3 });
      vlek(c, vak(48, 26, 432, 262), '#cfe6ee', { amp: 2 });
      vlek(c, [48, 196, 110, 140, 180, 188, 250, 150, 340, 200, 432, 160, 432, 262, 48, 262], '#c6d3b2', { amp: 2 });
      vlek(c, [48, 232, 130, 204, 220, 236, 320, 214, 432, 236, 432, 262, 48, 262], '#8fab75', { amp: 2 });
      streep(c, [350, 216, 350, 196], '#7d4f35', 5);
      bol(c, 350, 186, 14, 18, '#6f8f58');
      bol(c, 376, 70, 26, 26, '#f5c043');
    });
    const lijst = deel('buitenkruis', 480, 300, (c) => {
      streep(c, [240, 26, 240, 262], '#a9714b', 10, 1);
      vlek(c, vak(16, 272, 464, 294), '#c98d5f', { amp: 2 });
    });
    zet(g, zicht, k);
    for (const [s, y, start] of [[14, 70, 60], [9, 104, 250]]) bol(g, 70 + ((t * s + start) % 330), y, 34, 15, '#fffaf0', { amp: 3, streken: 10 });
    for (let i = 0; i < 2; i++) {
      const x = 80 + ((t * 30 + i * 150) % 320);
      const y = 110 + i * 26 + Math.sin(t * 2 + i) * 8;
      const v = Math.sin(t * 9 + i) * 6;
      streep(g, [x - 12, y - v, x, y, x + 12, y - v], BRUIN, 3);
    }
    zet(g, lijst, k);
  }

  return {
    figuren: { maan, vis, boom, mol, kikker, taart, bij, wortel, muis, muts, vos, bal, boot, kat, kip, kaas, tas, tent, sok, sap, soep, roos, raam, rok, peer, pan, pet, inktvis, emmer, appel, huis, hoed, zon, ster },
    iconen, blokken, blok, wagon, loco, raket, cijferwolk, tenen, buiten,
  };
})();
