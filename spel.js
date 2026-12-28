'use strict';
// Letters en cijfers met Tina. Tina praat niet: een verteller legt alles uit,
// Tina danst, wijst en denkt mee in een wolkje.

const $ = (id) => document.getElementById(id);
const TEMPO = window.TEMPO || 1;               // alleen voor het testen
const rustig = matchMedia('(prefers-reduced-motion: reduce)');
const aanraak = matchMedia('(pointer: coarse)').matches;
const alsApp = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
const nu = () => performance.now() / 1000;
const slaap = (ms) => new Promise((ok) => setTimeout(ok, ms / TEMPO));
const kiesUit = (a) => a[Math.floor(Math.random() * a.length)];
const schud = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const reeks = (van, tot) => Array.from({ length: tot - van + 1 }, (_, i) => van + i);

// ───────────────────────── Inhoud ─────────────────────────

const WOORD = {
  m: ['maan', 'mol', 'muis', 'muts'], k: ['kat', 'kip', 'kaas', 'kikker'], s: ['sok', 'sap', 'soep'],
  b: ['boom', 'bij', 'bal', 'boot'], r: ['roos', 'raam', 'rok'], v: ['vis', 'vos'], t: ['taart', 'tas', 'tent'],
  p: ['peer', 'pan', 'pet'], h: ['huis', 'hoed'], z: ['zon'], i: ['inktvis'], e: ['emmer'], a: ['appel'], w: ['wortel'],
};
// Welke letters er op elk niveau meedoen.
const LETTERSET = [
  ['m', 'k', 's'],
  ['m', 'k', 's', 'b', 'r', 'v'],
  ['m', 'k', 's', 'b', 'r', 'v', 't', 'p'],
  ['m', 'k', 's', 'b', 'r', 'v', 't', 'p', 'h', 'z', 'i', 'e', 'a'],
];
const DAGLETTERS = ['m', 'k', 's', 'i', 'b', 'r', 'v', 't', 'p', 'e', 'h', 'a'];
// Klanken die op elkaar lijken: pas op de hogere niveaus naast elkaar.
const LIJKT = { b: ['p'], p: ['b', 't'], k: ['t'], t: ['k', 'p'], v: ['w'], w: ['v'], s: ['z'], z: ['s'], e: ['i'], i: ['e'], m: [], r: [], h: [], a: ['e'] };
// Woorden in klanken: aa, oo, oe en ui zijn één klank.
const SPLITS = {
  vis: ['v', 'i', 's'], kat: ['k', 'a', 't'], zon: ['z', 'o', 'n'], mol: ['m', 'o', 'l'], tas: ['t', 'a', 's'], sok: ['s', 'o', 'k'],
  pan: ['p', 'a', 'n'], kip: ['k', 'i', 'p'], pet: ['p', 'e', 't'], vos: ['v', 'o', 's'], bal: ['b', 'a', 'l'], rok: ['r', 'o', 'k'],
  maan: ['m', 'aa', 'n'], roos: ['r', 'oo', 's'], boom: ['b', 'oo', 'm'], raam: ['r', 'aa', 'm'], kaas: ['k', 'aa', 's'], peer: ['p', 'ee', 'r'],
  muis: ['m', 'ui', 's'], huis: ['h', 'ui', 's'], soep: ['s', 'oe', 'p'], tent: ['t', 'e', 'n', 't'], muts: ['m', 'u', 't', 's'], taart: ['t', 'aa', 'r', 't'],
};
const WOORDNIVEAU = [
  ['vis', 'kat', 'zon', 'mol', 'tas', 'sok', 'pan', 'kip'],
  ['vis', 'kat', 'zon', 'mol', 'tas', 'sok', 'pan', 'kip', 'pet', 'vos', 'bal', 'rok'],
  ['pet', 'vos', 'bal', 'rok', 'maan', 'roos', 'boom', 'raam', 'kaas', 'peer'],
  ['maan', 'roos', 'boom', 'raam', 'kaas', 'muis', 'huis', 'soep', 'tent', 'muts', 'taart'],
];
// Namen om te leren spellen, per letter [klank, wat er op de tegel staat]. namen.js kan er namen bij zetten.
const NAMEN = [
  { id: 'imre', letters: [['i', 'I'], ['m', 'm'], ['r', 'r'], ['e', 'e']], start: 'naam_start', klaar: 'naam_klaar' },
  ...(window.EXTRA_NAMEN || []),
];
const SPELLEN = {
  letters: [
    { id: 'plaatje', naam: 'Zoek het plaatje' }, { id: 'klank', naam: 'Welke letter hoor je?' },
    { id: 'niet', naam: 'Wie hoort er niet bij?' }, { id: 'woord', naam: 'Zoek in het woord' },
  ],
  cijfers: [
    { id: 'cijfer', naam: 'Zoek het cijfer' }, { id: 'hoeveel', naam: 'Hoeveel zijn het?' },
    { id: 'trein', naam: 'De teltrein' }, { id: 'raket', naam: 'Aftellen' },
  ],
};
const GETALMAX = [3, 5, 8, 10];
const AANTAL = [2, 3, 3, 4];                   // aantal keuzes per niveau
const OPBOUW = [0, 0, 1];                      // de vragen van een spelletje, ten opzichte van het niveau
const VRAGEN_PER_SPEL = OPBOUW.length;
const niveauBijVraag = (basis, nr) => Math.max(1, Math.min(4, basis + OPBOUW[nr]));

const dagNummer = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const dagLetter = () => DAGLETTERS[dagNummer() % DAGLETTERS.length];

// ───────────────────────── Voortgang ─────────────────────────

const voortgang = { niveau: {}, tuin: 0, naam: 1, namen: {}, beurt: 0, moeilijk: {}, uitleg: false, dag: 0, bijgewerkt: 0 };
const instellingen = { pauze: 15, effecten: true, bijgewerkt: 0 };
const niveauVan = (id) => voortgang.niveau[id] || 1;

function bewaarVoortgang() {
  voortgang.bijgewerkt = Date.now();
  Opslag.bewaar('voortgang', voortgang);
}
function bewaarInstellingen() {
  instellingen.bijgewerkt = Date.now();
  Geluid.effectenAan = instellingen.effecten;
  Opslag.bewaar('instellingen', instellingen);
}
const geladen = { voortgang: 0, instellingen: 0 };
function laadLokaal() {
  Object.assign(voortgang, Opslag.lokaal.lees('voortgang') || {});
  Object.assign(instellingen, Opslag.lokaal.lees('instellingen') || {});
  geladen.voortgang = voortgang.bijgewerkt;
  geladen.instellingen = instellingen.bijgewerkt;
  Geluid.effectenAan = instellingen.effecten;
  for (const k of Opslag.lokaal.sleutels()) if (k.startsWith('op-')) Geluid.zetEigen(k.slice(3), Opslag.lokaal.lees(k));
}
async function laadDatabase() {
  const docs = await Opslag.verbind();
  if (!docs) return;
  for (const [naam, doel] of [['voortgang', voortgang], ['instellingen', instellingen]]) {
    const d = docs.get(naam);
    if (d && (d.bijgewerkt || 0) >= geladen[naam]) {
      Object.assign(doel, d);
      Opslag.lokaal.zet(naam, doel);
    } else if (doel.bijgewerkt) Opslag.bewaar(naam, doel);
  }
  Geluid.effectenAan = instellingen.effecten;
  for (const [k, d] of docs) if (k.startsWith('op-')) Geluid.zetEigen(k.slice(3), d);
}

