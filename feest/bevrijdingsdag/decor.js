/* Vijf mei. Een orthografische vlucht boven de bestaande Horizon.
   De atlas bevat een volledige vleugelslag, inclusief het vouwen van de pols. */
(() => {
  'use strict';
  window.HorizonDecor.bevrijdingsdag = ({kind,hero,orb,bar,mark,layer,signal,control,setAction}) => {
    if (signal.aborted || kind !== 'bevrijdingsdag') return;
    const pin = document.createElement('span');
    pin.className = 'bev-speld';
    pin.setAttribute('aria-hidden','true');
    mark.append(pin);
    signal.addEventListener('abort', () => pin.remove(), {once:true});

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'bev-vlucht';
    layer.append(canvas);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const actions = hero.querySelector('.hero-acts');
    const greeting = hero.querySelector('.feest-groet');
    const feathers = [-29,32].map(deg => {
      const feather = document.createElement('span');
      feather.className = 'bev-veer';
      feather.style.setProperty('--hoek',deg+'deg');
      layer.append(feather);
      return feather;
    });
    function place(feather, x, y, width) {
      Object.assign(feather.style,{left:x+'px', top:y+'px', width:width+'px'});
    }
    const tau = 2 * Math.PI;
    const path = './feest/bevrijdingsdag/';
    let size, cx, cy, span, startX, startY, tilt, mobile, top, left, w, h;
    let inView = false, paused = false, frame, last = 0, time = 0;
    let still, flight, loading = false;
    const read = async name => {
      const image = new Image();
      image.src = path + name + '.webp';
      await image.decode();
      return image;
    };

    // Het lint eindigt iets achter de staart. Op smalle schermen stijgt de
    // vogel vanuit de ruimte tussen de tweede actie en de bovenste omloop.
    function measure() {
      const width = hero.clientWidth;
      const barH = bar.offsetHeight;
      const orbX = orb.offsetLeft + orb.offsetWidth / 2;
      const orbY = orb.offsetTop + orb.offsetHeight / 2;
      mobile = width <= 760;
      if (mobile) {
        const floor = actions.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
        size = Math.min(196, width * .432);
        cx = Math.min(width - size * .51, orbX + size * .39);
        cy = Math.max(orbY - orb.offsetWidth * .66, floor + .134 * size);
        if (width > 420) cy = Math.max(cy, floor + .457 * size);
        span = Math.min(width * .697, 475);
        tilt = -.189;
        startX = cx - size * .149 - span;
        startY = cy + .077 * size + span * .189;
        place(feathers[0], width * .17, orbY + size * .123, size * .16);
        place(feathers[1], width * .36, orbY + size * .29, size * .095);
      } else {
        const sky = orbY - barH;
        size = Math.min(width * .226, sky * 1.04, 425);
        cx = Math.min(width - .535 * size, orbX + .741 * size);
        cy = barH + sky * .556;
        span = Math.min(width * .576, sky * 3.04, 1110);
        startY = barH + sky * .39;
        startX = cx - .17 * size - span;
        tilt = (cy + .066 * size - startY) / span;
        place(feathers[0], startX * .63, barH + sky*.274, size*.134);
        place(feathers[1], cx + size*.044, orbY + size*.155, size*.109);
      }
      // Beperk het tekenvlak tot de vlucht boven de aarde.
      top = Math.floor(Math.min(cy - size * .58, startY - span * (.18 - Math.min(tilt,0))));
      left = Math.max(0, Math.floor(startX - 12));
      w = Math.ceil(Math.min(width, cx + size * .58) - left);
      h = Math.ceil(Math.max(cy + size * .56, startY + span * (.18 + Math.max(tilt,0))) - top);
      const ratio = Math.min(2, devicePixelRatio || 1, 2680 / w);
      Object.assign(canvas.style,{left:left+'px', top:top+'px',width:w+'px',height:h+'px'});
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio,0,0,ratio,-left * ratio,-top * ratio);
      draw();
    }

    function sprite(image, cols, rows, i, width, height) {
      const sw = image.naturalWidth / cols;
      const sh = image.naturalHeight / rows;
      ctx.drawImage(image,(i % cols) * sw,Math.floor(i / cols) * sh,sw,sh,
        -width / 2,-height / 2,width,height);
    }

    // Zonlicht langs de zoom, het sterkst aan de uiteinden.
    const dust = Array.from({length:96}, (_,i) => [
      ((i * 13.371) % 17) / 17, Math.sin(i*3.71) * Math.cos(i*4.29), (i*3.073) % 1
    ]);
    function glints(t) {
      ctx.save();
      const scale = Math.min(1.3,span / 710);
      for (let i=0; i<dust.length; i++) {
        const [u,v,p] = dust[i];
        const f = u + .012 * Math.sin(t * .81 + i);
        const x = (f - .5) * span;
        const y = span * (-.037 * Math.cos(9.50 * f - 1.10) - .014*f + .099 * v +
                            .009 * Math.cos(t * .93 + i));
        const r = (.43 + p * 1.23) * Math.max(.58,scale);
        ctx.globalAlpha = (.51 + .4 * Math.sin(2*t + i)) * (.5 + .5*Math.abs(2*f-1));
        ctx.fillStyle = i % 4 ? '#ffcc84' : '#fff8d8';
        ctx.beginPath();
        ctx.arc(x,y,r,0,tau);
        ctx.fill();
        if (i % 7 === 0) {
          ctx.globalAlpha *= .17;
          ctx.beginPath();
          ctx.arc(x,y,r * 2.7,0,tau);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function draw() {
      if (!still || !w) return;
      const animate = flight && !motion.matches;
      const [dove,silk] = animate ? flight : still;
      const t = animate ? time : 0;
      // De borst komt net na de neerwaartse slag omhoog. De stof volgt.
      const beat = tau * t / 1.62 + .16 * Math.sin(1.34*t);
      const sway = Math.sin(t * .79);
      const lift = .031 * Math.sin(1.28*t) + .014 * Math.sin(beat - .78);
      const dx = size * .044 * sway;
      const dy = size * lift;
      ctx.clearRect(left,top,w,h);
      ctx.save();
      ctx.translate(startX + span/2 + dx*.78, startY + span*Math.sin(tilt)/2 + dy*.48);
      ctx.rotate(tilt + .009*Math.sin(t*1.28-.4));
      glints(t);
      const silkHeight = span * (mobile ? .304 : .23214);
      if (animate) sprite(silk,4,7,Math.floor(t*28/2.87)%28,span,silkHeight);
      else sprite(silk,1,1,0,span,silkHeight);
      ctx.restore();
      ctx.save();
      ctx.translate(cx + dx,cy + dy);
      ctx.rotate(.029 * Math.sin(.99*t) + .014 * Math.sin(beat));
      if (animate) sprite(dove,7,4,Math.round(beat*28/tau)%28,size,size);
      else sprite(dove,1,1,0,size,size);
      ctx.restore();
    }

    const running = () => inView && !document.hidden && !paused && !motion.matches && !signal.aborted;
    function tick(now) {
      if (!running()) return;
      if (!last || now - last >= 1000/30 - 1) {
        if (last) time += Math.min(.09, (now - last) * .001);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (signal.aborted || !still) return;
      layer.classList.toggle('bev-beweegt',!!flight && running());
      draw();
      if (!running()) return;
      if (flight) frame = requestAnimationFrame(tick);
      else if (!loading) {
        loading = true;
        Promise.all([read('vlucht'),read('golven')]).then(images => {
          if (signal.aborted) return;
          flight = images;
          setAction('pause');
          sync();
        }).catch(() => { /* De stilstaande versie blijft zichtbaar. */ });
      }
    }
    control.addEventListener('click', () => {
      paused = !paused;
      setAction(paused ? 'resume' : 'pause');
      sync();
    },{signal});
    const visible = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    visible.observe(canvas);
    const resize = new ResizeObserver(measure);
    for (const element of [hero,orb,greeting,actions,bar]) resize.observe(element);
    document.addEventListener('visibilitychange',sync,{signal});
    motion.addEventListener('change',sync,{signal});
    signal.addEventListener('abort',() => {
      cancelAnimationFrame(frame);
      visible.disconnect();
      resize.disconnect();
      canvas.remove();
      for (const feather of feathers) feather.remove();
      layer.classList.remove('bev-beweegt');
    },{once:true});
    measure();
    Promise.all([read('duif'),read('zijde')]).then(images => {
      if (signal.aborted) return;
      still = images;
      sync();
    }).catch(() => canvas.remove());
  };
})();
