'use strict';
// Geluid: de verteller, je eigen opnames en een paar zachte effecten.

const Geluid = (() => {
  const RATE = 24000;           // eigen opnames: mu-law, 24 kHz, hoogstens 7 seconden
  const MAX_SEC = 7;
  let ac = null;
  let bron = null;
  let beurt = 0;
  let rang = 0;
  let spreekt = false;
  let effecten = true;
  const eigen = new Map();      // id -> { rate, data (base64 mu-law) }
  const buffers = new Map();    // id -> { buf, gain }

  function wek() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const naarB64 = (u8) => {
    let s = '';
    for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
    return btoa(s);
  };
  const wacht = (ms) => new Promise((ok) => setTimeout(ok, ms));

  const muNaar = (b) => {
    const u = ~b & 0xff;
    const x = ((((u & 15) << 3) + 132) << ((u >> 4) & 7)) - 132;
    return (u & 128 ? -x : x) / 32768;
  };
  const naarMu = (v) => {
    let x = Math.max(-32635, Math.min(32635, Math.round(v * 32767)));
    const teken = x < 0 ? 128 : 0;
    x = Math.abs(x) + 132;
    let e = 7;
    for (let m = 0x4000; !(x & m) && e > 0; m >>= 1) e--;
    return ~(teken | (e << 4) | ((x >> (e + 3)) & 15)) & 0xff;
  };

  async function laad(id) {
    const al = buffers.get(id);
    if (al) return al;
    let uit;
    const o = eigen.get(id);
    if (o) {
      const u8 = bytes(o.data);
      const buf = wek().createBuffer(1, u8.length, o.rate);
      const d = buf.getChannelData(0);
      let piek = 0.01;
      for (let i = 0; i < u8.length; i++) { d[i] = muNaar(u8[i]); piek = Math.max(piek, Math.abs(d[i])); }
      uit = { buf, gain: Math.min(4, 0.8 / piek) };
    } else {
      const s = window.STEM?.[id];
      if (!s) return null;
      uit = { buf: await wek().decodeAudioData(bytes(s.a).buffer), gain: 1 };
    }
    buffers.set(id, uit);
    return uit;
  }

  function speel({ buf, gain }) {
    return new Promise((ok) => {
      const s = ac.createBufferSource();
      const v = ac.createGain();
      v.gain.value = gain;
      s.buffer = buf;
      s.connect(v).connect(ac.destination);
      let klaar = false;
      const einde = () => { if (!klaar) { klaar = true; ok(); } };
      s.onended = einde;
      s.start();
      bron = { s, einde };
      // Mocht de browser het einde niet melden, dan gaan we toch verder.
      setTimeout(einde, buf.duration * 1000 + 500);
    });
  }

  function stil() {
    beurt++;
    spreekt = false;
    rang = 0;
    if (bron) { try { bron.s.stop(); } catch { /* al klaar */ } bron.einde(); bron = null; }
  }

  // lijst: id's (een geluid), getallen (pauze in ms) en functies (iets laten oplichten).
  // hoe.rang: 0 = alleen een naam, 1 = uitleg of vraag, 2 = reactie. Lager breekt hoger niet af.
  async function zeg(lijst, hoe = {}) {
    const r = hoe.rang ?? 1;
    if (spreekt && r < rang) return false;
    stil();
    const mijn = beurt;
    spreekt = true;
    rang = r;
    for (const deel of lijst) {
      if (typeof deel === 'function') deel();
      else if (typeof deel === 'number') await wacht(deel);
      else {
        const item = await laad(deel).catch(() => null);
        if (mijn !== beurt) return false;
        if (item) { await speel(item); await wacht(70); }
      }
      if (mijn !== beurt) return false;
    }
    spreekt = false;
    rang = 0;
    return true;
  }

  // ── Zachte effecten ──
  function toon(f0, f1, t0, aan, uit, sterkte) {
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + aan + uit / 2);
    v.gain.setValueAtTime(0, t0);
    v.gain.linearRampToValueAtTime(sterkte, t0 + aan);
    v.gain.exponentialRampToValueAtTime(0.0004, t0 + aan + uit);
    o.connect(v).connect(ac.destination);
    o.start(t0);
    o.stop(t0 + aan + uit + 0.05);
  }
  function ruis(t0, duur, f0, f1, sterkte, scherpte = 1) {
    const n = Math.ceil(ac.sampleRate * duur);
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / n) * Math.PI);
    const s = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const v = ac.createGain();
    s.buffer = buf;
    f.type = 'bandpass';
    f.Q.value = scherpte;
    f.frequency.setValueAtTime(f0, t0);
    f.frequency.exponentialRampToValueAtTime(f1, t0 + duur);
    v.gain.value = sterkte;
    s.connect(f).connect(v).connect(ac.destination);
    s.start(t0);
  }
  function effect(naam) {
    if (!effecten || !ac) return;
    const t = ac.currentTime + 0.01;
    if (naam === 'plop') toon(230, 470, t, 0.015, 0.13, 0.09);
    else if (naam === 'tik') ruis(t, 0.035, 900, 700, 0.12, 2);
    else if (naam === 'warm') [196, 246.9, 293.7].forEach((f) => toon(f, f, t, 0.18, 1.1, 0.03));
    else if (naam === 'klap') for (let i = 0; i < 46; i++) ruis(t + Math.random() * 1.9, 0.05 + Math.random() * 0.03, 900 + Math.random() * 900, 800, 0.05 + Math.random() * 0.09, 0.8);
    else if (naam === 'zoef') ruis(t, 1.6, 200, 2400, 0.16, 0.7);
  }

  // ── Eigen opnames ──
  async function verwerk(blob) {
    const ruw = await wek().decodeAudioData(await blob.arrayBuffer());
    const uitLen = Math.min(Math.ceil(ruw.duration * RATE), RATE * 60);
    const off = new OfflineAudioContext(1, uitLen, RATE);
    const s = off.createBufferSource();
    s.buffer = ruw;
    s.connect(off.destination);
    s.start();
    const d = (await off.startRendering()).getChannelData(0);
    // Stilte voor en na eraf knippen.
    let piek = 0;
    for (const v of d) piek = Math.max(piek, Math.abs(v));
    if (piek < 0.01) throw new Error('stil');
    let a = 0;
    let b = d.length - 1;
    while (a < b && Math.abs(d[a]) < piek * 0.04) a++;
    while (b > a && Math.abs(d[b]) < piek * 0.04) b--;
    a = Math.max(0, a - RATE * 0.04);
    b = Math.min(d.length - 1, b + RATE * 0.1);
    const stuk = d.slice(a, Math.min(b, a + RATE * MAX_SEC));
    const u8 = new Uint8Array(stuk.length);
    for (let i = 0; i < stuk.length; i++) u8[i] = naarMu((stuk[i] * 0.9) / piek);
    return { rate: RATE, data: naarB64(u8) };
  }

  // Start een opname; geeft een functie terug die stopt en de opname oplevert.
  async function neemOp() {
    stil();
    const stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
    const rec = new MediaRecorder(stroom);
    const delen = [];
    rec.ondataavailable = (e) => delen.push(e.data);
    rec.start();
    return () => new Promise((ok, fout) => {
      rec.onstop = () => {
        stroom.getTracks().forEach((t) => t.stop());
        verwerk(new Blob(delen, { type: rec.mimeType })).then(ok, fout);
      };
      rec.stop();
    });
  }

  function zetEigen(id, opname) {
    if (opname?.data) eigen.set(id, opname);
    else eigen.delete(id);
    buffers.delete(id);
  }

  return {
    wek, zeg, stil, effect, neemOp, verwerk, zetEigen,
    heeftEigen: (id) => eigen.has(id),
    get spreekt() { return spreekt; },
    get effectenAan() { return effecten; },
    set effectenAan(v) { effecten = !!v; },
  };
})();