// ───────────────────────── Scherm en bediening ─────────────────────────

const ui = $('ui');
const tina = { x: 1165, y: 700, s: 0.9, rust: null, draai: null, wacht: 2, denk: null, denkSinds: 0, wijs: false, kroon: false };
let schilders = [];
let generatie = 0;
let huidig = 'start';
let gekozen = null;
let bezig = false;
let feest = false;
let pauzeBezig = false;
let toetsenGebruikt = false;
let sterAantal = 0;
let nieuweSter = -9;
let begroet = false;
let appKan = false;

const actueel = (g) => g === generatie;

function maak(tag, klasse, ouder, tekst) {
  const el = document.createElement(tag);
  if (klasse) el.className = klasse;
  if (tekst != null) el.textContent = tekst;
  ouder?.append(el);
  return el;
}

// Een getekend vlak van w × h; op het scherm mag het via CSS kleiner zijn.
function doek(w, h, teken, klasse) {
  const c = document.createElement('canvas');
  c.width = w * 1.5;
  c.height = h * 1.5;
  if (klasse) c.className = klasse;
  schilders.push({ c, g: c.getContext('2d'), w, h, teken, fase: Math.random() * 3 });
  return c;
}

function knop(klasse, { naam, kies, label, ouder } = {}) {
  const el = maak('button', 'kies ' + klasse, ouder);
  el.type = 'button';
  el.naam = naam;
  el.kies = kies;
  if (label) el.setAttribute('aria-label', label);
  koppel(el);
  return el;
}
// Een kleuter schuift of glijdt vaak weg tijdens het klikken. Daarom telt het indrukken al.
// opKlik is voor knoppen die pas bij loslaten mogen werken (start: dan mag het geluid aan; huisje: niet per ongeluk).
function koppel(el) {
  el.addEventListener('pointerenter', () => { if (!pauzeBezig) richt(el, true); });
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.button || el.opKlik) return;
    toetsenGebruikt = false;
    activeer(el);
  });
  el.addEventListener('click', (e) => {
    if (!el.opKlik && e.detail) return;             // al gedaan bij het indrukken
    toetsenGebruikt = e.detail === 0;
    activeer(el);
  });
}

function richt(el, spreek) {
  if (gekozen === el) return;
  gekozen?.classList.remove('gekozen');
  gekozen = el;
  if (!el) return;
  el.classList.add('gekozen');
  invoer();
  if (spreek && el.naam) Geluid.zeg(typeof el.naam === 'function' ? el.naam() : el.naam, { rang: 0 });
}

function activeer(el) {
  invoer();
  if (pauzeBezig || !el.isConnected || el.classList.contains('weg') || (bezig && !el.altijd)) return;
  richt(el, false);
  el.kies?.(el);
}

const keuzes = () => [...document.querySelectorAll('#toneel .kies')].filter((el) => el.offsetParent && !el.classList.contains('weg'));
const midden = (el) => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };

function navigeer(dx, dy) {
  const alle = keuzes();
  if (!gekozen || !alle.includes(gekozen)) {
    richt(alle.find((el) => !el.altijd) || alle[0], true);
    return;
  }
  const [x, y] = midden(gekozen);
  let beste = null;
  let score = Infinity;
  let rond = null;
  let verste = 0;
  for (const el of alle) {
    if (el === gekozen) continue;
    const [a, b] = midden(el);
    const langs = (a - x) * dx + (b - y) * dy;
    const dwars = Math.abs((a - x) * dy) + Math.abs((b - y) * dx);
    if (dx && dwars > 80) continue;                       // links/rechts blijft in de rij
    if (langs > 8 && langs + dwars * 2.5 < score) { score = langs + dwars * 2.5; beste = el; }
    if (dx && -langs > verste) { verste = -langs; rond = el; }
  }
  if (beste || rond) {
    richt(beste || rond, true);
    Geluid.effect('tik');
  }
}

addEventListener('keydown', (e) => {
  if (Ouder.isOpen) { if (e.key === 'Escape') Ouder.sluit(); return; }
  if (e.key === 'O' && e.shiftKey) { Ouder.open(); return; }
  if (e.key === 'f' || e.key === 'F') { if (!e.repeat && !e.ctrlKey && !e.metaKey) wisselGroot(); return; }
  if (e.key === 'Escape') { if (!pauzeBezig && huidig !== 'start') toonMenu(); return; }
  const kiest = e.code === 'Space' || e.key === 'Enter';
  const pijl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!kiest && !pijl) return;
  e.preventDefault();
  if (e.repeat) return;
  toetsenGebruikt = true;
  Geluid.wek();
  invoer();
  if (pauzeBezig) return;
  if (pijl) navigeer(...pijl);
  else if (gekozen?.isConnected) activeer(gekozen);
});
addEventListener('pointerdown', () => { Geluid.wek(); invoer(); });
addEventListener('pointerup', () => Geluid.wek());       // op een aanraakscherm mag het geluid pas bij loslaten aan
addEventListener('pointermove', () => { toetsenGebruikt = false; });

function nieuwScherm(naam) {
  generatie++;
  huidig = naam;
  if (!pauzeBezig) Geluid.stil();
  ui.textContent = '';
  schilders = [];
  gekozen = null;
  bezig = false;
  feest = false;
  wacht.vraag = null;
  Object.assign(tina, { x: 1165, y: 700, s: 0.9, denk: null, wijs: false, kroon: false });
  $('huis').hidden = naam === 'start' || naam === 'menu';
  $('hoor').hidden = naam === 'start';
  $('ouderknop').hidden = naam !== 'menu';
  $('grootknop').hidden = !kanGroot || alsApp || (naam !== 'start' && naam !== 'menu');
  toonAppKnop();
  $('sterbord').hidden = !(naam in VRAGEN) && naam !== 'feest';
  $('huis').classList.remove('gekozen');
  $('hoor').classList.remove('gekozen');
  return generatie;
}

function kiesVooraf() {
  if (!toetsenGebruikt) return;
  const k = keuzes().filter((el) => !el.altijd && !el.classList.contains('ding'));
  richt(k.find((el) => el.classList.contains('tegel') || el.classList.contains('groot')) || k[0], false);
}

// ───────────────────────── Wachten, herhalen, tips ─────────────────────────

const wacht = { sinds: nu(), stap: 0, vraag: null, tips: [] };
let laatsteInvoer = nu();

