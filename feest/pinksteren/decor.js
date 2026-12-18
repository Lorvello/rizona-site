/* Horizon · Pinksteren. Alle bloem- en bladstanden zijn in 3D voorgerenderd. */
(() => {
  'use strict';
  const base = document.currentScript.src;
  const tau = 2 * Math.PI;
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => x * x * (3 - 2 * x);
  const local = file => new URL(file + '.webp', base).href;

  function add(parent, cls, tag = 'span') {
    const node = document.createElement(tag);
    node.className = 'hp-' + cls;
    node.setAttribute('aria-hidden', 'true');
    parent.append(node);
    return node;
  }

  // Eén klein tekenvlak per losse bloem of los blad. Een stilstaand hoofd
  // hoeft niet opnieuw getekend te worden wanneer de tak in de wind beweegt.
  function sprite(parent, cls, size, columns) {
    const canvas = add(parent, cls, 'canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    let frame = -1;
    return {
      canvas,
      paint(sheet, index) {
        if (index === frame || !ctx) return;
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(sheet, (index % columns) * size, Math.floor(index / columns) * size,
          size, size, 0, 0, size, size);
        frame = index;
      }
    };
  }

  window.HorizonDecor.pinksteren = ({kind, hero, orb, bar, mark, layer,signal,control,setAction}) => {
    if (signal.aborted || kind !== 'pinksteren') return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const garden = add(layer, 'garden', 'div');
    const pin = add(mark, 'pin');
    const crown = add(garden, 'crown');
    const bough = add(garden, 'bough');
    const greeting = hero.querySelector('.feest-groet');
    const foot = hero.querySelector('.hero-foot');

    // Ankerpunten in de twee camerabeelden, ter hoogte van de kelk.
    function flower(parent, x, y, radius, turn, delay) {
      const w = parent === crown ? 450 : 480;
      const h = parent === crown ? 180 : 480;
      const head = add(parent, 'head');
      head.style.cssText = 'left:' + 100*x/w + '%;top:' + 100*y/h + '%;width:' + 224*radius/w + '%';
      return {head, turn, delay, ...sprite(head, 'flower', 212, 6)};
    }
    const flowers = [
      flower(bough, 194, 111, 69, 0, .05),
      flower(crown, 174, 81, 57, -43, .48),
      flower(bough, 193, 317, 54, -74, 1.12)
    ];
    // Spiegelpunten van de grote dauwdruppels, meegebogen met het blad.
    [[347.5,129.8], [241.9,231.3], [438.4,309.8], [343.7,308.7], [284.9,389.7]].forEach(([x,y], i) => {
      const drop = add(bough, 'dew');
      drop.style.left = x / 4.8 + '%';
      drop.style.top = y / 4.8 + '%';
      drop.style.animationDelay = (-i*3.13) + 's';
    });
    // De wind voert de bovenste blaadjes langs de tekst naar rechts.
    // Bij Nova krullen enkele ervan weer terug boven de horizon.
    const petals = [
      [0, .09, 10.1, 34], [0, .39, 12.2, 20], [0, .68, 11.6, 42],
      [1, .12, 9.7, 27], [1, .55, 11.5, 38], [1, .8, 8.5, 18],
      [2, .16, 11.1, 23], [2, .67, 13.7, 35]
    ].map(([route, offset, seconds, width]) => ({
      route, offset, seconds, width, ...sprite(garden, 'petal', 86, 8)
    }));
    const pollen = Array.from({length: 26}, (_, i) => {
      const dot = add(garden, 'pollen', 'i');
      const r = i%7 ? 1 + .6*(i%4) : 3.5;
      dot.style.width = r + 'px';
      return dot;
    });

    let W, H, phone, d, cy, barH, gap, size, start, below;
    let visible = false, paused = false, ready = false, failed = false, fetching = false;
    let request = 0, previous = 0, elapsed = 0;
    const opening = new Image(), spinning = new Image();

    function measure() {
      W = hero.clientWidth;
      H = hero.clientHeight;
      phone = W <= 760;
      barH = bar.offsetHeight;
      d = orb.offsetWidth;
      cy = orb.offsetTop + d / 2;
      gap = Math.min(greeting.offsetTop - barH, H * .27);
      below = foot.offsetTop + foot.offsetHeight;
      const room = cy - below;
      size = phone ? Math.min(1.05, W / 485) : Math.min(1.22, W / 1350);
      start = phone ? Math.min(W * .365, 203) : Math.min(W * .318, Math.max(0, gap - 18) * 2.48, 600);
      crown.style.width = start + 'px';
      // Op mobiel komt de grote tak van links, tot net onder de laatste knop.
      bough.style.width = phone ? Math.min(W * .635, 372, Math.max(0, room * 2)) + 'px' : '';
      bough.style.top = (cy + (phone ? 6 : 0)) + 'px';
      petals.forEach(p => { p.canvas.style.width = p.width * size + 'px'; });
      draw(elapsed);
    }

    function path(route, u, i) {
      const wave = Math.sin(tau * (u * 1.48 + i * .17));
      const flutter = Math.sin(tau * (u * 2.13 + i * .39));
      if (phone) {
        if (route === 2) return [
          W * (.91 - u * .083 + .056 * wave),
          cy + d * (-.55 + .91 * u + .07 * flutter)
        ];
        const height = route ? cy + .25*d : Math.max(cy - .49*d, below + .102*d + 19*size);
        return [
          W * (.39 + .55 * u + .046 * wave),
          height + d * (.28 * u + .084 * flutter)
        ];
      }
      if (route === 0) return [
        start * .59 + (W * .692 - start * .59) * u + wave * W * .031,
        barH + gap * (.31 + .57 * u + .157 * flutter)
      ];
      if (route === 1) return [
        W * (.85 - .32 * u + .036 * wave),
        cy + H * (.035 + .38 * u + .049 * flutter)
      ];
      return [
        W * (.94 - .36 * u + .034 * wave),
        barH + (cy - barH) * (.033 + .655 * u + .083 * flutter)
      ];
    }

    function draw(time) {
      if (!W || signal.aborted) return;
      const still = motion.matches || failed;
      const t = still ? 4 : time;
      const breeze = Math.sin(.89*t) + .42*Math.sin(1.56*t + .3);
      bough.style.transform = (phone ? 'scaleX(-1) ' : '') + 'translateY(-50%) rotate(' + (still ? 0 : .97*breeze) + 'deg)';
      crown.style.transform = (phone ? 'scaleX(-1) ' : '') +
        'rotate(' + (still ? 0 : 1.04*Math.sin(.84*t - .8)) + 'deg)';

      for (const f of flowers) {
        const wind = still ? 0 : 2.7 * Math.sin(t * 1.24 - f.delay);
        f.head.style.transform = 'translate(-50%, -50%) rotate(' + (f.turn + wind) + 'deg)';
        if (!ready || still) continue;
        const age = Math.max(0, t - f.delay);
        const first = smooth(clamp(age / 1.94));
        // Na de eerste bloei vouwt af en toe één bloem enkele blaadjes iets terug.
        const wave = (age + 4.7 * f.delay) % 23;
        const cup = wave > 15 && wave < 19 ? Math.sin(Math.PI * (wave - 15) / 4) ** 2 : 0;
        f.paint(opening, Math.round(2 + 21 * first - 6 * cup));
      }
      if (!ready || still) return;
      petals.forEach((p, i) => {
        if (phone && (i === 1 || i === 4 || i === 6)) return;
        const u = (p.offset + t / p.seconds) % 1;
        const [x,y] = path(p.route, u, i);
        const drift = tau * (1.67*u + i * .39);
        const spin = 2.07 * u + .12 * Math.sin(drift) + .27*i;
        p.paint(spinning, Math.floor((spin + 1) * 32) % 32);
        p.canvas.style.opacity = smooth(clamp(Math.min(u, 1-u) * 6)) * (i%3 === 1 ? .74 : .96);
        p.canvas.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) rotate(' +
          (drift * .65 + Math.sin(drift) * .68) + 'rad)';
      });
    }

    // Losse lichtpuntjes bij het stuifmeel. Alleen bij formaatwijzigingen plaatsen.
    function resize() {
      measure();
      pollen.forEach((dot, i) => {
        const [x, y] = path(i%3, (i*.618 + .15) % 1, i);
        dot.style.left = (x + Math.sin(i*3.48) * 32*size) + 'px';
        const top = y + Math.cos(i*8.15) * 38*size;
        dot.style.top = (phone ? Math.max(below + 23, top) : top) + 'px';
        dot.style.animationDelay = (-i*1.03) + 's';
      });
    }

    function tick(now) {
      if (previous && now - previous < 1000/40) {
        request = requestAnimationFrame(tick);
        return;
      }
      if (previous) elapsed += Math.min(.09, (now - previous) / 1000);
      previous = now;
      draw(elapsed);
      request = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(request);
      previous = 0;
      if (signal.aborted) return;
      const run = visible && !document.hidden && !motion.matches && !paused && !failed;
      garden.classList.toggle('hp-rest', !run);
      garden.classList.toggle('hp-loaded', ready && !motion.matches);
      setAction(ready && !motion.matches ? (paused ? 'resume' : 'pause') : '');
      if (run && !fetching) {
        fetching = true;
        opening.src = local('bloei');
        spinning.src = local('lucht');
        Promise.all([opening.decode(), spinning.decode()]).then(() => {
          ready = true;
          sync();
        }).catch(() => {
          failed = true;
          sync();
        });
      }
      draw(elapsed);
      if (run && ready) request = requestAnimationFrame(tick);
    }

    control.addEventListener('click', () => {
      paused = !paused;
      sync();
    }, {signal});
    const layout = new ResizeObserver(resize);
    [hero, orb, bar, foot, greeting, hero.querySelector('.hero-inner')].forEach(node => layout.observe(node));
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    view.observe(hero);
    document.addEventListener('visibilitychange', sync, {signal});
    motion.addEventListener('change', sync, {signal});
    signal.addEventListener('abort', () => {
      cancelAnimationFrame(request);
      layout.disconnect();
      view.disconnect();
      pin.remove();
      garden.remove();
    }, {once:true});
    resize();
    sync();
  };
})();
