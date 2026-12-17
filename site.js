(async () => {
const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;
// -------------------------------------------------------------- runtime ---
function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error("shader: " + log);
  }
  return s;
}
function program(gl, frag) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, frag));
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
  const cache = {};
  const loc = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n)));
  return { p, loc };
}
function context(canvas, alpha) {
  const opts = { alpha, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" };
  const gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
  if (!gl) return null;
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return gl;
}
function texFrom(gl, source, unit, existing) {
  const tex = existing || gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}
function sizeCanvas(canvas, w, h, dpr) {
  const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr));
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; return true; }
  return false;
}
// ----------------------------------------------------------------- aarde ---
// De aardfoto van de Live-pagina, die heel traag draait. Het oppervlak draait om het middelpunt van de
// planeet (ver onder het beeld); de rand met zijn gloed en de lucht blijven staan, zoals bij een echte
// planeet die onder de zon door draait.
const EARTH = `precision highp float;
uniform vec2 uRes; uniform sampler2D uTex; uniform sampler2D uLight; uniform float uShift;
const vec2 IMG = vec2(1536.0, 1024.0);
const vec2 C = vec2(760.0, 3370.0);
const float R = 2882.0;
// De foto heeft oppervlak tussen TMIN en TMIN + LOOP + BAND (in radialen om het middelpunt van de planeet).
// Na LOOP begint het oppervlak opnieuw; in de BAND vloeit het eind zacht over in het begin, zodat er geen naad is.
const float TMIN = -0.26;
const float LOOP = 0.40;
const float BAND = 0.12;
vec2 at(float th, float r) { return C + r * vec2(sin(th), -cos(th)); }
vec3 photo(vec2 Q) { vec2 q = clamp(Q / IMG, vec2(0.0), vec2(1.0)); return texture2D(uTex, vec2(q.x, 1.0 - q.y)).rgb; }
float light(vec2 Q) { vec2 q = clamp(Q / IMG, vec2(0.0), vec2(1.0)); return dot(texture2D(uLight, vec2(q.x, 1.0 - q.y)).rgb, vec3(0.3, 0.59, 0.11)); }
void main(){
  vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
  vec2 P = uv * IMG;
  vec2 d = P - C;
  float r = length(d);
  float th = atan(d.x, -d.y);
  float u = mod(th - uShift - TMIN, LOOP);
  vec2 Q1 = at(TMIN + u, r);
  vec3 col = photo(Q1);
  float src = light(Q1);
  if (u < BAND) {
    vec2 Q2 = at(TMIN + u + LOOP, r);
    float w = smoothstep(0.0, 1.0, u / BAND);
    col = mix(photo(Q2), col, w);
    src = mix(light(Q2), src, w);
  }
  // Het licht blijft staan (de gloed van de opkomende zon), alleen wolken en land schuiven.
  col *= clamp((light(P) + 0.012) / (src + 0.012), 0.35, 2.6);
  vec3 base = photo(P);
  float surface = 1.0 - smoothstep(R - 70.0, R - 18.0, r);
  gl_FragColor = vec4(mix(base, col, surface), 1.0);
}`;
function createEarth(canvas, image) {
  const gl = context(canvas, false);
  if (!gl) return null;
  const P = program(gl, EARTH);
  const tex = texFrom(gl, image, 0, null);
  // Een kleine, wazige kopie van de foto is de lichtkaart.
  const small = document.createElement("canvas");
  small.width = 48; small.height = 32;
  const c2 = small.getContext("2d");
  c2.filter = "blur(1.5px)";
  c2.drawImage(image, 0, 0, 48, 32);
  const lightTex = texFrom(gl, small, 1, null);
  return {
    gl,
    render(w, h, dpr, shift) {
      // Nooit scherper dan de foto zelf; dat scheelt veel rekenwerk op grote schermen.
      const k = Math.min(dpr, 1536 / Math.max(1, w));
      sizeCanvas(canvas, w, h, k);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(P.p);
      gl.uniform2f(P.loc("uRes"), canvas.width, canvas.height);
      gl.uniform1f(P.loc("uShift"), shift);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(P.loc("uTex"), 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lightTex);
      gl.uniform1i(P.loc("uLight"), 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}


const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fineMQ = matchMedia("(hover: hover) and (pointer: fine)");
const isPhone = () => innerWidth <= 760;
const root = document.documentElement;

window.ScrollCraft.mount(document);

// ------------------------------------------------------------------ balk --
const bar = $("#bar");
const menuBtn = $("#bar-menu");
const sheet = $("#sheet");
function setMenu(open) {
  menuBtn.setAttribute("aria-expanded", String(open));
  sheet.hidden = !open;
  menuBtn.querySelector("use").setAttribute("href", open ? "#i-x" : "#i-menu");
}
document.addEventListener('pointerdown', e => {
  if (!sheet.hidden && !sheet.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
});
matchMedia('(min-width:901px)').addEventListener('change',()=>setMenu(false));
menuBtn.addEventListener("click", () => setMenu(sheet.hidden));
sheet.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) { setMenu(false); menuBtn.focus(); } });

// Links binnen de pagina in het menu springen in één keer naar hun stuk: het beeld dooft kort uit,
// de pagina staat meteen op de goede plek en komt weer op. Zo scroll je niet door alle bewegende stukken heen.
const veil = document.createElement("div");
veil.className = "veil";
veil.setAttribute("aria-hidden", "true");
document.body.append(veil);
const LAND = { "#werk": () => $("#werk"), "#vragen": () => $("#vragen"), "#voor-wie": () => $("#voor-wie") };
function jumpTo(id) {
  const el = (LAND[id] && LAND[id]()) || $(id);
  if (!el) return;
  const pad = id === "#contact" || id === "#top" || id === "#probleem" || id === "#werk" ? 0 : bar.offsetHeight + 24;
  // "Voor wie" opent de vraag in de vragenlijst.
  if (el.tagName === "DETAILS") el.open = true;
  const go = () => {
    scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - pad), behavior: "instant" });
    history.replaceState(null, "", id);
    if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    el.focus({preventScroll:true});
  };
  if (reduce) { go(); return; }
  veil.classList.add("on");
  setTimeout(() => { go(); requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove("on"))); }, 260);
}
// De balk laat zien in welk onderdeel je bent.
const spyLinks = $$(".bar-links a");
const spyIO = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  spyLinks.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
["probleem", "werk", "contact", "vragen"].forEach((id) => { const el = document.getElementById(id); if (el) spyIO.observe(el); });
const heroIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) spyLinks.forEach((a) => a.removeAttribute("aria-current")); }, { rootMargin: "-45% 0px -50% 0px" });
heroIO.observe($("#top"));
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.classList.contains("skip-link")) return;
  const id = a.getAttribute("href");
  if (id.length < 2 || !$(id)) return;
  e.preventDefault();
  jumpTo(id);
});