// vraag: de opdracht nog eens zeggen. tips: eerst een duwtje, dan het antwoord wijzen.
function opdracht(vraag, tips = [], grenzen = [9, 10, 12, 22, 30, 40]) {
  Object.assign(wacht, { vraag, tips, grenzen, stap: 0, sinds: nu() });
}
function invoer() {
  wacht.sinds = nu();
  laatsteInvoer = nu();
}

setInterval(() => {
  if (!wacht.vraag || pauzeBezig || bezig || Geluid.spreekt || document.hidden) { wacht.sinds = nu(); return; }
  const grens = wacht.grenzen[wacht.stap];                // daarna is het stil
  if (!grens || nu() - wacht.sinds < grens / TEMPO) return;
  const stap = wacht.stap++;
  wacht.sinds = nu();
  if (stap === 1 && wacht.tips[0]) wacht.tips[0]();
  else if (stap === 2 && wacht.tips[1]) wacht.tips[1]();
  else wacht.vraag();
}, 250);

// ───────────────────────── Speeltijd en oogpauze ─────────────────────────

const speeltijd = { actief: 0, pauzes: 0, tijd: 0 };
{
  const d = Opslag.lokaal.lees('speeltijd');
  // Na vijf minuten weg geweest begint de teller opnieuw.
  if (d && Date.now() - d.tijd < 5 * 60e3) Object.assign(speeltijd, d);
  else if (d) speeltijd.pauzes = 0;
}
const bewaarTijd = () => Opslag.lokaal.zet('speeltijd', { ...speeltijd, tijd: Date.now() });
const pauzeNodig = () => speeltijd.actief >= instellingen.pauze * 60;

let tikken = 0;
setInterval(() => {
  if (document.hidden || pauzeBezig || huidig === 'start') return;
  if (nu() - laatsteInvoer > 300) speeltijd.actief = 0;             // al weg van het scherm
  else if (nu() - laatsteInvoer < 90 || Geluid.spreekt) speeltijd.actief += TEMPO;
  if (++tikken % 5 === 0) bewaarTijd();
  // Niet midden in een vraag onderbreken, tenzij het te lang duurt.
  if (speeltijd.actief > instellingen.pauze * 60 + 120 && !bezig) oogpauze().then(() => wacht.vraag?.());
}, 1000);

async function pauzeerAlsNodig() {
  if (pauzeNodig()) await oogpauze();
}

let pauzeLoopt = null;
function oogpauze() {
  pauzeLoopt ||= doePauze().finally(() => { pauzeLoopt = null; });
  return pauzeLoopt;
}

async function doePauze() {
  pauzeBezig = true;
  Geluid.stil();
  speeltijd.pauzes++;
  const vak = $('pauze');
  vak.textContent = '';
  vak.hidden = false;
  const beelden = [];
  const schilder = (teken) => {
    const c = doek(480, 300, teken);
    beelden.push(schilders.pop());            // eigen lijstje, los van het scherm eronder
    vak.textContent = '';
    vak.append(c);
  };
  pauzeBeelden = beelden;
  const getal = maak('p', 'tel');
  const zeg = async (lijst, ms) => { await Geluid.zeg(lijst, { rang: 3 }); await slaap(ms); };

  Geluid.effect('warm');
  schilder((g, t) => { g.save(); g.translate(120, 40); Plaatjes.figuren.zon(g, t); g.restore(); });
  await zeg(['pauze1'], 600);
  schilder((g, t) => Plaatjes.tenen(g, t));
  await zeg(['pauze2'], 6000);
  schilder((g, t) => Plaatjes.buiten(g, t));
  await zeg(['pauze3'], 7000);
  await zeg(['pauze4'], 400);
  vak.append(getal);
  for (let i = 10; i >= 0; i--) {
    getal.textContent = i;
    await zeg([`n${i}`], 900);
  }
  getal.remove();
  if (speeltijd.pauzes % 3 === 0) await zeg(['pauze_buiten'], 500);
  Geluid.effect('warm');
  await zeg(['pauze5'], 200);
  vak.hidden = true;
  pauzeBeelden = [];
  speeltijd.actief = 0;
  bewaarTijd();
  invoer();
  pauzeBezig = false;
}
let pauzeBeelden = [];

// ───────────────────────── Menu's ─────────────────────────

function titelKaart(klasse, naam, tekst, teken, kies, w = 300, h = 260) {
  const b = knop(klasse, { naam: [naam], label: tekst, kies });
  b.append(doek(w, h, teken), maak('span', 'titel', null, tekst));
  return b;
}
function rij(top, items, klasse = '') {
  const r = maak('div', 'rij ' + klasse, ui);
  r.style.top = top + 'px';
  r.append(...items);
  return r;
}
const licht = (el) => () => {
  el.classList.add('licht');
  setTimeout(() => el.classList.remove('licht'), 800);
};
function letterBord(k, klasse = '') {
  return maak('div', 'bord letter ' + klasse, ui, k);
}
function plaatjeKaart(woord, kies, klasse = '') {
  const b = knop('kaart ' + klasse, { naam: [`w_${woord}`], label: woord, kies });
  b.woord = woord;
  const tekst = maak('span', 'woord');
  maak('b', '', tekst, woord[0]);
  tekst.append(woord.slice(1));
  b.append(doek(240, 210, Plaatjes.figuren[woord]), tekst);
  return b;
}

function toonStart(daarna = toonMenu) {
  nieuwScherm('start');
  Object.assign(tina, { x: 640, y: 455, s: 1.15 });
  const b = knop('rond start', { label: 'Beginnen', ouder: ui, kies: () => { Geluid.wek(); Geluid.effect('plop'); daarna(); } });
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l12 7-12 7z"/></svg>';
  maak('p', 'onderschrift', ui, aanraak ? 'Tik op de knop' : 'Klik, of druk op de spatie');
  b.opKlik = true;
  richt(b, false);
}

async function toonMenu() {
  const g = nieuwScherm('menu');
  Object.assign(tina, { x: 1145, y: 695, s: 1 });
  const letter = dagLetter();

  const dag = knop('dagbord', { naam: ['menu_dag'], label: 'De letter van vandaag', ouder: ui, kies: toonDag });
  maak('span', 'dagletter', dag, letter);
  dag.append(doek(240, 210, Plaatjes.figuren[WOORD[letter][0]]));

  const groot = [
    titelKaart('groot', 'menu_letters', 'Letters', (c, t) => Plaatjes.blokken(c, t, ['a', 'b', 'c']), () => { Geluid.effect('plop'); toonNaam(); }),
    titelKaart('groot', 'menu_cijfers', 'Cijfers', (c, t) => Plaatjes.blokken(c, t, ['1', '2', '3']), () => { Geluid.effect('plop'); startRoute('cijfers'); }),
  ];
  rij(292, groot, 'ruim');

  opdracht(() => Geluid.zeg(['menu_vraag']), [
    () => Geluid.zeg([aanraak ? 'menu_vraag' : 'uitleg_knoppen']),
    () => Geluid.zeg(['menu_vraag', licht(groot[0]), 'menu_letters', 300, licht(groot[1]), 'menu_cijfers']),
  ]);
  kiesVooraf();
  await pauzeerAlsNodig();
  if (!actueel(g)) return;

  const lijst = [];
  if (!begroet) lijst.push('welkom', 200);
  begroet = true;
  if (voortgang.dag !== dagNummer()) {
    voortgang.dag = dagNummer();
    bewaarVoortgang();
    lijst.push(licht(dag), 'dag_is', `k_${letter}`, 300);
  }
  lijst.push('menu_vraag');
  if (!voortgang.uitleg && !aanraak) {
    lijst.push(400, 'uitleg_knoppen', () => { voortgang.uitleg = true; bewaarVoortgang(); });
  }
  Geluid.zeg(lijst);
}

