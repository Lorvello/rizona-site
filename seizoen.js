// Seizoensthema's voor de website. Elk thema staat alleen aan binnen zijn eigen datums en gaat daarna vanzelf uit,
// dus niemand hoeft eraan te denken het weg te halen. Een nieuw thema (bijvoorbeeld voor een ander moment in het jaar)
// voeg je toe aan THEMAS met een eigen klasse in site.css.
// Testen buiten de datums: ?seizoen=kerst, ?seizoen=pasen of ?seizoen=koningsdag zet het thema aan, ?seizoen=geen zet alles uit,
// en ?datum=2027-01-02 doet alsof het die dag is (handig om nieuwjaar of volgend jaar te bekijken).
const THEMAS = [
  // Kerst: van 1 december tot en met 6 januari (Driekoningen), elk jaar opnieuw.
  { naam: "kerst", aan: (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6) },
  // Pasen: van Palmzondag (een week voor Pasen) tot en met tweede paasdag. De datum rekent zichzelf elk jaar uit.
  { naam: "pasen", aan: (d) => {
    const p = paasdag(d.getFullYear());
    const dag = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return dag >= new Date(p.getFullYear(), p.getMonth(), p.getDate() - 7) && dag <= new Date(p.getFullYear(), p.getMonth(), p.getDate() + 1);
  } },
  // Koningsdag: een week ervoor tot en met Koningsdag zelf. Valt 27 april op een zondag, dan is het zaterdag 26 april.
  // Pasen eindigt uiterlijk op 26 april, dus Koningsdag zelf botst nooit met Pasen.
  { naam: "koningsdag", aan: (d) => {
    const k = koningsdag(d.getFullYear());
    const dag = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return dag >= new Date(k.getFullYear(), k.getMonth(), k.getDate() - 7) && dag <= k;
  } },
];

const html = document.documentElement;
const zoek = new URLSearchParams(location.search);
const vraag = zoek.get("seizoen");
const vandaag = leesDatum(zoek.get("datum")) || new Date();
const thema = vraag === "geen" ? null : THEMAS.find((t) => (vraag ? t.naam === vraag : t.aan(vandaag)));
const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);

if (thema) {
  html.classList.add("seizoen-" + thema.naam);
  if (thema.naam === "kerst") kerst();
  if (thema.naam === "pasen") pasen();
  if (thema.naam === "koningsdag") koningsdagFeest();
}

function leesDatum(tekst) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tekst || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}

// Eerste paasdag (zondag) volgens de gregoriaanse kalender (de bekende rekenregel van Meeus/Jones/Butcher).
function paasdag(jaar) {
  const a = jaar % 19, b = Math.floor(jaar / 100), c = jaar % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(jaar, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// Koningsdag: 27 april, of zaterdag 26 april als 27 april op een zondag valt.
function koningsdag(jaar) {
  const d = new Date(jaar, 3, 27);
  return d.getDay() === 0 ? new Date(jaar, 3, 26) : d;
}

function koningsdagFeest() {
  for (const el of document.querySelectorAll(".vlaggenlijn")) vlaggenlijn(el);
  if (rustig) return;
  kroning();
  for (const plek of document.querySelectorAll("[data-sneeuw]")) sneeuw(plek, Number(plek.dataset.sneeuw) || 1, "confetti");
  for (const laag of document.querySelectorAll(".ballon-laag")) ballonnen(laag);
}

function pasen() {
  for (const el of document.querySelectorAll(".paas-slinger")) eierslinger(el);
  if (rustig) return;
  uitkomen();
  for (const plek of document.querySelectorAll("[data-sneeuw]")) sneeuw(plek, Number(plek.dataset.sneeuw) || 1, "bloesem");
  for (const laag of document.querySelectorAll(".haas-laag")) haas(laag);
}

function kerst() {
  // Het jaar waar we naartoe gaan: in december het volgende jaar, in januari het huidige. Zo klopt de groet elk jaar vanzelf.
  const jaar = vandaag.getFullYear() + (vandaag.getMonth() === 11 ? 1 : 0);
  for (const el of document.querySelectorAll("[data-nieuw-jaar]")) el.textContent = jaar;
  // Vanaf 1 januari staat er "Gelukkig nieuwjaar" in plaats van "Fijne feestdagen"; de rest van de kerst blijft tot en met 6 januari.
  if (vandaag.getMonth() === 0) html.classList.add("seizoen-nieuwjaar");
  // Het lichtsnoer hangt er altijd; het twinkelen staat in de css en stopt bij minder beweging.
  for (const el of document.querySelectorAll(".kerst-lichtjes")) lichtjes(el);
  // Wie minder beweging vraagt, krijgt de mutsen, de lampjes en de groet, maar geen sneeuw en geen vliegende slee.
  if (rustig) return;
  for (const plek of document.querySelectorAll("[data-sneeuw]")) sneeuw(plek, Number(plek.dataset.sneeuw) || 1);
  for (const laag of document.querySelectorAll(".slee-laag")) slee(laag);
}

// Houdt een tekenlus alleen draaiend als het stuk in beeld is en het tabblad open staat.
function lus(plek, stap) {
  let zichtbaar = false, vorige = 0, frame = 0;
  function teken(nu) {
    frame = 0;
    if (!zichtbaar || document.hidden) { vorige = 0; return; }
    const dt = vorige ? Math.min((nu - vorige) / 1000, 0.05) : 0;
    vorige = nu;
    stap(dt);
    frame = requestAnimationFrame(teken);
  }
  const start = () => { if (!frame && zichtbaar && !document.hidden) frame = requestAnimationFrame(teken); };
  new IntersectionObserver(([e]) => { zichtbaar = e.isIntersecting; start(); }).observe(plek);
  document.addEventListener("visibilitychange", start);
}

// ------------------------------------------------------------------ lichtsnoer ---
// Een draadje in bogen onder de balk, met lampjes in rood, goud, groen en warm wit.
function lichtjes(el) {
  const NS = "http://www.w3.org/2000/svg";
  const KLEUREN = { rood: "#ff4458", goud: "#ffc44d", groen: "#3fd27c", wit: "#fff0cf" };
  const VOLGORDE = ["rood", "goud", "groen", "wit"];
  let breedte = 0;
  function bouw() {
    const W = el.clientWidth;
    if (!W || Math.abs(W - breedte) < 2) return;
    breedte = W;
    const telefoon = W < 761;
    const bogen = Math.max(2, Math.round(W / (telefoon ? 190 : 430)));
    const bw = (W + 40) / bogen;
    const zak = telefoon ? 16 : Math.min(38, bw * 0.09);
    const afstand = telefoon ? 30 : 44;
    const s = (n, attrs) => { const e = document.createElementNS(NS, n); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svg = s("svg", { "aria-hidden": "true", focusable: "false" });
    const defs = s("defs", {});
    for (const [naam, kleur] of Object.entries(KLEUREN)) {
      const gl = s("radialGradient", { id: "kl-g-" + naam });
      gl.append(s("stop", { offset: "0", "stop-color": kleur, "stop-opacity": "0.75" }), s("stop", { offset: "0.45", "stop-color": kleur, "stop-opacity": "0.22" }), s("stop", { offset: "1", "stop-color": kleur, "stop-opacity": "0" }));
      const gb = s("radialGradient", { id: "kl-b-" + naam, cx: "0.38", cy: "0.32", r: "0.8" });
      gb.append(s("stop", { offset: "0", "stop-color": "#ffffff" }), s("stop", { offset: "0.35", "stop-color": kleur }), s("stop", { offset: "1", "stop-color": kleur }));
      defs.append(gl, gb);
    }
    svg.append(defs);
    let d = "M-20 2";
    const lampen = [];
    let i = 0;
    for (let b = 0; b < bogen; b++) {
      const x0 = -20 + b * bw, x1 = x0 + bw, cx = x0 + bw / 2, cy = 2 + zak * 2;
      d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} 2`;
      const m = Math.max(2, Math.round(bw / afstand));
      for (let j = 0; j < m; j++) {
        const t = (j + 0.5) / m;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * 2 + 2 * (1 - t) * t * cy + t * t * 2;
        if (x < -6 || x > W + 6) continue;
        lampen.push([x, y, VOLGORDE[i++ % VOLGORDE.length]]);
      }
    }
    svg.append(s("path", { d, fill: "none", stroke: "#3a4a44", "stroke-width": "1.3", "stroke-linecap": "round" }));
    const r = telefoon ? 0.8 : 1;
    for (const [x, y, kleur] of lampen) {
      const g = s("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rnd(-12, 12).toFixed(1)}) scale(${r})` });
      const tempo = `--d:${rnd(1.6, 3.4).toFixed(2)}s;--o:${rnd(-3.4, 0).toFixed(2)}s`;
      g.append(
        s("circle", { cx: "0", cy: "10", r: "15", fill: `url(#kl-g-${kleur})`, class: "kl-gloed", style: tempo }),
        s("rect", { x: "-2.3", y: "-0.5", width: "4.6", height: "5", rx: "1.2", fill: "#26302c" }),
        s("ellipse", { cx: "0", cy: "10", rx: "3.6", ry: "5.6", fill: `url(#kl-b-${kleur})`, class: "kl-lamp", style: tempo }),
      );
      svg.append(g);
    }
    el.replaceChildren(svg);
  }
  bouw();
  new ResizeObserver(bouw).observe(el);
}