// ---------------------------------------------------------------- muis ----
const ptr = { x: innerWidth / 2, y: innerHeight / 2, moved: -1e9 };
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || !fineMQ.matches || reduce) return;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.moved = performance.now();
}, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { ptr.moved = -1e9; });
const ptrLive = () => performance.now() - ptr.moved < 2200;

// ------------------------------------------------------------- WebGL ------
// Alleen de orb en de draaiende aarde gebruiken WebGL; zonder WebGL staan ze stil als beeld.
const cast = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl") || c.getContext("experimental-webgl")); } catch { return false; } })();
if (!cast) root.classList.add("no-gl");

document.querySelectorAll('[data-earth]').forEach(img=>img.src=window.horizonEarth);
await document.fonts.ready;

// ----------------------------------------------------------------- hero ---
// De echte orb zweeft boven de aarde van de Live-pagina. Sterren, aarde en orb bewegen elk in hun eigen tempo
// bij scrollen, en leunen een klein beetje mee met de muis.
const heroEl = $(".hero");
const orbBox = $("#hero-orb");
const earth = $("#hero-earth");
const stars = $("#hero-stars");
const heroTitle = $("#hero-title");
const foot = $("#hero-foot");
const H = { lx: 0, ly: 0, layoutKey: "" };
const EARTH_APEX = { x: 760 / 1536, y: 488 / 1024 };


// De aarde draait: wolken en land schuiven langzaam naar rechts (van west naar oost), de gloed blijft staan.
const EARTH_SPIN = 0.4 / 120; // één rondje van de foto in twee minuten
const earthCanvas = $("#hero-earth-gl");
const earthImg = $("#hero-earth img");
let earthGL = null;
if (cast && !reduce) {
  const start = () => {
    try { earthGL = createEarth(earthCanvas, earthImg); if (earthGL) earth.classList.add("is-turning"); } catch (err) { console.warn("[rizona] aarde draait niet", err); }
  };
  if (earthImg.complete && earthImg.naturalWidth) start(); else earthImg.addEventListener("load", start, { once: true });
}