function toonDag() {
  nieuwScherm('dag');
  const k = dagLetter();
  letterBord(k, 'hoog');
  const kaarten = schud(WOORD[k]).slice(0, 3).map((w) => plaatjeKaart(w, (el) => { el.classList.add('toon'); Geluid.zeg([`w_${w}`]); }, 'toon'));
  rij(330, kaarten);
  const terug = knop('rond verder', { label: 'Terug', ouder: ui, naam: ['naar_begin'], kies: toonMenu });
  terug.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const vertel = () => Geluid.zeg(['dag_is', `k_${k}`, 300, 'dag_zoals', ...kaarten.flatMap((c) => [licht(c), `w_${c.woord}`, 300]), 'dag_mee']);
  opdracht(vertel);
  kiesVooraf();
  vertel();
}

// ───────────────────────── Jouw naam ─────────────────────────

async function toonNaam() {
  const g = nieuwScherm('naam');
  const wie = NAMEN[(voortgang.beurt || 0) % NAMEN.length];
  const letters = wie.letters;
  const niveau = voortgang.namen?.[wie.id] || (wie.id === 'imre' ? voortgang.naam : 1) || 1;
  const vakken = letters.map(([, letter]) => maak('div', 'vak' + (niveau === 1 ? ' spook' : ''), null, niveau === 1 ? letter : ''));
  rij(128, vakken, 'krap');
  const nodig = new Set(letters.map(([, letter]) => letter.toLowerCase()));
  const vreemd = ['s', 'a', 'n', 'o', 'k', 'm', 'p'].filter((k) => !nodig.has(k));
  // Hoogstens zes tegels op een rij.
  const extra = niveau >= 3 ? schud(vreemd).slice(0, Math.max(0, Math.min(2, 6 - letters.length))).map((k) => [k, k]) : [];
  let i = 0;
  let fouten = 0;
  let geholpen = 0;
  const doel = () => letters[i][0];
  const tegels = schud([...letters, ...extra]).map(([klank, letter]) => {
    const b = knop('tegel', { label: letter, kies: (el) => kies(el) });
    b.textContent = letter;
    b.klank = klank;
    b.teken = letter;
    return b;
  });
  rij(396, tegels);
  const over = (el) => !el.classList.contains('weg');
  const juist = () => tegels.find((el) => over(el) && el.teken === letters[i][1]) || tegels.find((el) => over(el) && el.klank === doel());

  const vraag = () => Geluid.zeg(['zoek_de', `k_${doel()}`]);
  const wijs = () => {
    juist().classList.add('hint');
    tina.wijs = true;
    Geluid.zeg(['hulp_wijs', `k_${doel()}`]);
  };

  function zet(el = juist()) {
    tegels.forEach((t) => t.classList.remove('hint', 'gekozen'));
    el.classList.add('weg', 'gebruikt');
    vakken[i].textContent = letters[i][1];
    vakken[i].classList.remove('spook');
    vakken[i].classList.add('vol');
    tina.wijs = false;
    gekozen = null;
    Geluid.effect('plop');
    i++;
    fouten = 0;
  }

  async function verder(zegLetter) {
    if (i >= letters.length) return klaar();
    opdracht(vraag, [wijs, help], [7, 7, 9]);
    kiesVooraf();
    await Geluid.zeg([...(zegLetter ? [zegLetter, 250] : []), 'zoek_de', `k_${doel()}`]);
  }

  // Deze naam is geweest: de volgende keer komt de volgende, en dan door naar het eerste spelletje.
  function door() {
    voortgang.beurt = (voortgang.beurt || 0) + 1;
    bewaarVoortgang();
    if (actueel(g)) startRoute('letters', false);
  }

  // Lukt het niet, dan gaat het vanzelf verder.
  async function help() {
    bezig = true;
    geholpen++;
    await Geluid.zeg(['ik_help', `k_${doel()}`], { rang: 2 });
    if (!actueel(g)) return;
    zet();
    if (geholpen >= 2 && i < letters.length) {
      while (i < letters.length) {
        await slaap(700);
        if (!actueel(g)) return;
        const k = doel();
        zet();
        await Geluid.zeg([`k_${k}`], { rang: 2 });
      }
      await Geluid.zeg(['naam_straks'], { rang: 2 });
      if (actueel(g)) door();
      return;
    }
    bezig = false;
    verder();
  }

  function kies(el) {
    if (magNiet(el)) return;
    wacht.stap = 0;
    if (el.klank === doel()) {
      const k = el.klank;
      zet(el.teken === letters[i][1] ? el : juist());
      verder(`k_${k}`);
      return;
    }
    fouten++;
    mis(el);
    wiebel(el);
    tinaDoet('kijk');
    if (fouten >= 3) help();
    else if (fouten === 2) wijs();
    else Geluid.zeg(['bijna', 'probeer', 250, 'zoek_de', `k_${doel()}`], { rang: 2 });   // nog een keer, zonder hint
  }

  async function klaar() {
    bezig = true;
    wacht.vraag = null;
    tina.draai = 0;
    Geluid.effect('klap');
    voortgang.namen ||= {};
    voortgang.namen[wie.id] = geholpen ? niveau : Math.min(4, niveau + 1);
    bewaarVoortgang();
    await Geluid.zeg([...vakken.flatMap((v, n) => [licht(v), `k_${letters[n][0]}`]), 300, wie.klaar], { rang: 2 });
    await slaap(600);
    if (actueel(g)) door();
  }

  await pauzeerAlsNodig();
  if (!actueel(g)) return;
  opdracht(vraag, [wijs, help], [7, 7, 9]);
  kiesVooraf();
  Geluid.zeg([wie.start, 300, 'zoek_de', `k_${doel()}`]);
}

// Na een misser even niets: een kleuter tikt vaak twee keer achter elkaar.
let rustTot = 0;
const magNiet = (el) => nu() < rustTot || nu() < (el.rustTot || 0);
function mis(el) {
  rustTot = nu() + 0.8 / TEMPO;
  el.rustTot = nu() + 2.5 / TEMPO;
}

function wiebel(el) {
  el.classList.remove('schud');
  void el.offsetWidth;
  el.classList.add('schud');
  setTimeout(() => el.classList.remove('schud'), 600);
}

// ───────────────────────── De route ─────────────────────────

