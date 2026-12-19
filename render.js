function renderSite(wedding) {
  document.documentElement.dataset.theme = wedding.theme || "botanical";
  document.title = `${wedding.couple.partner1} & ${wedding.couple.partner2}`;

  // Give every section an id and skip unknown types
  const sections = wedding.sections
    .map((s, i) => ({ ...s, id: s.id || `${s.type}-${i}` }))
    .filter(s => {
      if (!COMPONENTS[s.type]) console.warn(`Unknown section type: ${s.type}`);
      return COMPONENTS[s.type];
    });

  document.getElementById("site").innerHTML =
    sections.map(s => COMPONENTS[s.type].render(s, wedding)).join("");

  document.getElementById("nav").innerHTML = sections
    .map(s => ({ s, label: s.navLabel || s.title || COMPONENTS[s.type].navLabel }))
    .filter(x => x.label)
    .map(x => `<a href="#${esc(x.s.id)}">${esc(x.label)}</a>`)
    .join("");

  sections.forEach(s => {
    const mount = COMPONENTS[s.type].mount;
    if (mount) mount(document.getElementById(s.id), s, wedding);
  });
}

if (typeof WEDDING !== "undefined") renderSite(WEDDING);