function placeEarth() {
  // Herziening 71: de orb staat rechts. De gloed op de horizon van de foto ligt links van de orb en net onder hem,
  // zodat de orb boven de horizon zweeft (zoals het ontwerp van 27 november).

  const phone = isPhone();
  const w = Math.max(innerWidth * (phone ? 2.6 : 1.55), 1100);
  const h = w * 1024 / 1536;
  const orbCx = orbBox.offsetLeft + orbBox.offsetWidth / 2;
  const apexX = orbCx - innerWidth * (phone ? 0.1 : 0.14);
  const apexY = orbBox.offsetTop + orbBox.offsetHeight * (phone ? 0.95 : 0.905);
  earth.style.setProperty("--earth-w", w + "px");
  earth.style.top = (apexY - h * EARTH_APEX.y) + "px";
  earth.style.marginLeft = (apexX - innerWidth / 2 - (EARTH_APEX.x - 0.5) * w) + "px";
}

function heroFrame(T, dt) {
  const r = heroEl.getBoundingClientRect();
  if (r.bottom <= 0) return;
  const key = [innerWidth, innerHeight].join(",");
  if (key !== H.layoutKey) { H.layoutKey = key; placeEarth(); }
  if (reduce) return;
  const s = Math.max(0, -r.top);
  const k = 1 - Math.pow(0.001, dt);
  const live = ptrLive();
  H.lx = lerp(H.lx, live ? (ptr.x / innerWidth - 0.5) : 0, k * 0.25);
  H.ly = lerp(H.ly, live ? (ptr.y / innerHeight - 0.5) : 0, k * 0.25);
  // Ver weg beweegt trager: sterren 0,3, aarde 0,55, orb 0,85, tekst gewoon mee.
  stars.style.transform = `translate3d(${(H.lx * -6).toFixed(1)}px,${(s * 0.7 + H.ly * -4).toFixed(1)}px,0)`;
  earth.style.setProperty("--earth-y", (s * 0.45 + H.ly * -8).toFixed(1) + "px");
  earth.style.transform = `translate3d(calc(-50% + ${(H.lx * -12).toFixed(1)}px), var(--earth-y), 0)`;
  orbBox.style.transform = `translate3d(${(H.lx * 14).toFixed(1)}px,${(s * 0.15 + H.ly * 8).toFixed(1)}px,0) scale(${(1 - Math.min(s / r.height, 1) * 0.08).toFixed(4)})`;
  if (earthGL) {
    const eb = earth.getBoundingClientRect();
    earthGL.render(eb.width, eb.height, Math.min(devicePixelRatio || 1, 1.25), T * EARTH_SPIN);
  }
  const fade = clamp(s / (r.height * 0.45));
  foot.style.opacity = (1 - smooth(fade)).toFixed(3);
  heroTitle.style.transform = s > 0 ? `translate3d(0,${(s * -0.08).toFixed(1)}px,0)` : "";
}