// Het kind kiest alleen letters of cijfers. Daarna komen de spelletjes vanzelf, van makkelijk naar moeilijk.
const soortVan = (id) => (SPELLEN.letters.some((x) => x.id === id) ? 'letters' : 'cijfers');
function startRoute(soort, metNaam = true) {
  if (soort === 'letters' && metNaam) toonNaam();
  else startSpel(SPELLEN[soort][0].id);
}

// ───────────────────────── De spelletjes ─────────────────────────

function doelLetter(spel, min) {
  const set = LETTERSET[spel.niveau - 1].filter((k) => WOORD[k].length >= min);
  const dag = dagLetter();
  let uit;
  // De letter van de dag komt in elk spelletje een keer langs.
  if (spel.nr === 1 && WOORD[dag].length >= min && spel.vorige !== dag) uit = dag;
  else {
    const pot = [];
    for (const k of set) {
      if (k === spel.vorige) continue;
      for (let n = 0; n <= Math.min(3, voortgang.moeilijk[k] || 0); n++) pot.push(k);
    }
    uit = kiesUit(pot);
  }
  spel.vorige = uit;
  return uit;
}
function woordVan(spel, k) {
  const vrij = WOORD[k].filter((w) => w !== spel.vorigWoord);
  return (spel.vorigWoord = kiesUit(vrij.length ? vrij : WOORD[k]));
}
function andereLetters(letter, n, niveau, min = 1) {
  const lijkt = LIJKT[letter] || [];
  let pot = schud(Object.keys(WOORD).filter((k) => k !== letter && WOORD[k].length >= min && (niveau > 2 || !lijkt.includes(k))));
  if (niveau > 2) {
    const moeilijk = pot.filter((k) => lijkt.includes(k)).slice(0, 1);
    pot = [...moeilijk, ...pot.filter((k) => !moeilijk.includes(k))];
  }
  return pot.slice(0, n);
}

const denkPlaatje = (w) => (g, t) => Plaatjes.figuren[w](g, t);
const denkTeken = (tekst) => (g) => {
  g.fillStyle = Krijt.BRUIN;
  g.font = '700 150px Andika, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(tekst, 120, 100);
};
function denk(teken) {
  tina.denk = teken;
  tina.denkSinds = nu();
  tina.wijs = true;
}

// Eerst alle plaatjes bij naam noemen, zodat het kind weet waaruit het kan kiezen.
const noem = (kaarten) => kaarten.flatMap((k) => [licht(k), `w_${k.woord}`, 200]);