// ------------------------------------------------------------------ het ei komt uit (Pasen) ---
// Bij het laden zit Orbit in een dicht paasei. De css draait het verloop (wiebelen, barsten, dak eraf, Orbit groeit eruit);
// hier komt alleen de confetti bij, met een eigen richting per snipper. Na 5 s staat het eierdopje er weer gewoon.
function uitkomen() {
  const doel = document.querySelector(".paasei-voor .ps-confetti");
  if (!doel) return;
  const NS = "http://www.w3.org/2000/svg";
  const KLEUREN = ["#ffb3c7", "#9fe6c8", "#9fd8ff", "#c9b6ff", "#ffe08a", "#ffffff"];
  for (let i = 0; i < 24; i++) {
    const hoek = rnd(-Math.PI * 0.97, -Math.PI * 0.03), afstand = rnd(14, 36);
    const vorm = i % 3 === 0 ? document.createElementNS(NS, "ellipse") : i % 3 === 1 ? document.createElementNS(NS, "circle") : document.createElementNS(NS, "path");
    const kleur = KLEUREN[i % KLEUREN.length];
    if (i % 3 === 0) Object.entries({ cx: 50.6, cy: 49, rx: 0.8, ry: 1.1 }).forEach(([k, v]) => vorm.setAttribute(k, v));
    else if (i % 3 === 1) Object.entries({ cx: 50.6, cy: 49, r: 0.6 }).forEach(([k, v]) => vorm.setAttribute(k, v));
    else vorm.setAttribute("d", "M50.6 47.6Q50.8 48.8 52 49 50.8 49.2 50.6 50.4 50.4 49.2 49.2 49 50.4 48.8 50.6 47.6Z");
    vorm.setAttribute("fill", kleur);
    vorm.setAttribute("style", `--x:${(Math.cos(hoek) * afstand).toFixed(1)}px;--y:${(Math.sin(hoek) * afstand * 0.8).toFixed(1)}px;--r:${rnd(-300, 300).toFixed(0)}deg;--v:${rnd(0, 0.12).toFixed(2)}s`);
    doel.append(vorm);
  }
  html.classList.add("ei-uitkomen");
  setTimeout(() => { html.classList.remove("ei-uitkomen"); doel.replaceChildren(); }, 5200);
}

