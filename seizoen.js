// Seizoensthema's voor de website. Elk thema staat alleen aan binnen zijn eigen datums en gaat daarna vanzelf uit,
// dus niemand hoeft eraan te denken het weg te halen. Een nieuw thema (bijvoorbeeld voor een ander moment in het jaar)
// voeg je toe aan THEMAS met een eigen klasse in site.css.
// Testen buiten de datums: ?seizoen=kerst zet het thema aan, ?seizoen=geen zet alles uit,
// en ?datum=2027-01-02 doet alsof het die dag is (handig om nieuwjaar of volgend jaar te bekijken).
const THEMAS = [
  // Kerst: van 1 december tot en met 6 januari (Driekoningen), elk jaar opnieuw.
  { naam: "kerst", aan: (d) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6) },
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
}

function leesDatum(tekst) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tekst || "");
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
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

// ------------------------------------------------------------------ sneeuw ---
// Sneeuw in drie lagen: ver en midden als zachte vlokjes, dichtbij als echte sneeuwkristallen die langzaam draaien.
function sneeuw(plek, dichtheid) {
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

  const LAGEN = [
    { deel: 0.52, r: [0.6, 1.1], v: [10, 18], a: 0.4 },
    { deel: 0.32, r: [1.1, 1.7], v: [18, 30], a: 0.6 },
    { deel: 0.16, r: [2, 3], v: [26, 40], a: 0.85, kristal: true },
  ];
  let w = 0, h = 0, vlokken = [];

  function maak(y) {
    const l = LAGEN.find((l, i) => (y.k -= l.deel) < 0 || i === LAGEN.length - 1);
    return { x: rnd(0, w), y: y.y ?? rnd(-h * 0.1, h), r: rnd(...l.r), v: rnd(...l.v), a: l.a * rnd(0.75, 1), kristal: !!l.kristal,
      hoek: rnd(0, 6.28), draai: rnd(-0.6, 0.6), fase: rnd(0, 6.28), zwaai: rnd(6, 18), tempo: rnd(0.25, 0.6) };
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
    const aantal = Math.min(140, Math.round((w * h) / 13000 * dichtheid));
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
      const x = f.x + Math.sin(t * f.tempo + f.fase) * f.zwaai;
      cx.globalAlpha = f.a;
      if (f.kristal) {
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