const VRAGEN = {
  // Welk plaatje begint met de klank?
  plaatje(spel) {
    const letter = doelLetter(spel, 1);
    const goed = woordVan(spel, letter);
    const andere = andereLetters(letter, AANTAL[spel.niveau - 1] - 1, spel.niveau).map((k) => kiesUit(WOORD[k]));
    letterBord(letter);
    const kaarten = schud([goed, ...andere]).map((w) => plaatjeKaart(w, (el) => q.kies(el, w === goed)));
    rij(330, kaarten);
    const juist = kaarten.find((k) => k.woord === goed);
    const q = {
      letter,
      vraag: () => ['dit_is_letter', `k_${letter}`, 400, ...noem(kaarten), 250, 'v_plaatje', `k_${letter}`],
      kort: () => ['v_plaatje', `k_${letter}`],
      goed: () => [`w_${goed}`],
      tip1: () => ['tip_hardop', ...kaarten.flatMap((k) => [licht(k), `w_${k.woord}`, 300])],
      tip2: () => ['tip_tina', `k_${letter}`, 200, licht(juist), `w_${goed}`],
      wijs: () => { denk(denkPlaatje(goed)); juist.classList.add('hint'); },
    };
    return q;
  },

  // Alle plaatjes beginnen hetzelfde, behalve één.
  niet(spel) {
    const n = spel.niveau <= 2 ? 3 : 4;
    const letter = doelLetter(spel, n - 1);
    const vreemd = kiesUit(WOORD[andereLetters(letter, 1, spel.niveau)[0]]);
    if (spel.niveau <= 2) letterBord(letter);
    const kaarten = schud([...schud(WOORD[letter]).slice(0, n - 1), vreemd])
      .map((w) => plaatjeKaart(w, (el) => q.kies(el, w === vreemd)));
    rij(330, kaarten);
    const juist = kaarten.find((k) => k.woord === vreemd);
    const q = {
      letter,
      vraag: () => [...(spel.niveau <= 2 ? ['dit_is_letter', `k_${letter}`, 400] : []), ...noem(kaarten), 250, ...(spel.niveau <= 2 ? ['v_niet', `k_${letter}`] : ['v_niet_kaal'])],
      kort: () => (spel.niveau <= 2 ? ['v_niet', `k_${letter}`] : ['v_niet_kaal']),
      goed: () => [`w_${vreemd}`, 150, 'begint_met', `k_${vreemd[0]}`],
      tip1: () => ['tip_begin', ...kaarten.flatMap((k) => [licht(k), `k_${k.woord[0]}`, `w_${k.woord}`, 350])],
      tip2: () => ['tip_tina', ...(spel.niveau <= 2 ? ['v_niet', `k_${letter}`] : ['v_niet_kaal'])],
      wijs: () => { denk(denkTeken(letter)); juist.classList.add('hint'); },
    };
    return q;
  },

  // Zoek een klank in een geschreven woord.
  woord(spel) {
    const lijst = WOORDNIVEAU[spel.niveau - 1].filter((w) => w !== spel.vorigWoord);
    const dag = dagLetter();
    const metDag = lijst.filter((w) => SPLITS[w].includes(dag));
    const w = (spel.vorigWoord = spel.nr === 1 && metDag.length ? kiesUit(metDag) : kiesUit(lijst));
    const delen = SPLITS[w];
    let i = spel.niveau === 1 ? kiesUit([0, delen.length - 1]) : Math.floor(Math.random() * delen.length);
    if (spel.nr === 1 && delen.includes(dag)) i = delen.indexOf(dag);
    const letter = delen[i];
    const plaat = plaatjeKaart(w, () => Geluid.zeg([`w_${w}`]), 'klein boven');
    ui.append(plaat);
    const tegels = delen.map((d) => {
      const b = knop('tegel', { label: d, kies: (el) => q.kies(el, d === letter) });
      b.textContent = d;
      b.klank = d;
      return b;
    });
    rij(408, tegels, 'krap');
    // Hakken en plakken: elke klank apart, dan het woord.
    const hak = () => [...tegels.flatMap((t) => [licht(t), `k_${t.klank}`, 250]), () => tegels.forEach((t) => licht(t)()), `w_${w}`];
    const q = {
      letter,
      vraag: () => [`w_${w}`, 250, 'v_klik', `k_${letter}`],
      goed: () => [`k_${letter}`, 400, ...hak()],
      tip1: () => ['tip_hakken', ...hak()],
      tip2: () => ['tip_tina', 'zoek_de', `k_${letter}`],
      wijs: () => { denk(denkTeken(letter)); tegels.filter((t) => t.klank === letter).forEach((t) => t.classList.add('hint')); },
    };
    return q;
  },

  // Welke letter hoor je vooraan bij al deze plaatjes?
  klank(spel) {
    const np = spel.niveau <= 2 ? 2 : 3;
    const letter = doelLetter(spel, np);
    const platen = schud(WOORD[letter]).slice(0, np).map((w) => plaatjeKaart(w, () => Geluid.zeg([`w_${w}`]), 'klein'));
    rij(120, platen);
    const tegels = schud([letter, ...andereLetters(letter, AANTAL[spel.niveau - 1] - 1, spel.niveau)]).map((k) => {
      const b = knop('tegel', { label: k, kies: (el) => q.kies(el, k === letter) });
      b.textContent = k;
      b.klank = k;
      return b;
    });
    rij(408, tegels);
    const juist = tegels.find((t) => t.klank === letter);
    const samen = () => platen.flatMap((p) => [licht(p), `k_${letter}`, `w_${p.woord}`, 300]);
    const q = {
      letter,
      vraag: () => [...noem(platen), 250, 'v_klank'],
      kort: () => ['v_klank'],
      goed: () => [`k_${letter}`, 250, ...samen()],
      tip1: () => ['tip_samen', ...samen()],
      tip2: () => ['tip_tina', ...samen()],
      wijs: () => { denk(denkTeken(letter)); juist.classList.add('hint'); },
    };
    return q;
  },

  // Herken het cijfer.
  cijfer(spel) {
    const max = GETALMAX[spel.niveau - 1];
    const min = spel.niveau === 1 ? 1 : 0;
    const doel = (spel.vorige = kiesUit(reeks(min, max).filter((n) => n !== spel.vorige)));
    const tegels = cijferKeuzes(doel, min, max, AANTAL[spel.niveau - 1], spel.niveau > 2, (el) => q.kies(el, el.getal === doel));
    rij(300, tegels);
    const toonBol = () => tegels.forEach((t) => t.classList.add('tel'));
    if (spel.niveau === 1) toonBol();
    const juist = tegels.find((t) => t.getal === doel);
    const telBol = () => [...juist.querySelectorAll('i')].flatMap((b, n) => [() => b.classList.add('aan'), `n${n + 1}`, 60]);
    const q = {
      vraag: () => ['v_cijfer', `n${doel}`],
      goed: () => [`n${doel}`, ...(doel > 1 && spel.niveau < 3 ? [300, toonBol, ...telBol()] : [])],
      tip1: () => [toonBol, 'tip_bolletjes'],
      tip2: () => [toonBol, 'tip_samentellen', ...telBol(), 300, 'v_cijfer', `n${doel}`],
      wijs: () => { denk(denkTeken(String(doel))); toonBol(); juist.classList.add('hint'); },
    };
    return q;
  },

  // Tel de plaatjes.
  hoeveel(spel) {
    const max = GETALMAX[spel.niveau - 1];
    const aantal = (spel.vorige = kiesUit(reeks(spel.niveau > 2 ? 3 : 1, max).filter((n) => n !== spel.vorige)));
    const soort = (spel.vorigWoord = kiesUit(['appel', 'vis', 'bal', 'roos', 'ster', 'wortel'].filter((s) => s !== spel.vorigWoord)));
    let geteld = 0;
    const dingen = reeks(1, aantal).map(() => {
      const b = knop('ding', { label: soort, kies: (el) => {
        if (el.dataset.nr) return;
        el.dataset.nr = ++geteld;
        Geluid.zeg([`n${geteld}`]);
      } });
      b.append(doek(240, 210, Plaatjes.figuren[soort]));
      return b;
    });
    const perRij = aantal > 5 ? Math.ceil(aantal / 2) : aantal;
    rij(aantal > 5 ? 108 : 180, dingen.slice(0, perRij), 'krap');
    if (aantal > 5) rij(262, dingen.slice(perRij), 'krap');
    const tegels = cijferKeuzes(aantal, 1, Math.max(max, 3), AANTAL[spel.niveau - 1], spel.niveau > 1, (el) => q.kies(el, el.getal === aantal));
    rij(458, tegels);
    const juist = tegels.find((t) => t.getal === aantal);
    const tel = () => [
      () => { geteld = 0; dingen.forEach((d) => delete d.dataset.nr); },
      ...dingen.flatMap((d, n) => [() => { d.dataset.nr = n + 1; geteld = n + 1; licht(d)(); }, `n${n + 1}`, 80]),
    ];
    const q = {
      vraag: () => [`v_hoeveel_${soort}`],
      goed: () => [...tel(), 300, `n${aantal}`],
      tip1: () => ['tip_vinger'],
      tip2: () => ['tip_samentellen', ...tel()],
      wijs: () => { denk(denkTeken(String(aantal))); juist.classList.add('hint'); },
    };
    return q;
  },

  // Vooruit tellen: welk cijfer hoort in de lege wagon?
  trein(spel) {
    const [lengte, laag, hoog, gaten] = [[4, 1, 5, 1], [5, 0, 7, 1], [5, 0, 10, 1], [6, 0, 10, 2]][spel.niveau - 1];
    const start = kiesUit(reeks(laag, hoog - lengte + 1));
    return rijtje(spel, 'trein', reeks(start, start + lengte - 1), gaten, laag, hoog);
  },

  // Terug tellen, en dan de lucht in.
  raket(spel) {
    const [van, gaten] = [[3, 1], [5, 1], [8, 1], [10, 2]][spel.niveau - 1];
    return rijtje(spel, 'raket', reeks(0, van).reverse(), gaten, 0, van);
  },
};

function cijferKeuzes(doel, min, max, n, dichtbij, kies) {
  let pot = schud(reeks(min, max).filter((v) => v !== doel));
  if (dichtbij) pot.sort((a, b) => Math.abs(a - doel) - Math.abs(b - doel));
  return schud([doel, ...pot.slice(0, n - 1)]).map((v) => {
    const b = knop('tegel cijfer', { label: String(v), kies });
    b.getal = v;
    maak('span', '', b, String(v));
    const bol = maak('span', 'bolletjes', b);
    for (let i = 0; i < v; i++) maak('i', '', bol);
    return b;
  });
}

