'use strict';
// Bewaren: op dit apparaat, en (als de pagina dat mag) ook in je eigen, afgeschermde
// deel van de database, zodat voortgang en opnames niet zomaar verdwijnen.

const Opslag = (() => {
  const VOOR = 'letterspel:';
  let verzameling = null;
  const wachtrij = new Map();   // sleutel -> laatste schrijfbelofte

  const lokaal = {
    lees(k) { try { return JSON.parse(localStorage.getItem(VOOR + k)); } catch { return null; } },
    zet(k, v) {
      try {
        if (v == null) localStorage.removeItem(VOOR + k);
        else localStorage.setItem(VOOR + k, JSON.stringify(v));
        return true;
      } catch {
        return false;                       // vol of niet toegestaan
      }
    },
    sleutels() { try { return Object.keys(localStorage).filter((k) => k.startsWith(VOOR)).map((k) => k.slice(VOOR.length)); } catch { return []; } },
  };

  // Leest alles uit de database. Geeft null als die er niet is.
  async function verbind() {
    try {
      const claude = window.claude;
      if (!claude?.use) return null;
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !user) return null;
      const id = await user.id();
      if (!id) return null;
      const c = db.collection('data/users/' + id);
      let snap = await c.get();
      if (snap.metadata?.fromCache) snap = await vanServer(c);
      if (!snap) return null;
      verzameling = c;
      return new Map(snap.docs.map((d) => [d.id, JSON.parse(JSON.stringify(d.data()))]));
    } catch {
      return null;
    }
  }

  function vanServer(c) {
    return new Promise((ok) => {
      let klaar = false;
      let stop = () => {};
      const einde = (s) => { if (!klaar) { klaar = true; stop(); ok(s); } };
      stop = c.onSnapshot((s) => { if (!s.metadata?.fromCache) einde(s); }, () => einde(null));
      setTimeout(() => einde(null), 10000);
    });
  }

  function bewaar(sleutel, waarde, { alleenHier = false } = {}) {
    const hier = lokaal.zet(sleutel, waarde);
    if (!verzameling || alleenHier) return Promise.resolve(hier);
    // Per document hoogstens een schrijfactie tegelijk.
    const vorige = wachtrij.get(sleutel) || Promise.resolve();
    const nieuwe = vorige.then(async () => {
      try {
        if (waarde == null) await verzameling.doc(sleutel).delete();
        else await verzameling.doc(sleutel).set(waarde);
        return true;
      } catch {
        return false;
      }
    });
    wachtrij.set(sleutel, nieuwe);
    return nieuwe;
  }

  return { lokaal, verbind, bewaar, get online() { return !!verzameling; } };
})();