// ------------------------------------------------------------------ eierslinger (Pasen) ---
// Een touwtje in bogen onder de balk met beschilderde paaseieren in pastel, die zachtjes heen en weer zwaaien,
// en een bloemetje op elk punt waar twee bogen samenkomen.
function eierslinger(el) {
  const NS = "http://www.w3.org/2000/svg";
  // Per ei: licht, grond en donker (voor de bolling), versierkleur, versiering en de kleur van het strikje.
  const EIEREN = [
    ["#ffe0e9", "#ffb3c7", "#e3829f", "#ffffff", "zigzag", "#ffffff"],
    ["#dbf8ec", "#9fe6c8", "#62bd98", "#ffe08a", "strepen", "#ff9fba"],
    ["#dcf1ff", "#9fd8ff", "#62a9d8", "#ffffff", "stippen", "#ffe08a"],
    ["#ebe3ff", "#c9b6ff", "#957cdc", "#ff9fba", "golf", "#ffffff"],
    ["#fff5cf", "#ffe08a", "#dba845", "#7cc8f5", "band", "#c9b6ff"],
  ];
  const EI = "M0-9C3.9-9 6.5-3 6.5 1.8 6.5 6 3.6 9 0 9-3.6 9-6.5 6-6.5 1.8-6.5-3-3.9-9 0-9Z";
  // Een lijn over het ei die meebuigt met de bolling (in het midden iets lager).
  const boog = (y, zak = 1.2) => `M-8 ${y}Q0 ${y + zak * 2} 8 ${y}`;
  const zig = (y, a = 1.1, zak = 1.2) => "M" + Array.from({ length: 9 }, (_, i) => { const x = -8 + i * 2; return `${x} ${(y + zak * (1 - (x / 8) ** 2) + (i % 2 ? a : -a)).toFixed(2)}`; }).join("L");
  let breedte = 0;
  function bouw() {
    const W = el.clientWidth;
    if (!W || Math.abs(W - breedte) < 2) return;
    breedte = W;
    const telefoon = W < 761;
    const bogen = Math.max(2, Math.round(W / (telefoon ? 190 : 430)));
    const bw = (W + 40) / bogen;
    const zak = telefoon ? 14 : Math.min(30, bw * 0.07);
    const afstand = telefoon ? 44 : 76;
    const schaal = telefoon ? 1.15 : 1.55;
    const s = (n, attrs) => { const e = document.createElementNS(NS, n); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svg = s("svg", { "aria-hidden": "true", focusable: "false" });
    const defs = s("defs", {});
    EIEREN.forEach(([licht, grond, donker], i) => {
      const g = s("radialGradient", { id: "pe-v" + i, cx: "0.36", cy: "0.3", r: "0.85" });
      g.append(s("stop", { offset: "0", "stop-color": licht }), s("stop", { offset: "0.45", "stop-color": grond }), s("stop", { offset: "1", "stop-color": donker }));
      defs.append(g);
    });
    const glans = s("radialGradient", { id: "pe-glans", cx: "0.5", cy: "0.5", r: "0.5" });
    glans.append(s("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": "0.9" }), s("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": "0" }));
    const knip = s("clipPath", { id: "pe-knip" });
    knip.append(s("path", { d: EI }));
    defs.append(glans, knip);
    svg.append(defs);
    let d = "M-20 2";
    const eieren = [];
    const ophang = [];
    let i = 0;
    for (let b = 0; b < bogen; b++) {
      const x0 = -20 + b * bw, x1 = x0 + bw, cx = x0 + bw / 2, cy = 2 + zak * 2;
      d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} 2`;
      if (b > 0) ophang.push(x0);
      const m = Math.max(2, Math.round(bw / afstand));
      for (let j = 0; j < m; j++) {
        const t = (j + 0.5) / m;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * 2 + 2 * (1 - t) * t * cy + t * t * 2;
        if (x < -12 || x > W + 12) continue;
        eieren.push([x, y, i++ % EIEREN.length]);
      }
    }
    // Touw: een lichte lijn met donkere streepjes erover, zodat het gedraaid oogt.
    svg.append(
      s("path", { d, fill: "none", stroke: "#e6d2aa", "stroke-width": "1.7", "stroke-linecap": "round" }),
      s("path", { d, fill: "none", stroke: "#a98a5a", "stroke-opacity": "0.6", "stroke-width": "1.7", "stroke-dasharray": "1.3 2.4" }),
    );
    for (const [x, y, k] of eieren) {
      const [, , donker, versier, soort, strik] = EIEREN[k];
      const buiten = s("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${schaal})` });
      const zwaai = s("g", { class: "pe-zwaai", style: `--d:${rnd(2.4, 3.6).toFixed(2)}s;--o:${rnd(-3.6, 0).toFixed(2)}s` });
      const draad = rnd(4, 9);
      zwaai.append(s("path", { d: `M0 0V${(draad + 0.5).toFixed(1)}`, stroke: "#d9c296", "stroke-width": "0.8" }));
      const ei = s("g", { transform: `translate(0 ${(draad + 9).toFixed(1)}) rotate(${rnd(-7, 7).toFixed(1)})` });
      ei.append(s("path", { d: EI, fill: `url(#pe-v${k})` }));
      const v = s("g", { "clip-path": "url(#pe-knip)", fill: "none" });
      if (soort === "zigzag") v.append(s("path", { d: boog(-0.4, 1.4), stroke: donker, "stroke-opacity": "0.35", "stroke-width": "3.2" }), s("path", { d: zig(-0.4), stroke: versier, "stroke-width": "1.1", "stroke-linejoin": "round" }));
      if (soort === "strepen") v.append(s("path", { d: boog(-3.4, 1), stroke: versier, "stroke-width": "1.6" }), s("path", { d: boog(2.6, 1.3), stroke: versier, "stroke-width": "1.6" }), s("path", { d: boog(-0.4, 1.2), stroke: "#ffffff", "stroke-opacity": "0.85", "stroke-width": "0.6" }));
      if (soort === "stippen") for (const [a, b, r] of [[-2.8, -4, 1], [2.2, -2.4, 1.05], [-3.4, 1.4, 0.9], [1.6, 2.6, 1.1], [0, -6.6, 0.8], [-0.6, 6, 0.9], [4.6, 1.2, 0.7], [-0.4, -1, 0.75]]) v.append(s("ellipse", { cx: a, cy: b, rx: (r * (1 - Math.abs(a) / 9)).toFixed(2), ry: r, fill: versier }));
      if (soort === "golf") v.append(s("path", { d: "M-8 0.6Q-6-1.4-4 0.9T0 1.2T4 0.9T8 0.6", stroke: versier, "stroke-width": "1.4", "stroke-linecap": "round" }), s("path", { d: boog(4.2, 0.9), stroke: "#ffffff", "stroke-opacity": "0.85", "stroke-width": "0.7" }), s("path", { d: boog(-3.6, 0.9), stroke: "#ffffff", "stroke-opacity": "0.85", "stroke-width": "0.7" }));
      if (soort === "band") v.append(s("path", { d: boog(-0.2, 1.3), stroke: versier, "stroke-width": "3.6" }), ...[-4.4, -1.5, 1.5, 4.4].map((a) => s("circle", { cx: a, cy: (-0.2 + 1.3 * (1 - (a / 8) ** 2)).toFixed(2), r: "0.65", fill: "#ffffff" })));
      v.append(s("ellipse", { cx: "-2.4", cy: "-4", rx: "1.9", ry: "3.3", fill: "url(#pe-glans)", transform: "rotate(-22 -2.4 -4)" }), s("ellipse", { cx: "-2.9", cy: "-5", rx: "0.45", ry: "1.1", fill: "#ffffff", "fill-opacity": "0.9", transform: "rotate(-22 -2.9 -5)" }));
      ei.append(v);
      // Strikje bovenop het ei, waar het touwtje vastzit.
      const kl = s("g", { transform: "translate(0 -8.6)", fill: strik });
      kl.append(
        s("path", { d: "M0 0C-1.9-2.2-4.2-1.9-4 0-3.8 1.7-1.6 1.4 0 0Z" }),
        s("path", { d: "M0 0C1.9-2.2 4.2-1.9 4 0 3.8 1.7 1.6 1.4 0 0Z" }),
        s("path", { d: "M-0.3 0.2-1.5 3M0.3 0.2 1.3 3.1", stroke: strik, "stroke-width": "0.8", "stroke-linecap": "round", fill: "none" }),
        s("circle", { cx: "0", cy: "0", r: "0.85" }),
        s("path", { d: "M-3.4-0.4C-2.6-1.4-1.6-1.2-0.9-0.5", stroke: "#000", "stroke-opacity": "0.15", "stroke-width": "0.4", fill: "none" }),
      );
      ei.append(kl);
      zwaai.append(ei);
      buiten.append(zwaai);
      svg.append(buiten);
    }
    // Een bloemetje met twee blaadjes op elk ophangpunt.
    const bloemSchaal = telefoon ? 1.25 : 1.8;
    for (const x of ophang) {
      if (x < -14 || x > W + 14) continue;
      const bloem = s("g", { transform: `translate(${x.toFixed(1)} 3) scale(${bloemSchaal})` });
      bloem.append(
        s("path", { d: "M0 0C-3 1.6-6.4 1.4-8.4-0.6-6-2.6-2.6-2.4 0 0Z", fill: "#7fcf8e" }),
        s("path", { d: "M0 0C3 1.6 6.4 1.4 8.4-0.6 6-2.6 2.6-2.4 0 0Z", fill: "#5fb874" }),
      );
      const kop = s("g", { transform: `rotate(${rnd(0, 72).toFixed(0)})` });
      for (let k = 0; k < 5; k++) kop.append(s("ellipse", { cx: "0", cy: "-3.4", rx: "2.4", ry: "3.3", fill: k % 2 ? "#ffe3ec" : "#ffffff", transform: `rotate(${k * 72})` }));
      kop.append(s("circle", { cx: "0", cy: "0", r: "1.8", fill: "#ffc44d" }));
      bloem.append(kop);
      svg.append(bloem);
    }
    el.replaceChildren(svg);
  }
  bouw();
  new ResizeObserver(bouw).observe(el);
}