// De trein en de raket werken hetzelfde: een rij getallen met een of twee gaten.
function rijtje(spel, soort, getallen, aantalGaten, min, max) {
  const trein = soort === 'trein';
  const gaten = schud(reeks(1, getallen.length - 1)).slice(0, aantalGaten).sort((a, b) => a - b);
  const open = new Set(gaten);
  let rijdt = false;
  let vuur = 0;
  const vakken = getallen.map((v, i) => {
    const el = maak('div', trein ? 'wagen' : 'wolk');
    el.append(trein
      ? doek(150, 150, (g, t) => Plaatjes.wagon(g, t, open.has(i) ? null : v, i, rijdt))
      : doek(100, 110, (g, t) => Plaatjes.cijferwolk(g, t, open.has(i) ? null : v, i)));
    return el;
  });
  const voer = maak('div', trein ? 'loc' : 'raket');
  voer.append(trein ? doek(150, 150, (g, t) => Plaatjes.loco(g, t, rijdt)) : doek(170, 290, (g, t) => Plaatjes.raket(g, t, vuur)));
  const baan = rij(trein ? 190 : 128, trein ? [voer, ...vakken] : [...vakken, voer], trein ? 'baan' : 'baan lucht');

  let gat = gaten.shift();
  const tegels = () => {
    ui.querySelector('.cijferrij')?.remove();
    const t = cijferKeuzes(getallen[gat], min, max, AANTAL[spel.niveau - 1], true, kies);
    rij(440, t, 'cijferrij');
    return t;
  };
  let keus = [];
  const tel = (tot) => getallen.slice(0, tot).flatMap((v, i) => [licht(vakken[i]), `n${v}`, 90]);
  const gatLicht = () => licht(vakken[gat])();

  function kies(el) {
    if (el.getal !== getallen[gat]) return q.kies(el, false);
    open.delete(gat);
    licht(vakken[gat])();
    if (!gaten.length) return q.kies(el, true);
    gat = gaten.shift();
    Geluid.effect('plop');
    Geluid.zeg([`n${el.getal}`, 300, trein ? 'v_trein' : 'v_raket'], { rang: 2 });
    keus = tegels();
    kiesVooraf();
  }
  keus = tegels();
  const juist = () => keus.find((t) => t.getal === getallen[gat]);

  const q = {
    vraag: () => {
      const v = trein ? 'v_trein' : 'v_raket';
      if (spel.niveau > 1) return [v];
      // Op het eerste niveau tellen we het rijtje hardop, met een stilte bij het gat.
      return [...tel(gat), gatLicht, 900, ...getallen.slice(gat + 1).flatMap((n, i) => [licht(vakken[gat + 1 + i]), `n${n}`, 90]), 300, v];
    },
    goed: () => [...tel(getallen.length), 200,
      () => {
        if (trein) { rijdt = true; baan.classList.add('rijdt'); } else { vuur = 1; voer.classList.add('vliegt'); Geluid.effect('zoef'); }
      },
      trein ? 'trein_rijdt' : 'lancering', 900],
    tip1: () => ['tip_rij', ...tel(gat), gatLicht],
    tip2: () => ['tip_samentellen', ...tel(gat), gatLicht, `n${getallen[gat]}`],
    wijs: () => { denk(denkTeken(String(getallen[gat]))); juist()?.classList.add('hint'); },
  };
  return q;
}

// ───────────────────────── Een spelletje ─────────────────────────

function startSpel(id) {
  sterAantal = 0;
  nieuweSter = -9;
  vraagVolgende({ id, basis: niveauVan(id), nr: 0, missers: 0, geholpen: 0, eerste: true });
}

async function vraagVolgende(spel) {
  const g = nieuwScherm(spel.id);
  await pauzeerAlsNodig();
  if (!actueel(g)) return;
  spel.niveau = niveauBijVraag(spel.basis, spel.nr);
  const q = VRAGEN[spel.id](spel);
  let fouten = 0;
  let hulp = false;
  const wijsAan = () => {
    hulp = true;
    q.wijs();
    Geluid.zeg(q.tip2());
  };
  opdracht(() => Geluid.zeg(q.vraag()), [() => Geluid.zeg(q.tip1()), wijsAan]);

  q.kies = async (el, ok) => {
    if (magNiet(el)) return;
    wacht.stap = 0;
    if (ok) {
      bezig = true;
      wacht.vraag = null;
      Geluid.stil();
      el.classList.remove('hint', 'gekozen');
      el.classList.add('goed');
      tina.denk = null;
      tina.wijs = false;
      tina.draai = 0;
      Geluid.effect('plop');
      if (hulp) spel.geholpen++;
      if (!fouten && q.letter && voortgang.moeilijk[q.letter]) voortgang.moeilijk[q.letter]--;
      sterAantal = ++spel.nr;
      nieuweSter = nu();
      await Geluid.zeg([kiesUit(['goed1', 'goed2', 'goed3', 'goed4', 'goed5']), 200, ...q.goed(el)], { rang: 2 });
      await slaap(900);
      if (!actueel(g)) return;
      if (spel.nr >= VRAGEN_PER_SPEL) spelKlaar(spel);
      else vraagVolgende(spel);
      return;
    }
    fouten++;
    spel.missers++;
    mis(el);
    wiebel(el);
    el.classList.add('toon');
    tinaDoet('kijk');
    if (fouten === 1) {
      // Eerst gewoon nog een keer, zonder hints.
      Geluid.zeg(['bijna', ...(el.woord ? ['dat_is', `w_${el.woord}`] : []), 'probeer', 250, ...(q.kort || q.vraag)()], { rang: 2 });
      return;
    }
    // Bij de tweede fout denkt Tina mee: een keuze minder en het antwoord licht op.
    hulp = true;
    if (q.letter) voortgang.moeilijk[q.letter] = Math.min(4, (voortgang.moeilijk[q.letter] || 0) + 1);
    el.classList.add('weg');
    el.classList.remove('gekozen');
    gekozen = null;
    q.wijs();
    Geluid.zeg(['ik_help', 200, ...q.tip2()], { rang: 2 });
    kiesVooraf();
  };

  kiesVooraf();
  const uitleg = spel.eerste ? [`uitleg_${spel.id}`, 300] : [];
  spel.eerste = false;
  Geluid.zeg([...uitleg, ...q.vraag()]);
}

// Ging het makkelijk (geen hulp nodig, hoogstens een misser), dan begint het volgende keer iets moeilijker.
function nieuwNiveau(spel) {
  if (!spel.geholpen && spel.missers <= 1) return Math.min(4, spel.basis + 1);
  if (spel.geholpen >= 2) return Math.max(1, spel.basis - 1);
  return spel.basis;
}

async function spelKlaar(spel) {
  const g = nieuwScherm('feest');
  feest = true;
  bezig = true;
  Object.assign(tina, { x: 545, y: 640, s: 1.3, kroon: true, draai: 0 });
  sterAantal = VRAGEN_PER_SPEL;
  voortgang.tuin++;
  const nieuw = nieuwNiveau(spel);
  voortgang.niveau[spel.id] = nieuw;
  bewaarVoortgang();
  Geluid.effect('klap');

  const route = SPELLEN[soortVan(spel.id)];
  const volgende = route[route.findIndex((x) => x.id === spel.id) + 1];
  await slaap(300);
  if (!actueel(g)) return;
  await Geluid.zeg([...(nieuw > spel.basis ? ['niveau_op', 300] : []), volgende ? 'volgende_spel' : 'alles_klaar'], { rang: 2 });
  await slaap(volgende ? 1200 : 4000);
  if (!actueel(g)) return;
  if (volgende) startSpel(volgende.id);
  else toonMenu();
}

// ───────────────────────── Tekenen ─────────────────────────

const toneel = $('toneel');
const wereld = $('wereld');
const wg = wereld.getContext('2d');