// ------------------------------------------------------------- jij weet het ---
// "Jouw kennis [vak] op LinkedIn." Bij het scrollen gaat het vak open tot het hele scherm; de woorden schuiven opzij en de zin komt erop.
const zicht = $("#staan");
const zichtStage = $(".zicht-stage");
// De kaartjes draaien als satellieten in een baan om het logo: achter het logo kleiner en zachter, ervoor groter.
const zfCards = $$(".zf-card");
const ORBIT_START = [-2.55, -0.75, 0.95, 2.45];
function zichtFrame(T) {
  const r = zicht.getBoundingClientRect();
  const vh = innerHeight, vw = innerWidth;
  if (r.bottom < 0 || r.top > vh) return;
  let g = 1, c = 1;
  if (!reduce) {
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    g = smooth(clamp((p - 0.22) / 0.52));
    c = smooth(clamp((p - 0.74) / 0.2));
  }
  zichtStage.style.setProperty("--g", g.toFixed(4));
  zichtStage.style.setProperty("--c", c.toFixed(4));
  const phone = isPhone();
  const rx = phone ? Math.min(vw * .27, vw * .5 - 90) : .29 * vw, ry = (phone ? 0.235 : 0.21) * vh, cy = phone ? -0.032 * vh : 0;
  const spread = 0.45 + g * 0.55;
  // Pas als de woorden weg zijn, komen de kaartjes erbij.
  const fade = clamp((g - 0.55) * 3);
  // Op de telefoon drie kleinere kaartjes (zonder het concept), gelijk verdeeld over de baan.
  const shown = phone ? [0, 1, 3] : [0, 1, 2, 3];
  zfCards.forEach((el, i) => {
    const k = shown.indexOf(i);
    el.style.display = k < 0 ? "none" : "";
    if (k < 0) return;
    const start = phone ? -2.4 + k * (Math.PI * 2 / 3) : ORBIT_START[i];
    const a = start + (reduce ? 0 : T * 0.11);
    const wob = 1 + (reduce ? 0 : 0.05 * Math.sin(T * 0.6 + i * 1.7));
    const x = Math.cos(a) * rx * spread * wob;
    const y = Math.sin(a) * ry * spread * wob + cy;
    const depth = Math.sin(a); // -1 achter het logo, 1 ervoor
    const s = (0.84 + 0.16 * (depth + 1) / 2) * (phone ? 0.8 : 1);
    el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(3)})`;
    el.style.opacity = (fade * (0.78 + 0.22 * (depth + 1) / 2)).toFixed(3);
    el.style.zIndex = depth > 0 ? "8" : "2";
  });
}

// ------------------------------------------------------------- probleem ---
// Het stuk staat vast. Je scroll kiest het pijnpunt; links licht het op, rechts staat het beeld erbij en blijft staan.
const pain = $("#probleem");
const painItems = $$("#pain-list li");
const painScenes = $$(".ps-scene");
const painPunch = $("#pain-punch");
const painWords = $$("#pain-punch .pp-w");
let painOn = -1;
function painFrame() {
  const r = pain.getBoundingClientRect();
  const vh = innerHeight;
  if (r.bottom < 0 || r.top > vh) return;
  const p = clamp(-r.top / Math.max(1, r.height - vh));
  // Drie pijnpunten in de eerste 75 procent, daarna komt de zin onder de lijst en licht hij woord voor woord op.
  const i = Math.min(painScenes.length - 1, Math.floor(clamp(p / 0.75) * painScenes.length));
  const pp = smooth((p - 0.75) / 0.06);
  painPunch.style.setProperty("--pp", pp.toFixed(3));
  painWords.forEach((w, j) => w.style.setProperty("--wk", (reduce ? (pp > 0.5 ? 1 : 0) : smooth((p - 0.77 - j * 0.03) / 0.05)).toFixed(3)));
  painPunch.style.setProperty("--pk", (reduce ? (pp > 0.5 ? 1 : 0) : smooth((p - 0.9) / 0.06)).toFixed(3));
  if (i === painOn) return;
  painOn = i;
  painItems.forEach((li, j) => li.classList.toggle("on", j === i));
  painScenes.forEach((el, j) => el.classList.toggle("on", j === i));
}

// ------------------------------------------------------------- zo werkt het ---
// Zoals op mathewgroen.com/werkwijze: in de kaart speelt een stil voorbeeld zolang de kaart goed in beeld is, en het
// stopt als je wegscrolt. Een klik opent de echte video groot, met geluid en eigen knoppen (ook volledig scherm), met
// de hoofdknop eronder. Bij minder beweging speelt het voorbeeld niet; dan staat er een stilstaand beeld.
const werk = $("#werk");
const vid = $("#vid");
const vidFrame = $("#vid-frame");
const vidTilt = $("#vid-tilt");
const vModal = $("#vid-modal");
const vmVideo = $("#vm-video");
const VID_SRC = vid.getAttribute("src");
let vModalOpen = false;
let vidSeen = false;
const vidGo = () => { const p = vid.play(); if (p) p.catch(() => {}); };
vid.addEventListener("playing", () => vidFrame.classList.add("is-playing"));
vid.addEventListener("pause", () => vidFrame.classList.remove("is-playing"));
if (!reduce) {
  new IntersectionObserver(([e]) => {
    vidSeen = e.isIntersecting;
    if (vidSeen && !vModalOpen) vidGo(); else vid.pause();
  }, { threshold: 0.6 }).observe(vidFrame);
}
document.addEventListener("visibilitychange", () => { if (document.hidden) vid.pause(); else if (vidSeen && !vModalOpen && !reduce) vidGo(); });
function openVideo() {
  vModalOpen = true;
  vid.pause();
  if (!vmVideo.getAttribute("src")) vmVideo.setAttribute("src", VID_SRC);
  vModal.hidden = false;
  root.classList.add("vm-open");
  requestAnimationFrame(() => vModal.classList.add("is-open"));
  vmVideo.currentTime = 0;
  const p = vmVideo.play(); if (p) p.catch(() => {});
  $(".vm-close", vModal).focus();
}
function closeVideo() {
  if (!vModalOpen) return;
  vModalOpen = false;
  vmVideo.pause();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  vModal.classList.remove("is-open");
  root.classList.remove("vm-open");
  setTimeout(() => { if (!vModalOpen) vModal.hidden = true; }, reduce ? 0 : 260);
  vidFrame.focus({ preventScroll: true });
  if (vidSeen && !reduce) vidGo();
}
vidFrame.addEventListener("click", openVideo);
vModal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeVideo(); });
addEventListener("keydown", (e) => {
  if (!vModalOpen) return;
  if (e.key === "Escape") { e.preventDefault(); closeVideo(); }
  if (e.key === "Tab") {
    // De focus blijft in de speler.
    const f = $$("button, a, video", vModal).filter((el) => el.offsetParent);
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
});
// Bij het scrollen komt de video naar je toe, zoals op mathewgroen.com: hij ligt eerst achterover (40 graden) en is
// kleiner. Hij staat al rechtop op volle grootte als het stuk op zijn plek staat (de kop net onder de balk, zoals na
// een klik in het menu), zodat je niet langs de video hoeft te scrollen om hem af te zien.
const vidStage = $("#werk .vid-stage");
const vidHead = $("#werk .vid-head");
const VR = { p: -1 };
function vidReveal() {
  if (reduce) return;
  const r = vidStage.getBoundingClientRect();
  const vh = innerHeight;
  if (r.bottom < -vh * 0.2 || r.top > vh * 1.3) return;
  const start = vh * 1.05;
  // Herziening 71: het stuk vult precies één scherm; de video staat recht zodra het stuk bovenaan staat.
  const end = (r.top - werk.getBoundingClientRect().top) + vh * 0.04;
  const target = clamp((start - r.top) / Math.max(1, start - end));
  VR.p = VR.p < 0 ? target : lerp(VR.p, target, 0.18);
  if (Math.abs(VR.p - target) < 0.0005) VR.p = target;
  const tilt = isPhone() ? 26 : 40;
  vidTilt.style.transform = `perspective(1400px) scale(${(0.72 + 0.28 * VR.p).toFixed(4)}) rotateX(${(tilt * (1 - VR.p)).toFixed(3)}deg)`;
}
// De kaart kantelt zacht naar de muis, zoals bij Mathew (alleen met een muis, niet bij minder beweging).
if (fineMQ.matches && !reduce) {
  vidTilt.addEventListener("pointermove", (e) => {
    const r = vidTilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    vidTilt.style.setProperty("--ry", (x * 6).toFixed(2) + "deg");
    vidTilt.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
  });
  vidTilt.addEventListener("pointerleave", () => { vidTilt.style.setProperty("--ry", "0deg"); vidTilt.style.setProperty("--rx", "0deg"); });
}

// ----------------------------------------------------------- wat we doen --
const drawIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("drawn"); drawIO.unobserve(e.target); } });
}, { threshold: 0.45 });
$$(".illus").forEach((el) => (reduce ? el.classList.add("drawn") : drawIO.observe(el)));

// ------------------------------------------------------------ de naam ---
// In de vragen: open "Wie zijn jullie" en "Rizona" valt uiteen in rise en zone.
const naamQ = $("#naam-q");
naamQ.addEventListener("toggle", () => {
  naamQ.classList.remove("play");
  if (!naamQ.open) return;
  if (reduce) { naamQ.classList.add("play"); return; }
  void naamQ.offsetWidth;
  requestAnimationFrame(() => requestAnimationFrame(() => naamQ.classList.add("play")));
});

const slot = $("#contact");
$$(".copy-mail").forEach((btn) => btn.addEventListener("click", async () => {
  const label = btn.querySelector("span");
  const en = root.lang === "en";
  try { await navigator.clipboard.writeText("hello@rizonastudio.com"); label.textContent = en ? "Copied" : "Gekopieerd"; }
  catch { label.textContent = "hello@rizonastudio.com"; }
  setTimeout(() => (label.textContent = en ? "Copy email address" : "Kopieer e-mailadres"), 2400);
}));

// ---------------------------------------------------------- diepe ruimte ---
// De achtergrond achter het probleem en de video, in plaats van zwart. Bij het probleem: sterren en een koele nevel,
// met de ring rond het beeld. Bij de video verdwijnen de sterren en staat de video op een donker podium: een zachte
// gloed erachter en de ring eromheen. Voor het contactblok komen de sterren terug.
const deep = $("#deep");
const deepStars = $("#deep-stars");
const deepOrbits = $("#deep-orbits");
function deepFrame() {
  const vh = innerHeight, vw = innerWidth;
  const pr = pain.getBoundingClientRect(), wr = werk.getBoundingClientRect(), sr = slot.getBoundingClientRect();
  // De achtergrond komt pas op als het LinkedIn-stuk helemaal weg is (dan staat het probleem vast), zodat er geen rand
  // tussen de twee te zien is. Hij verdwijnt weer voor het contactblok, dat zijn eigen sterren en aarde heeft.
  const dp = Math.min(smooth((-pr.top + vh * 0.02) / (vh * 0.45)), smooth((sr.top - vh * 0.3) / (vh * 0.6)));
  deep.style.opacity = dp.toFixed(3);
  if (dp <= 0) return;
  // Het podium komt op als de video in beeld komt en gaat weer weg aan het eind.
  const hIn = smooth((vh * 1.05 - wr.top) / (vh * 0.7));
  const h = Math.min(hIn, smooth((wr.bottom - vh * 0.55) / (vh * 0.5)));
  deep.style.setProperty("--na", (1 - h).toFixed(3));
  deep.style.setProperty("--nb", h.toFixed(3));
  // De sterren schuiven een klein beetje mee met de scroll (diepte), binnen hun eigen marge.
  const span = pr.height + wr.height;
  deepStars.style.transform = `translate3d(0,${(-clamp((vh - pr.top) / span) * 90).toFixed(1)}px,0)`;
  const phone = isPhone();
  const vf = vidFrame.getBoundingClientRect();
  const bx = vf.left + vf.width / 2, by = clamp(vf.top + vf.height / 2, -vh * 0.2, vh * 1.2);
  deep.style.setProperty("--vx", bx.toFixed(0) + "px");
  deep.style.setProperty("--vy", by.toFixed(0) + "px");
  // De ring: eerst rond het beeld van het probleem, bij de video rond de video, iets breder dan de video zelf.
  const pv = $(".pain-vis").getBoundingClientRect();
  const ax = phone ? vw / 2 : pv.left + pv.width / 2, ay = vh * 0.52;
  const ox = lerp(ax, bx, hIn), oy = lerp(ay, by, hIn);
  const sc = lerp(phone ? 0.55 : 1, (vf.width * (phone ? 1.5 : 1.32)) / 1120, hIn);
  deepOrbits.style.transform = `translate3d(${ox.toFixed(1)}px,${oy.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
}

// De uitnodiging komt één keer op, in hetzelfde ritme als de oorspronkelijke afsluiting.
const oc = $("#oc");
if (reduce) oc.style.setProperty("--t", 1);
else {
  const invite = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    invite.disconnect();
    oc.style.setProperty("--t", 1);
    $(".oc-in").animate([
      { opacity: 0, transform: "translateY(24px)" },
      { opacity: 1, transform: "none" }
    ], { duration: 800, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" });
  }, { threshold: 0.18 });
  invite.observe(oc);
}

function relayout() { H.layoutKey = ""; }
new ResizeObserver(relayout).observe(heroEl);
new MutationObserver(relayout).observe(root,{attributes:true,attributeFilter:["lang"]});
relayout();
let rt = 0;
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(relayout, 120); });

let last = performance.now();
let T = reduce ? 14 : 3;
function frame(now) {
  const dt = Math.min(0.06, Math.max(0.001, (now - last) / 1000));
  last = now;
  if (!reduce) T += dt;
  bar.classList.toggle("is-glass", scrollY > 24);
  heroFrame(T, dt);
  zichtFrame(T);
  painFrame();
  deepFrame();
  vidReveal();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
root.classList.add("is-ready");

})();
