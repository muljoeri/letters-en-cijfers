'use strict';
// Het scherm voor ouders: pauzes, niveaus en zelf inspreken.

const Ouder = (() => {
  const vak = document.getElementById('ouderscherm');
  const VOORBEELD = {
    m: 'maan', n: 'noot', s: 'sok', f: 'fiets', v: 'vis', z: 'zon', r: 'roos', l: 'lamp', h: 'huis', w: 'wortel',
    k: 'kat', t: 'tas', p: 'pan', b: 'bal', d: 'dak', i: 'ik', a: 'appel', e: 'emmer', o: 'mol', u: 'muts',
    aa: 'maan', oo: 'boom', ee: 'peer', oe: 'soep', ui: 'muis', ij: 'bij', j: 'jas', ie: 'drie',
  };
  const GROEPEN = [
    ['Klanken', (id) => id.startsWith('k_')],
    ['Woorden', (id) => id.startsWith('w_')],
    ['Getallen', (id) => /^n\d+$/.test(id)],
    ['Zinnen van de verteller', (id) => !/^([kw]_|n\d)/.test(id)],
  ];
  let open = false;
  let stopOpname = null;
  let klok = 0;
  let melding = null;

  const vlag = (aan) => {
    try {
      if (aan === undefined) return !!sessionStorage.getItem('ouder');
      if (aan) sessionStorage.setItem('ouder', '1');
      else sessionStorage.removeItem('ouder');
    } catch { /* niet beschikbaar */ }
    return false;
  };
  const meld = (tekst) => { melding.textContent = tekst; melding.hidden = !tekst; };

  function bewaarOpname(id, opname) {
    Geluid.zetEigen(id, opname);
    Opslag.bewaar('op-' + id, opname).then((ok) => {
      if (opname && !ok) meld(Opslag.online ? 'Let op: deze opname staat alleen op dit apparaat.' : 'Let op: deze opname kon niet worden bewaard. Na het sluiten is hij weg.');
    });
  }

  function rij(id) {
    const tekst = id.startsWith('k_') ? `${id.slice(2)}   (zoals in ${VOORBEELD[id.slice(2)] || id.slice(2)})` : window.STEM[id].t;
    const el = maak('div', 'regel' + (Geluid.heeftEigen(id) ? ' eigen' : ''));
    maak('span', 'wat', el, tekst);
    const luister = maak('button', '', el, '▶ Luister');
    luister.addEventListener('click', () => { Geluid.wek(); Geluid.zeg([id], { rang: 3 }); });
    const op = maak('button', 'opneem', el, '● Spreek in');
    op.addEventListener('click', () => neem(id, el, op));
    const kies = maak('label', 'bestand', el, 'Bestand');
    const veld = maak('input', '', kies);
    veld.type = 'file';
    veld.accept = 'audio/*';
    veld.addEventListener('change', async () => {
      const f = veld.files[0];
      if (!f) return;
      try {
        bewaarOpname(id, await Geluid.verwerk(f));
        el.replaceWith(rij(id));
        Geluid.zeg([id], { rang: 3 });
      } catch {
        meld('Dat bestand kon ik niet lezen. Probeer een MP3 of WAV.');
      }
    });
    if (Geluid.heeftEigen(id)) {
      const weg = maak('button', '', el, '✕ Wis mijn opname');
      weg.addEventListener('click', () => { bewaarOpname(id, null); el.replaceWith(rij(id)); });
    }
    return el;
  }

  async function neem(id, el, knopje) {
    if (stopOpname) {
      clearTimeout(klok);
      const stop = stopOpname;
      stopOpname = null;
      try {
        bewaarOpname(id, await stop.fn());
        stop.el.replaceWith(rij(stop.id));
        Geluid.zeg([stop.id], { rang: 3 });
      } catch {
        stop.knopje.textContent = '● Spreek in';
        stop.knopje.classList.remove('bezig');
        meld('Ik hoorde niets. Probeer het nog eens, iets dichter bij de microfoon.');
      }
      return;
    }
    meld('');
    try {
      // Na toestemming kan de pagina opnieuw laden; dan openen we dit scherm weer.
      vlag(true);
      const fn = await Geluid.neemOp();
      stopOpname = { fn, id, el, knopje };
      knopje.textContent = '■ Stop';
      knopje.classList.add('bezig');
      klok = setTimeout(() => neem(id, el, knopje), 7000);
    } catch {
      meld('De microfoon ging niet open. Gaf je net toestemming? Dan laadt de pagina even opnieuw: druk daarna nog eens op "Spreek in". Lukt het niet, neem het dan op met je telefoon en kies het met "Bestand".');
    }
  }

  function sectie(titel) {
    const s = maak('section', '', vak.firstChild);
    maak('h2', '', s, titel);
    return s;
  }

  function bouw() {
    vak.textContent = '';
    const blad = maak('div', 'blad', vak);
    const kop = maak('header', '', blad);
    maak('h1', '', kop, 'Voor ouders');
    maak('button', 'sluit', kop, 'Terug naar het spel').addEventListener('click', sluit);
    melding = maak('p', 'melding', blad);
    melding.hidden = true;
    melding.setAttribute('role', 'status');

    const p = sectie('Oogpauze');
    maak('p', '', p, 'Na zoveel minuten spelen: naar de tenen kijken, dan ver naar buiten en aftellen.');
    for (const m of [10, 15, 20]) {
      const l = maak('label', 'keus', p);
      const r = maak('input', '', l);
      r.type = 'radio';
      r.name = 'pauze';
      r.checked = instellingen.pauze === m;
      r.addEventListener('change', () => { instellingen.pauze = m; bewaarInstellingen(); });
      l.append(` ${m} minuten`);
    }
    maak('button', '', p, 'Probeer de pauze nu').addEventListener('click', () => { sluit(); oogpauze(); });
    maak('p', 'klein', p, 'Het Nederlandse advies (2025) voor 4 tot 8 jaar is ook: hoogstens ongeveer een uur schermtijd per dag, alle schermen samen. Het spel stopt daar niet vanzelf mee.');

    const g = sectie('Geluidjes');
    const l = maak('label', 'keus', g);
    const vink = maak('input', '', l);
    vink.type = 'checkbox';
    vink.checked = instellingen.effecten;
    vink.addEventListener('change', () => { instellingen.effecten = vink.checked; bewaarInstellingen(); });
    l.append(' Zachte plopjes en applaus');

    const n = sectie('Niveau per spelletje (1 makkelijk, 4 moeilijk)');
    for (const s of [...SPELLEN.letters, ...SPELLEN.cijfers]) {
      const r = maak('div', 'regel', n);
      maak('span', 'wat', r, s.naam);
      const min = maak('button', '', r, '−');
      const getal = maak('b', '', r, String(niveauVan(s.id)));
      const plus = maak('button', '', r, '+');
      const zet = (v) => { voortgang.niveau[s.id] = Math.max(1, Math.min(4, v)); getal.textContent = niveauVan(s.id); bewaarVoortgang(); };
      min.addEventListener('click', () => zet(niveauVan(s.id) - 1));
      plus.addEventListener('click', () => zet(niveauVan(s.id) + 1));
    }

    const st = sectie('Stem en klanken');
    maak('p', '', st, 'De verteller is een computerstem. Klinkt iets niet goed, of doet de juf het anders? Spreek het zelf in: jouw opname gaat dan voor. Begin met de klanken, die zijn het belangrijkst.');
    for (const [titel, hoort] of GROEPEN) {
      const d = maak('details', '', st);
      const ids = Object.keys(window.STEM).filter(hoort);
      maak('summary', '', d, `${titel} (${ids.length})`);
      d.open = titel === 'Klanken';
      for (const id of ids) d.append(rij(id));
    }
    maak('p', 'klein', blad, 'Stem: Supertonic 3 van Supertone. Letters: Andika van SIL.');
  }

  function toon() {
    open = true;
    Geluid.stil();
    bouw();
    vak.hidden = false;
    vak.scrollTop = 0;
  }
  function sluit() {
    open = false;
    if (stopOpname) { clearTimeout(klok); stopOpname.fn().catch(() => {}); stopOpname = null; }
    vlag(false);
    vak.hidden = true;
    Geluid.stil();
    invoer();
  }

  return { open: toon, sluit, get isOpen() { return open; }, get wasOpen() { return vlag(); } };
})();