// ------------------------------------------------------------------ de kroning (Koningsdag) ---
// Bij het laden valt er een kroon tollend uit de ruimte op Orbit. De css draait de val, de landing, de ring en de fonkelingen;
// hier komt de confetti bij, met een eigen richting per snipper. Na 4,8 s blijft alleen de kroon zitten.
function kroning() {
  const doel = document.querySelector(".kroon-voor .kr-confetti");
  if (!doel) return;
  const NS = "http://www.w3.org/2000/svg";
  const KLEUREN = ["#ff8c1a", "#ffb24a", "#ff6b0a", "#ffd36b", "#ffffff", "#e8404a", "#3b7be8"];
  for (let i = 0; i < 30; i++) {
    const hoek = rnd(-Math.PI * 0.95, -Math.PI * 0.05), afstand = rnd(16, 38);
    const soort = i % 3;
    const vorm = document.createElementNS(NS, soort === 2 ? "path" : soort === 1 ? "circle" : "rect");
    if (soort === 0) Object.entries({ x: -0.8, y: -5.45, width: 1.6, height: 0.9, rx: 0.15 }).forEach(([k, v]) => vorm.setAttribute(k, v));
    else if (soort === 1) Object.entries({ cx: 0, cy: -5, r: 0.55 }).forEach(([k, v]) => vorm.setAttribute(k, v));
    else vorm.setAttribute("d", "M0 -6.3Q0.2 -5.2 1.3 -5 0.2 -4.8 0 -3.7-0.2 -4.8-1.3 -5-0.2 -5.2 0 -6.3Z");
    vorm.setAttribute("fill", KLEUREN[i % KLEUREN.length]);
    vorm.setAttribute("style", `--x:${(Math.cos(hoek) * afstand).toFixed(1)}px;--y:${(Math.sin(hoek) * afstand * 0.75).toFixed(1)}px;--r:${rnd(-320, 320).toFixed(0)}deg;--v:${rnd(0, 0.12).toFixed(2)}s`);
    doel.append(vorm);
  }
  html.classList.add("kroning");
  setTimeout(() => { html.classList.remove("kroning"); doel.replaceChildren(); }, 4800);
}

// ------------------------------------------------------------------ vlaggenlijn (Koningsdag) ---
// Een touw in bogen onder de balk met vlaggetjes: oranje, de Nederlandse vlag en licht oranje, steeds om en om.
// Elk vlaggetje hangt langs het touw en wappert in zijn eigen tempo; op elk ophangpunt zit een oranje rozet.
function vlaggenlijn(el) {
  const NS = "http://www.w3.org/2000/svg";
  const VLAG = "M-6 0L6 0Q3.4 7.2 0 15Q-3.4 7.2-6 0Z";
  let breedte = 0;
  function bouw() {
    const W = el.clientWidth;
    if (!W || Math.abs(W - breedte) < 2) return;
    breedte = W;
    const telefoon = W < 761;
    const bogen = Math.max(2, Math.round(W / (telefoon ? 190 : 430)));
    const bw = (W + 40) / bogen;
    const zak = telefoon ? 14 : Math.min(30, bw * 0.07);
    const afstand = telefoon ? 21 : 31;
    const schaal = telefoon ? 1.3 : 1.9;
    const s = (n, attrs) => { const e = document.createElementNS(NS, n); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svg = s("svg", { "aria-hidden": "true", focusable: "false" });
    const defs = s("defs", {});
    const verloop = (id, stops, x2 = "0", y2 = "1") => {
      const g = s("linearGradient", { id, x1: "0", y1: "0", x2, y2 });
      for (const [o, c, a = 1] of stops) g.append(s("stop", { offset: o, "stop-color": c, "stop-opacity": a }));
      defs.append(g);
    };
    verloop("vl-oranje", [["0", "#ffb04a"], ["0.55", "#ff7f14"], ["1", "#d95a00"]]);
    verloop("vl-licht", [["0", "#ffd28a"], ["0.55", "#ffab3d"], ["1", "#e98412"]]);
    verloop("vl-schaduw", [["0", "#000", 0], ["0.55", "#000", 0.08], ["1", "#000", 0.32]]);
    verloop("vl-plooi", [["0", "#fff", 0], ["0.45", "#fff", 0.28], ["0.6", "#fff", 0], ["1", "#000", 0.12]], "1", "0");
    const knip = s("clipPath", { id: "vl-knip" });
    knip.append(s("path", { d: VLAG }));
    defs.append(knip);
    svg.append(defs);
    let d = "M-20 2";
    const vlaggen = [];
    const ophang = [];
    let i = 0;
    for (let b = 0; b < bogen; b++) {
      const x0 = -20 + b * bw, x1 = x0 + bw, cx = x0 + bw / 2, cy = 2 + zak * 2;
      d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} 2`;
      if (b > 0) ophang.push(x0);
      const m = Math.max(2, Math.round(bw / afstand));
      for (let j = 0; j < m; j++) {
        const t = (j + 0.5) / m;
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1;
        const y = (1 - t) ** 2 * 2 + 2 * (1 - t) * t * cy + t * t * 2;
        // Het vlaggetje volgt de richting van het touw op die plek.
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - 2) + 2 * t * (2 - cy);
        if (x < -14 || x > W + 14) continue;
        vlaggen.push([x, y, Math.atan2(dy, dx) * 180 / Math.PI, i++ % 3]);
      }
    }
    // Touw: een lichte lijn met donkere streepjes erover, zodat het gedraaid oogt.
    svg.append(
      s("path", { d, fill: "none", stroke: "#efe4cf", "stroke-width": "1.5", "stroke-linecap": "round" }),
      s("path", { d, fill: "none", stroke: "#9c8a6a", "stroke-opacity": "0.55", "stroke-width": "1.5", "stroke-dasharray": "1.2 2.2" }),
    );
    for (const [x, y, hoek, soort] of vlaggen) {
      const buiten = s("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${hoek.toFixed(1)}) scale(${schaal})` });
      const wapper = s("g", { class: "vl-wapper", style: `--d:${rnd(2.2, 3.4).toFixed(2)}s;--o:${rnd(-3.4, 0).toFixed(2)}s` });
      if (soort === 1) {
        // De Nederlandse vlag als driehoekje: rood, wit en blauw.
        const g = s("g", { "clip-path": "url(#vl-knip)" });
        g.append(s("rect", { x: "-7", y: "-1", width: "14", height: "6", fill: "#e2343f" }), s("rect", { x: "-7", y: "5", width: "14", height: "5", fill: "#f6f7fb" }), s("rect", { x: "-7", y: "10", width: "14", height: "6", fill: "#2457c5" }));
        wapper.append(g);
      } else {
        wapper.append(s("path", { d: VLAG, fill: soort === 0 ? "url(#vl-oranje)" : "url(#vl-licht)" }));
      }
      wapper.append(
        s("path", { d: VLAG, fill: "url(#vl-schaduw)" }),
        s("path", { d: VLAG, fill: "url(#vl-plooi)" }),
        // De zoom bovenaan, waar het touw doorheen loopt.
        s("path", { d: "M-6 0L6 0 5.6 1.3-5.6 1.3Z", fill: "#000", "fill-opacity": "0.16" }),
        s("path", { d: "M-5.4 1.9 5.4 1.9", stroke: "#fff", "stroke-opacity": "0.35", "stroke-width": "0.35", "stroke-dasharray": "0.8 0.7" }),
      );
      buiten.append(wapper);
      svg.append(buiten);
    }
    // Een oranje rozet met twee lintjes op elk ophangpunt.
    const rozetSchaal = telefoon ? 1.2 : 1.7;
    for (const x of ophang) {
      if (x < -14 || x > W + 14) continue;
      const roos = s("g", { transform: `translate(${x.toFixed(1)} 3) scale(${rozetSchaal})` });
      roos.append(
        s("path", { d: "M-0.6 1.5-3.2 9.6-1.9 8.6-0.9 10.1 0.9 2Z", fill: "#e2343f" }),
        s("path", { d: "M0.6 1.5 3.2 9.6 1.9 8.6 0.9 10.1-0.9 2Z", fill: "#2457c5" }),
      );
      const kop = s("g", { transform: `rotate(${rnd(0, 30).toFixed(0)})` });
      for (let k = 0; k < 12; k++) kop.append(s("ellipse", { cx: "0", cy: "-3.1", rx: "1.25", ry: "1.9", fill: k % 2 ? "#ff9a2e" : "#ff7a12", transform: `rotate(${k * 30})` }));
      kop.append(s("circle", { cx: "0", cy: "0", r: "2.2", fill: "#ffd36b" }), s("circle", { cx: "-0.6", cy: "-0.7", r: "0.8", fill: "#fff6d8", "fill-opacity": "0.8" }));
      roos.append(kop);
      svg.append(roos);
    }
    el.replaceChildren(svg);
  }
  bouw();
  new ResizeObserver(bouw).observe(el);
}