let vlak = { x: 0, y: 0, w: 1280, h: 720, s: 1 };
function pasAan() {
  const breed = document.documentElement.clientWidth || innerWidth;
  const hoog = document.documentElement.clientHeight || innerHeight;
  const schaal = Math.min(breed / 1280, hoog / 720);
  const dicht = Math.min(window.devicePixelRatio || 1, 2);
  toneel.style.transform = `scale(${schaal})`;
  toneel.style.left = (breed - 1280 * schaal) / 2 + 'px';
  toneel.style.top = (hoog - 720 * schaal) / 2 + 'px';
  // De achtergrond vult het hele scherm, ook naast en boven het speelveld.
  const s = schaal || 1;
  vlak = { x: -(breed - 1280 * s) / 2 / s, y: -(hoog - 720 * s) / 2 / s, w: breed / s || 1280, h: hoog / s || 720, s: s * dicht };
  Object.assign(wereld.style, { left: vlak.x + 'px', top: vlak.y + 'px', width: vlak.w + 'px', height: vlak.h + 'px' });
  wereld.width = Math.round(breed * dicht) || 1280;
  wereld.height = Math.round(hoog * dicht) || 720;
}
addEventListener('resize', pasAan);

function tinaDoet(naam) { tina.rust = { naam, f: 0 }; }
function tinaStap(dt) {
  if (tina.draai != null) {
    tina.draai += dt / 1.4;
    if (tina.draai >= 1) { tina.draai = null; tinaDoet('sprongetje'); }
  } else if (tina.rust) {
    tina.rust.f += dt / 2;
    if (tina.rust.f >= 1) { tina.rust = null; tina.wacht = feest ? 0.2 : 3 + Math.random() * 4; }
  } else if ((tina.wacht -= dt) <= 0) {
    if (feest && Math.random() < 0.45) tina.draai = 0;
    else tinaDoet(kiesUit(['arabesque', 'plie', 'oor', 'kijk', 'sprongetje']));
  }
}

const sterG = $('sterdoek').getContext('2d');
const zonG = $('zondoek').getContext('2d');
let vorige = 0;
let kaartKlok = 0;

function beeld(ms) {
  requestAnimationFrame(beeld);
  const dt = Math.min(0.05, (ms - vorige) / 1000) || 0;
  vorige = ms;
  const echt = nu();
  const t = rustig.matches ? 1 : echt;           // bij "minder beweging" staat alles stil
  if (!rustig.matches || tina.draai != null) tinaStap(dt);

  if (ms - kaartKlok < 32) return;                // 30 beelden per seconde is genoeg
  kaartKlok = ms;
  wg.setTransform(vlak.s, 0, 0, vlak.s, -vlak.x * vlak.s, -vlak.y * vlak.s);
  if (!Ouder.isOpen) {
    Krijt.scene(wg, t, echt, { bloemen: voortgang.tuin, feest, tina, vlak });
    for (const s of pauzeBezig ? pauzeBeelden : schilders) {
      s.g.setTransform(1.5, 0, 0, 1.5, 0, 0);
      s.g.clearRect(0, 0, s.w, s.h);
      s.teken(s.g, t + s.fase);
    }
    sterG.setTransform(2, 0, 0, 2, 0, 0);
    sterG.clearRect(0, 0, 300, 70);
    Krijt.sterren(sterG, sterAantal, Math.max(0, Math.min(1, 1 - (echt - nieuweSter) / 0.9)), t, VRAGEN_PER_SPEL);
    zonG.setTransform(2, 0, 0, 2, 0, 0);
    zonG.clearRect(0, 0, 180, 82);
    Krijt.zonklok(zonG, Math.min(1, speeltijd.actief / (instellingen.pauze * 60)), t);
  }
}

// ───────────────────────── Volledig scherm ─────────────────────────

const kanGroot = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const isGroot = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function wisselGroot() {
  const d = document;
  const e = d.documentElement;
  try {
    const p = isGroot() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e);
    p?.catch?.(() => {});
  } catch { /* hier niet toegestaan */ }
}
function toonGrootKnop() {
  const el = $('grootknop');
  el.querySelector('path').setAttribute('d', isGroot() ? 'M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5' : 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');
  el.setAttribute('aria-label', isGroot() ? 'Volledig scherm sluiten (F)' : 'Volledig scherm (F)');
  el.title = el.getAttribute('aria-label');
}
for (const naam of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(naam, toonGrootKnop);
$('grootknop').addEventListener('pointerdown', (e) => e.preventDefault());
$('grootknop').addEventListener('click', wisselGroot);
toonGrootKnop();

// ───────────────────────── Als app op de computer ─────────────────────────

// Het icoon: Tina's hoofd op een geel vlak.
function appIcoon() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.beginPath();
  g.roundRect(6, 6, 244, 244, 56);
  g.fillStyle = '#fbe2a0';
  g.fill();
  g.clip();
  Krijt.tina(g, 133, 396, 1.12, 1, { draai: null, rust: null, wijs: false }, false);
  return c.toDataURL('image/png');
}

function toonAppKnop() {
  $('appknop').hidden = !appKan || (huidig !== 'start' && huidig !== 'menu');
}

// Alleen in de Claude-app op de computer kun je het spel als eigen app installeren.
async function zetAppOp() {
  const desktop = await window.claude?.use?.('desktop');
  if (!desktop) return;
  desktop.app?.dock.setIcon(appIcoon()).catch(() => {});
  $('appknop').addEventListener('pointerdown', (e) => e.preventDefault());
  $('appknop').addEventListener('click', async () => {
    const uit = await desktop.install.request().catch(() => 'failed');
    if (uit === 'installed' || uit === 'unavailable') { appKan = false; toonAppKnop(); }
  });
  appKan = (await desktop.install?.state()) === 'available';
  toonAppKnop();
}

// ───────────────────────── Beginnen ─────────────────────────

function laden() {
  laadLokaal();
  laadDatabase();
}

for (const [id, naam, kies] of [['huis', 'naar_begin', () => toonMenu()], ['hoor', 'nog_luisteren', () => wacht.vraag?.()]]) {
  const el = $(id);
  el.opKlik = id === 'huis';
  el.naam = [naam];
  el.kies = kies;
  el.altijd = true;
  koppel(el);
}
{
  // De knop voor ouders moet je even vasthouden, zodat hij niet per ongeluk opengaat.
  const el = $('ouderknop');
  let klok = 0;
  const los = () => { clearTimeout(klok); el.classList.remove('houdt'); };
  el.addEventListener('pointerdown', () => { el.classList.add('houdt'); klok = setTimeout(() => { los(); Ouder.open(); }, 1200); });
  el.addEventListener('pointerup', los);
  el.addEventListener('pointerleave', los);
}

toneel.addEventListener('contextmenu', (e) => e.preventDefault());
laden();
zetAppOp().catch(() => {});
pasAan();
Krijt.maakPapier();
document.fonts?.load('700 40px Andika');

function start() {
  toonStart();
  requestAnimationFrame(beeld);
  if (Ouder.wasOpen) Ouder.open();
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start();
