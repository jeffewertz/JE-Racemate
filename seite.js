{
  const alle = (s) => document.querySelectorAll(s);
  const deutsch = {};
  for (const e of alle('[data-t]')) deutsch[e.dataset.t] = e.textContent;
  let sprache = 'de', ton = null, knopf = null, downloads = 0;

  const stopp = () => {
    ton?.pause();
    knopf?.classList.remove('spielt');
    ton = knopf = null;
  };

  const setze = (neu) => {
    stopp();
    sprache = neu;
    document.documentElement.lang = neu;
    const t = TEXTE[neu] || deutsch;
    for (const e of alle('[data-t]')) e.textContent = t[e.dataset.t];
    for (const e of alle('.zahl')) {
      e.textContent = e.textContent.replace('{n}', downloads.toLocaleString(neu));
      e.hidden = downloads < 2;
    }
    for (const e of alle('[data-b]')) e.src = `bilder/${neu}_${e.dataset.b}.webp`;
    for (const e of alle('[data-h]')) e.href = `bilder/${neu}_${e.dataset.h}.webp`;
    for (const e of alle('.rufe [data-ton]')) e.textContent = RUFE[neu][e.dataset.ton];
    for (const e of alle('[data-s]')) e.textContent = RUFE[neu][e.dataset.s];
    for (const e of alle('[data-q]')) e.textContent = FRAGEN[neu][e.dataset.q];
    for (const e of alle('.sprachen button')) e.setAttribute('aria-pressed', e.lang === neu);
  };

  for (const b of alle('.sprachen button')) b.onclick = () => {
    setze(b.lang);
    try { localStorage.setItem('sprache', b.lang); } catch {}
  };

  for (const b of alle('[data-ton]')) b.onclick = () => {
    const nochmal = knopf === b;
    stopp();
    if (nochmal) return;            // zweiter Klick hält an
    knopf = b;
    b.classList.add('spielt');
    const dieser = ton = new Audio(`ton/${sprache}_${b.dataset.ton}.mp3`);
    dieser.onended = () => { if (ton === dieser) stopp(); };
    dieser.play().catch(() => { if (ton === dieser) stopp(); });
  };

  // Erst die eigene Wahl, dann die Sprache des Browsers, sonst Englisch
  let wahl = null;
  try { wahl = localStorage.getItem('sprache'); } catch {}
  const bekannt = ['de', 'en', 'fr'];
  if (!bekannt.includes(wahl)) wahl = navigator.languages.map((l) => l.slice(0, 2)).find((l) => bekannt.includes(l)) || 'en';
  setze(wahl);

  // Downloads aller Versionen, so wie GitHub sie zählt. Antwortet GitHub nicht, bleibt die Zeile weg.
  if (document.querySelector('.zahl')) fetch('https://api.github.com/repos/jeffewertz/JE-Racemate/releases?per_page=100')
    .then((r) => (r.ok ? r.json() : []))
    .then((liste) => {
      if (!liste.length) return;
      // 0.0.4 und 0.0.5 gibt es auf GitHub nicht mehr, sie wurden zusammen 4-mal geladen
      downloads = 4 + liste.filter((v) => !['v0.0.4', 'v0.0.5'].includes(v.tag_name)).flatMap((v) => v.assets).reduce((n, d) => n + d.download_count, 0);
      const e = document.querySelector('.zahl');
      e.textContent = (TEXTE[sprache] || deutsch).zahl.replace('{n}', downloads.toLocaleString(sprache));
      e.hidden = downloads < 2;
    })
    .catch(() => {});
}