// ------------------------------------------------------------------ ballonnen (Koningsdag) ---
// Een trosje oranje ballonnen stijgt af en toe achter de horizon van de aarde vandaan en drijft langzaam de ruimte in.
// Op groot scherm rechts van Orbit; op de telefoon aan de rechterkant. Wat onder de horizon zit, is nog niet te zien.
function ballonnen(laag) {
  const svg = laag.querySelector(".ballon");
  const foto = document.querySelector("#hero-earth img");
  if (!svg || !foto) return;
  const STIJG = 15, PAUZE = 9, EERSTE = 5;
  let klok = -EERSTE, w = 0, h = 0, bw = 0, bh = 0, x0 = 0;
  function maat() {
    const r = laag.getBoundingClientRect();
    w = r.width; h = r.height;
    const cs = getComputedStyle(svg);
    bw = parseFloat(cs.width) || 0; bh = parseFloat(cs.height) || 0;
    x0 = w < 761 ? w * 0.86 : w * 0.9;
  }
  function horizon(x) {
    const f = foto.getBoundingClientRect(), l = laag.getBoundingClientRect();
    const k = f.width / 1536, R = 2900;
    const xi = (x + l.left - f.left) / k - 760;
    return f.top - l.top + (488 + R - Math.sqrt(Math.max(1, R * R - xi * xi))) * k;
  }
  lus(laag.closest(".hero") || laag, (dt) => {
    klok += dt;
    if (klok >= STIJG + PAUZE) { klok -= STIJG + PAUZE; maat(); }
    const p = klok / STIJG;
    if (klok < 0 || p > 1) { svg.style.opacity = "0"; return; }
    // Eerst rustig omhoog, dan iets sneller; onderweg drijft het trosje wat naar links en wiegt het aan het touwtje.
    const q = p * p * (1.6 - 0.6 * p);
    const x = x0 - w * 0.09 * q + Math.sin(klok * 0.8) * w * 0.008;
    // Op de telefoon staat de tekst boven Orbit: daar stijgt het trosje maar een stukje op en vervaagt het vóór de tekst.
    const telefoon = w < 761;
    const start = horizon(x0) + bh * 0.15, eind = telefoon ? start - h * 0.36 : -bh * 1.1;
    const y = start + (eind - start) * q;
    const s = 1 - 0.22 * q;
    const hoek = Math.sin(klok * 1.1) * 4 - 3;
    // Wat onder de horizon zit, knippen we weg: zo komt het trosje er echt achter vandaan.
    // (y is de plek van het knoopje onderaan, op 92% van de hoogte; alles wat lager ligt dan de horizon valt weg.)
    const knip = Math.max(0, bh * 0.08 + (y - horizon(x)) / s);
    svg.style.clipPath = knip > 0 ? `inset(0 0 ${Math.min(bh, knip).toFixed(1)}px 0)` : "none";
    svg.style.opacity = Math.min(1, (1 - p) / (telefoon ? 0.4 : 0.12)).toFixed(3);
    svg.style.transform = `translate(${(x - bw / 2).toFixed(1)}px,${(y - bh * 0.92).toFixed(1)}px) rotate(${hoek.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  });
  let wacht = 0;
  addEventListener("resize", () => { clearTimeout(wacht); wacht = setTimeout(maat, 150); });
  maat();
}

// ------------------------------------------------------------------ sneeuw ---
// Sneeuw in drie lagen: ver en midden als zachte vlokjes, dichtbij als echte sneeuwkristallen die langzaam draaien.
// Met soort "bloesem" (Pasen) vallen er roze en witte bloesemblaadjes die dwarrelen en met de wind naar links drijven.
// Met soort "confetti" (Koningsdag) dwarrelen er oranje, gouden, witte, rode en blauwe snippers op dezelfde manier.
function sneeuw(plek, dichtheid, soort = "sneeuw") {
  // Bloesem en confetti dwarrelen allebei; alleen de plaatjes en de maten verschillen.
  const confetti = soort === "confetti";
  const bloesem = soort === "bloesem" || confetti;
  const doek = document.createElement("canvas");
  doek.className = "sneeuw";
  doek.setAttribute("aria-hidden", "true");
  plek.appendChild(doek);
  const cx = doek.getContext("2d");
  if (!cx) return;

  // Vooraf getekend: een zacht vlokje en een kristal, zodat elk frame alleen kopiëren is.
  const zacht = document.createElement("canvas");
  zacht.width = zacht.height = 32;
  const zc = zacht.getContext("2d");
  const g = zc.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(237,243,251,0.85)");
  g.addColorStop(1, "rgba(237,243,251,0)");
  zc.fillStyle = g;
  zc.fillRect(0, 0, 32, 32);
  const kristal = document.createElement("canvas");
  kristal.width = kristal.height = 64;
  const kc = kristal.getContext("2d");
  kc.translate(32, 32);
  kc.strokeStyle = "rgba(255,255,255,0.95)";
  kc.lineWidth = 2.6;
  kc.lineCap = "round";
  kc.shadowColor = "rgba(190,230,255,0.9)";
  kc.shadowBlur = 6;
  for (let a = 0; a < 6; a++) {
    kc.save();
    kc.rotate((a * Math.PI) / 3);
    kc.beginPath();
    kc.moveTo(0, 0); kc.lineTo(0, -24);
    kc.moveTo(0, -10); kc.lineTo(-6, -16); kc.moveTo(0, -10); kc.lineTo(6, -16);
    kc.moveTo(0, -17); kc.lineTo(-4, -21); kc.moveTo(0, -17); kc.lineTo(4, -21);
    kc.stroke();
    kc.restore();
  }

  const blaadjes = confetti ? [["#ffc27a", "#e8650a"], ["#ffb04a", "#d95a00"], ["#ffe6a0", "#d79a1c"], ["#ffffff", "#cfd6e2"], ["#ff8a90", "#c8202e"], ["#9cc2ff", "#2453b8"]].map(snipper)
    : bloesem ? [["#ffe6ee", "#ff9fba"], ["#ffffff", "#ffc2d4"], ["#ffd3e0", "#f784a6"]].map(blaadje) : [];

  const LAGEN = confetti ? [
    { deel: 0.45, r: [1.3, 1.9], v: [16, 24], a: 0.5 },
    { deel: 0.35, r: [2.1, 2.9], v: [22, 32], a: 0.75 },
    { deel: 0.2, r: [3.1, 4.1], v: [28, 40], a: 0.95 },
  ] : bloesem ? [
    { deel: 0.45, r: [1.6, 2.4], v: [14, 22], a: 0.5 },
    { deel: 0.35, r: [2.6, 3.6], v: [20, 30], a: 0.75 },
    { deel: 0.2, r: [4, 5.4], v: [26, 38], a: 0.95 },
  ] : [
    { deel: 0.52, r: [0.6, 1.1], v: [10, 18], a: 0.4 },
    { deel: 0.32, r: [1.1, 1.7], v: [18, 30], a: 0.6 },
    { deel: 0.16, r: [2, 3], v: [26, 40], a: 0.85, kristal: true },
  ];
  let w = 0, h = 0, vlokken = [];

  function maak(y) {
    const l = LAGEN.find((l, i) => (y.k -= l.deel) < 0 || i === LAGEN.length - 1);
    return { x: rnd(0, w), y: y.y ?? rnd(-h * 0.1, h), r: rnd(...l.r), v: rnd(...l.v), a: l.a * rnd(0.75, 1), kristal: !!l.kristal,
      hoek: rnd(0, 6.28), draai: rnd(-0.6, 0.6), fase: rnd(0, 6.28), zwaai: rnd(6, 18), tempo: rnd(0.25, 0.6),
      ...(bloesem && { kleur: Math.floor(rnd(0, blaadjes.length)), draai: rnd(-1.3, 1.3), zwaai: rnd(12, 30), tempo: rnd(0.3, 0.7), wind: rnd(-16, -5), tol: rnd(0.8, 2.2) }) };
  }
  function maat() {
    const r = plek.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const zelfdeBreedte = Math.abs(r.width - w) < 2;
    w = r.width; h = r.height;
    doek.width = Math.round(w * dpr); doek.height = Math.round(h * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Op de telefoon verandert de hoogte bij het scrollen (adresbalk): dan blijven de vlokken gewoon vallen.
    if (zelfdeBreedte && vlokken.length) return;
    // Ongeveer één vlok per 13.000 px², nooit meer dan 140.
    // Bloesem: minder blaadjes (ongeveer de helft), nooit meer dan 60.
    const aantal = bloesem ? Math.min(60, Math.round((w * h) / 13000 * dichtheid * (confetti ? 0.4 : 0.45))) : Math.min(140, Math.round((w * h) / 13000 * dichtheid));
    vlokken = Array.from({ length: aantal }, () => maak({ k: Math.random() }));
  }

  let t = 0;
  lus(plek, (dt) => {
    t += dt;
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, doek.width, doek.height);
    const dpr = doek.width / (w || 1);
    for (const f of vlokken) {
      f.y += f.v * dt;
      if (f.y - f.r * 4 > h) Object.assign(f, maak({ k: Math.random(), y: -14 }));
      if (bloesem) { f.x += f.wind * dt; if (f.x < -40) f.x += w + 80; }
      const x = f.x + Math.sin(t * f.tempo + f.fase) * f.zwaai;
      cx.globalAlpha = f.a;
      if (bloesem) {
        // Het blaadje draait en kantelt: de breedte gaat op en neer alsof het omklapt in de lucht.
        f.hoek += f.draai * dt;
        const s = f.r * 2.6;
        const kant = 0.22 + 0.78 * Math.abs(Math.cos(t * f.tol + f.fase));
        const c = Math.cos(f.hoek) * dpr, n = Math.sin(f.hoek) * dpr;
        cx.setTransform(c * kant, n * kant, -n, c, x * dpr, f.y * dpr);
        cx.drawImage(blaadjes[f.kleur], -s, -s, s * 2, s * 2);
      } else if (f.kristal) {
        f.hoek += f.draai * dt;
        const s = f.r * 3.2;
        const c = Math.cos(f.hoek) * dpr, n = Math.sin(f.hoek) * dpr;
        cx.setTransform(c, n, -n, c, x * dpr, f.y * dpr);
        cx.drawImage(kristal, -s, -s, s * 2, s * 2);
      } else {
        const s = f.r * 3;
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cx.drawImage(zacht, x - s, f.y - s, s * 2, s * 2);
      }
    }
    cx.globalAlpha = 1;
  });
  let wacht = 0;
  addEventListener("resize", () => { clearTimeout(wacht); wacht = setTimeout(maat, 150); });
  maat();
}

// ------------------------------------------------------------------ slee ---
// De slee van de kerstman vliegt af en toe vanaf de horizon rechts de ruimte in, achter Orbit langs, met goudstof erachter.
// Op groot scherm blijft hij rechts van de tekst; op de telefoon vliegt hij onder de tekst door.
function slee(laag) {
  const svg = laag.querySelector(".slee");
  const doek = laag.querySelector(".slee-stof");
  const cx = doek.getContext("2d");
  if (!svg || !cx) return;
  const VLUCHT = 10, PAUZE = 14, EERSTE = 2.2;
  let klok = -EERSTE; // < 0: wachten op de eerste vlucht
  let w = 0, h = 0, dpr = 1, bw = 0, bh = 0;
  const stof = [];

  const stip = document.createElement("canvas");
  stip.width = stip.height = 24;
  const sc = stip.getContext("2d");
  const g = sc.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, "rgba(255,244,214,1)");
  g.addColorStop(0.3, "rgba(255,208,120,0.75)");
  g.addColorStop(1, "rgba(255,190,90,0)");
  sc.fillStyle = g;
  sc.fillRect(0, 0, 24, 24);

  function maat() {
    const r = laag.getBoundingClientRect();
    w = r.width; h = r.height;
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    doek.width = Math.round(w * dpr); doek.height = Math.round(h * dpr);
    // Een svg heeft geen offsetWidth: lees de maat van de slee uit de css (zonder de vliegbeweging).
    const cs = getComputedStyle(svg);
    bw = parseFloat(cs.width) || 0; bh = parseFloat(cs.height) || 0;
  }
  function baan() {
    if (w < 761) return { p0: [w * 1.15, h * 0.82], c: [w * 0.55, h * 0.56], p2: [w * -0.35, h * 0.7], s0: 0.85, s1: 0.6 };
    return { p0: [w * 1.08, h * 0.6], c: [w * 0.82, h * 0.16], p2: [w * 0.53, h * 0.13], s0: 1, s1: 0.4 };
  }

  lus(laag.closest(".hero") || laag, (dt) => {
    klok += dt;
    if (klok >= VLUCHT + PAUZE) klok -= VLUCHT + PAUZE;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, w, h);
    const p = klok / VLUCHT;
    if (klok >= 0 && p <= 1) {
      const { p0, c, p2, s0, s1 } = baan();
      const t = p * 0.75 + 0.25 * (0.5 - 0.5 * Math.cos(Math.PI * p));
      const u = 1 - t;
      const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0];
      const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1];
      const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]);
      const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]);
      // Naar links vliegen = gespiegeld; de neus kantelt mee met de baan, iets gedempt.
      let hoek = Math.atan2(dy, dx) + Math.PI;
      if (hoek > Math.PI) hoek -= 2 * Math.PI;
      hoek *= 0.6;
      const s = s0 + (s1 - s0) * t;
      const zicht = Math.min(1, p / 0.08) * Math.min(1, (1 - p) / 0.2);
      svg.style.opacity = zicht.toFixed(3);
      svg.style.transform = `translate(${(x - bw / 2).toFixed(1)}px,${(y - bh / 2).toFixed(1)}px) rotate(${hoek.toFixed(4)}rad) scale(${(-s).toFixed(3)},${s.toFixed(3)})`;
      // Goudstof uit de achterkant van de slee (gespiegeld: die zit rechts).
      const ax = 0.46 * bw * s, ay = 0.18 * bh * s;
      const ox = x + ax * Math.cos(hoek) - ay * Math.sin(hoek), oy = y + ax * Math.sin(hoek) + ay * Math.cos(hoek);
      for (let k = 0; k < 2; k++) stof.push({ x: ox + rnd(-3, 3), y: oy + rnd(-3, 3), vx: rnd(-6, 10), vy: rnd(4, 16), leeftijd: 0, duur: rnd(0.8, 1.6), r: rnd(1.2, 3.2) * s, a: zicht });
    } else {
      svg.style.opacity = "0";
    }
    for (let i = stof.length - 1; i >= 0; i--) {
      const d = stof[i];
      d.leeftijd += dt;
      if (d.leeftijd >= d.duur) { stof.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt;
      cx.globalAlpha = d.a * (1 - d.leeftijd / d.duur) * (0.6 + 0.4 * Math.sin(d.leeftijd * 18 + i));
      const r = d.r * 2.2;
      cx.drawImage(stip, d.x - r, d.y - r, r * 2, r * 2);
    }
    cx.globalAlpha = 1;
  });
  let wacht = 0;
  addEventListener("resize", () => { clearTimeout(wacht); wacht = setTimeout(maat, 150); });
  maat();
}

// Een confettisnipper (een smal strookje papier met een glimmend randje), vooraf getekend zodat elk frame alleen kopiëren is.
function snipper([licht, donker]) {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  const g = c.getContext("2d");
  g.translate(24, 24);
  const kleur = g.createLinearGradient(-8, 0, 8, 0);
  kleur.addColorStop(0, donker);
  kleur.addColorStop(0.45, licht);
  kleur.addColorStop(1, donker);
  g.fillStyle = kleur;
  g.beginPath();
  g.roundRect(-7, -16, 14, 32, 2.5);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.fillRect(-4, -15, 2.2, 30);
  return c;
}

// Een bloesemblaadje (met het kleine inkepinkje bovenaan), vooraf getekend zodat elk frame alleen kopiëren is.
function blaadje([licht, donker]) {
  const c = document.createElement("canvas");
  c.width = c.height = 48;
  const g = c.getContext("2d");
  g.translate(24, 24);
  const kleur = g.createLinearGradient(0, 19, 0, -19);
  kleur.addColorStop(0, donker);
  kleur.addColorStop(0.55, licht);
  kleur.addColorStop(1, licht);
  g.fillStyle = kleur;
  g.shadowColor = "rgba(255,190,215,0.55)";
  g.shadowBlur = 4;
  g.beginPath();
  g.moveTo(0, 19);
  g.bezierCurveTo(-13, 9, -13, -12, -4.5, -19);
  g.lineTo(0, -14.5);
  g.lineTo(4.5, -19);
  g.bezierCurveTo(13, -12, 13, 9, 0, 19);
  g.fill();
  g.shadowBlur = 0;
  g.strokeStyle = "rgba(255,255,255,0.45)";
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, 16);
  g.quadraticCurveTo(1, 0, 0, -12);
  g.stroke();
  return c;
}

// ------------------------------------------------------------------ paashaas ---
// De paashaas met zijn mand huppelt af en toe over de horizon van de aarde, van rechts naar links. Onderweg stopt hij even
// en kijkt om naar Orbit in het paasei. Op groot scherm blijft hij rechts van de tekst; op de telefoon huppelt hij het
// hele scherm over. De horizon is een cirkel in de aardefoto (top op 760 / 488 van 1536 x 1024, straal ongeveer 2900).
function haas(laag) {
  const svg = laag.querySelector(".haas");
  const foto = document.querySelector("#hero-earth img");
  if (!svg || !foto) return;
  const SPRONG = 0.46, GROND = 0.14, STIL = 1.8, PAUZE = 16, EERSTE = 5.6;
  let klok = -EERSTE; // < 0: wachten op de eerste keer (pas als het ei open is)
  let w = 0, bw = 0, bh = 0, plan = null;
  // Losse delen die meebewegen: achterpoot (heup 84/80), voorpoot (schouder 49/76), oren (voet 47/34 en 44/33) en de mand.
  const deel = (k) => svg.querySelector(".hs-" + k);
  const D = { achter: deel("achterpoot"), voor: deel("voorpoot"), oorA: deel("oor-a"), oorB: deel("oor-b"), mand: deel("mand") };
  const zet = (el, t) => { if (el) el.setAttribute("transform", t); };
  const glad = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  function maat() {
    w = laag.getBoundingClientRect().width;
    // Een svg heeft geen offsetWidth: lees de maat uit de css.
    const cs = getComputedStyle(svg);
    bw = parseFloat(cs.width) || 0; bh = parseFloat(cs.height) || 0;
    const telefoon = w < 761;
    const x0 = telefoon ? w * 1.15 : w * 1.06, x1 = telefoon ? -w * 0.2 : w * 0.5;
    const stop = telefoon ? w * 0.2 : w * 0.59; // hier staat hij even stil, naast het ei
    const n = Math.max(4, Math.round((x0 - x1) / Math.max(30, bw * 0.62)));
    const d = (x0 - x1) / n;
    plan = { x0, x1, d, n, k: Math.max(1, Math.round((x0 - stop) / d)), telefoon };
    plan.duur = n * (SPRONG + GROND) + STIL;
  }
  // Hoogte van de horizon op plek x (in de laag) en de helling daar.
  function horizon(x) {
    const f = foto.getBoundingClientRect(), l = laag.getBoundingClientRect();
    const k = f.width / 1536, R = 2900;
    const xi = (x + l.left - f.left) / k - 760;
    const wortel = Math.sqrt(Math.max(1, R * R - xi * xi));
    return [f.top - l.top + (488 + R - wortel) * k, Math.atan(xi / wortel)];
  }
  // Waar is de haas op moment tau van zijn tocht?
  function stand(tau) {
    const per = SPRONG + GROND, voor = plan.k * per;
    if (tau >= voor && tau < voor + STIL) return { x: plan.x0 - plan.k * plan.d, lucht: 0, q: 1, stil: (tau - voor) / STIL };
    if (tau >= voor + STIL) tau -= STIL;
    const i = Math.floor(tau / per), u = tau - i * per;
    if (i >= plan.n) return null;
    if (u < SPRONG) { const q = u / SPRONG; return { x: plan.x0 - (i + q) * plan.d, lucht: Math.sin(Math.PI * q), q }; }
    return { x: plan.x0 - (i + 1) * plan.d, lucht: 0, q: 1, neer: (u - SPRONG) / GROND };
  }

  lus(laag.closest(".hero") || laag, (dt) => {
    if (!plan) return;
    klok += dt;
    if (klok >= plan.duur + PAUZE) klok -= plan.duur + PAUZE;
    const st = klok >= 0 ? stand(klok) : null;
    if (!st) { svg.style.opacity = "0"; return; }
    const [y, helling] = horizon(st.x);
    // Neus omhoog bij het afzetten, omlaag bij het landen; even inveren bij de landing.
    const neus = st.lucht ? 0.16 * Math.cos(Math.PI * st.q) : 0;
    const veer = st.neer != null ? Math.sin(Math.PI * st.neer) : 0;
    const sy = 1 - 0.12 * veer + 0.05 * st.lucht, sx = 1 + 0.07 * veer - 0.03 * st.lucht;
    // Tijdens de stop kijkt hij om (spiegelen) naar het ei en daarna weer verder.
    let kijk = 1, hupje = 0, oor = 0, wip = 0;
    if (st.stil != null) {
      // Omdraaien gaat met een klein hupje, en halverwege wiebelt hij even met zijn oren.
      const s = st.stil;
      kijk = s < 0.18 ? 1 : s < 0.28 ? Math.cos(Math.PI * (s - 0.18) / 0.1) : s < 0.72 ? -1 : s < 0.82 ? -Math.cos(Math.PI * (s - 0.72) / 0.1) : 1;
      if (Math.abs(kijk) < 0.12) kijk = Math.sign(kijk || 1) * 0.12;
      if (s > 0.16 && s < 0.3) hupje = Math.sin(Math.PI * (s - 0.16) / 0.14);
      if (s > 0.7 && s < 0.84) hupje = Math.sin(Math.PI * (s - 0.7) / 0.14);
      if (s > 0.42 && s < 0.6) oor = -9 * Math.sin(Math.PI * (s - 0.42) / 0.06) * (1 - (s - 0.42) / 0.18);
    }
    // In de lucht: achterpoten strekken bij het afzetten, voorpoten reiken naar de landing, oren en mand hangen iets achter.
    const lucht = st.lucht > 0 || (st.q < 1 && st.neer == null && st.stil == null);
    const strek = lucht ? glad(st.q, 0, 0.12) * (1 - glad(st.q, 0.3, 0.65)) : 0;
    const reik = lucht ? glad(st.q, 0.45, 0.9) : 0;
    if (lucht) { oor = 15 * Math.cos(Math.PI * st.q); wip = 1.6 * Math.cos(Math.PI * st.q); }
    if (st.neer != null) { oor = -7 * Math.sin(Math.PI * st.neer); wip = -1.2 * Math.sin(Math.PI * st.neer); }
    zet(D.achter, `rotate(${(-38 * strek).toFixed(1)} 84 80)`);
    zet(D.voor, `rotate(${(30 * reik).toFixed(1)} 49 76)`);
    zet(D.oorA, `rotate(${(oor * 0.8).toFixed(1)} 47 34)`);
    zet(D.oorB, `rotate(${oor.toFixed(1)} 44 33)`);
    zet(D.mand, `translate(0 ${wip.toFixed(2)})`);
    const zicht = plan.telefoon ? 1 : Math.max(0, Math.min(1, (st.x - plan.x1) / (plan.d * 2)));
    const sprong = bh * (0.34 * st.lucht + 0.12 * hupje);
    svg.style.opacity = zicht.toFixed(3);
    svg.style.transform = `translate(${(st.x - bw / 2).toFixed(1)}px,${(y - bh * 0.95 - sprong).toFixed(1)}px) rotate(${(helling + neus).toFixed(4)}rad) scale(${(sx * kijk).toFixed(3)},${sy.toFixed(3)})`;
  });
  let wacht = 0;
  addEventListener("resize", () => { clearTimeout(wacht); wacht = setTimeout(maat, 150); });
  maat();
}
