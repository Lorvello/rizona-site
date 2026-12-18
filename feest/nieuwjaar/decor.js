/* Rizona Studio · vuurwerk boven de horizon */
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const unit = n => Math.max(0, Math.min(1, n));
  const ease = n => {
    n = unit(n);
    return n * n * (3 - 2 * n);
  };

  // Dezelfde salvo's kunnen ook op één rustig moment worden getoond.
  function randomSource(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  // Een lichtpunt, een gloeiende kool en een veel grotere diffuse gloed.
  // Eén keer tekenen, zodat afzonderlijke sintels geen eigen filters nodig hebben.
  function lamp(stops) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 96;
    const c = tile.getContext('2d');
    const ink = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [at, color] of stops) ink.addColorStop(at, color);
    c.fillStyle = ink;
    c.fillRect(0, 0, 96, 96);
    return tile;
  }

  // Een bol van snel brandende sterren, met een kleinere tweede lading erin.
  // De kijkrichting is de z-as. Z beïnvloedt perspectief, scherpte en licht.
  function charge(seed, large, willow) {
    const random = randomSource(seed);
    const stars = [];
    function shell(n, radius, delay) {
      const turn = random() * tau;
      for (let i=0; i<n; i++) {
        const a = i * 2.39996323 + turn + .17 * (random() - .5);
        const z = (i + random()) * 2 / n - 1;
        const speed = (.71 + random() * .39) * radius;
        const span = speed * Math.sqrt(1 - z*z);
        const hot = random();
        const life = (.62 + .90 * random()) * (willow ? 1.61 : 1.26) * (.55 + .45 * radius);
        const flecks = [];
        for (let t=.04; t<life; t+=(.023 + random()*.047) * (1 + t)) {
          flecks.push({
            t, distance: 1 - Math.exp(-2.2 * t),
            dx: (random() - .5) * .064, dy: (random() - .5) * .065,
            size: .4 + random() * 1.1, life: (.51 + 1.09 * random()) * (willow ? 1.14 : .94)
          });
        }
        stars.push({
          x: Math.cos(a) * span, y: Math.sin(a) * span, z: z * speed,
          phase: random() * tau, sway: .019 + .05 * random(),
          delay: delay + .075 * random(), life, flecks,
          power: (.32 + .68 * hot) * (.84 + .16*z),
          scale: (.63 + hot * .56) * (1 + .21*z), pale: random() < (willow ? .20 : .49)
        });
      }
    }
    shell(large ? 124 : 68, 1, 0);
    shell(large ? 45 : 23, willow ? .43 : .56, .075);
    return stars;
  }

  window.HorizonDecor.nieuwjaar = ({kind,hero,orb,bar,mark,layer,signal,control,setAction}) => {
    if (kind !== 'nieuwjaar' || signal.aborted) return;
    const jewel = document.createElement('span');
    jewel.className = 'ny-jewel';
    jewel.setAttribute('aria-hidden','true');
    mark.append(jewel);
    signal.addEventListener('abort', () => jewel.remove(), {once:true});

    const sky = document.createElement('canvas');
    const ctx = sky.getContext('2d');
    if (!ctx) return;
    sky.className = 'ny-sky';
    layer.append(sky);
    const fire = lamp([[0,'#fffff6'],[.11,'#fffae4'],[.22,'#ffdb85e3'],[.38,'#ffa33c70'],[.62,'#ff851c24'],[1,'#ff730000']]);
    const pearl = lamp([[0,'#fff'],[.12,'#fffdf4'],[.23,'#fff9c9de'],[.4,'#ffe7aa5d'],[1,'#ffb96600']]);
    const coal = lamp([[0,'#fff1c8'],[.21,'#ffd265fa'],[.45,'#ffa9379d'],[1,'#ff681000']]);
    const mist = lamp([[0,'#ffbe61'],[.26,'#ff923f86'],[.58,'#fc72162c'],[1,'#e5733400']]);

    function shine(image,x,y,r,alpha,ry=r) {
      if (alpha < .012) return;
      ctx.globalAlpha = Math.min(1,alpha);
      ctx.drawImage(image,x-r,y-ry,r*2,ry*2);
    }

    const smoke = new Image();

    const recipes = [
      charge(723,true,true), charge(160,true,false), charge(534,false,false), charge(99,false,true)
    ];
    const random = randomSource(8237);
    const exhaust = Array.from({length:139}, (_,i) => ({
      u:(i+random())/139, dx:random()-.5, dy:random()-.5, size:random(), age:.29+.88*random()
    }));

    // L en R liggen aan weerszijden van Flux, l en r zijn de verre boeketten.
    // Tussen twee groepen blijven de sintels even alleen in de lucht.
    const cues = [
      [.63,'L',0], [1.01,'R',1], [1.23,'l',2], [2.77,'r',3],
      [4.67,'R',0], [5.66,'L',1], [6.8,'l',3],
      [9.24,'L',0], [10.48,'r',2], [11.11,'R',0],
      [13.09,'l',2], [13.61,'L',1], [14.77,'R',1]
    ];
    const duration = 17.48;
    const still = 1.63;
    const title = hero.querySelector('.hero-title');
    const acts = hero.querySelector('.hero-acts');
    const earth = hero.querySelector('#hero-earth');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let sites, width, height, left, top, phone, offset;
    let paused = false, inView = false, elapsed = motion.matches ? still : 1.02, frame, last;

    function measure() {
      if (signal.aborted) return;
      const w = hero.clientWidth;
      if (!w) return;
      const d = orb.offsetWidth;
      const cx = orb.offsetLeft + d/2;
      phone = w <= 760;
      // Zelfde anker als placeEarth in Horizon, plus de kromming opzij.
      const apex = orb.offsetTop + d*(phone ? .95 : .905);
      const sun = cx - w*(phone ? .10 : .14);
      const base = x => apex + (x-sun)**2 / Math.max(1100,w*(phone ? 2.6 : 1.55)) * .34;
      const actBox = acts.getBoundingClientRect();
      const cut = actBox.bottom - hero.getBoundingClientRect().top;
      top = phone ? Math.round(cut) : bar.offsetHeight;
      left = phone ? 0 : Math.floor(.28*w);
      width = w-left;
      height = Math.ceil(base(w) - top + 32);
      if (height <= 0) return;
      const ratio = Math.min(2, Math.max(1.25,devicePixelRatio || 1), 3840/width);
      Object.assign(sky.style, {left:left+'px', top:top+'px', width:width+'px', height:height+'px'});
      sky.width = Math.round(width*ratio);
      sky.height = Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,-left*ratio,-top*ratio);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      function site(x,y,r,launch,climb,light) {
        return {x:x*w,y,r,from:launch*w,ground:base(launch*w),climb,light};
      }
      const room = apex - top;
      if (phone) {
        const radius = Math.min(.202*w, .367*room, 110);
        sites = {
          L: site(.218,top+room*.421,radius*.96,.366,1.08,1),
          l: site(.444,top+room*.213,radius*.48,.346,.98,.69),
          R: site(.874,top+room*.263,Math.min(.122*w,radius*.76),.908,.99,.9),
          r: site(.671,top+room*.235,radius*.51,.811,.94,.71)
        };
      } else {
        const label = title.getBoundingClientRect();
        const headroom = title.offsetTop - top;
        // Licht gaat achter de titel schuil, ook als een vonk laat uitdooft.
        sky.style.setProperty('--ny-edge', Math.ceil(label.right-left)+'px');
        sky.style.setProperty('--ny-ceiling', Math.round(headroom)+'px');
        const ceiling = Math.min(room*.337, Math.max(room*.254, headroom*.58));
        const radius = Math.min(.098*w,ceiling,204);
        const span = Math.min(.091*w,room*.34,194);
        const launch = Math.max(.54,(label.right+23)/w);
        sites = {
          L: site(.552,top+Math.min(room*.313,ceiling*1.05),radius,launch,1.37,1),
          l: site(.418,top+Math.min(headroom*.54,ceiling*.83),Math.min(radius*.60,headroom*.45),.577,1.39,.81),
          R: site(.883,top+room*.409,span,.841,1.23,.99),
          r: site(.787,top+room*.256,span*.54,.875,1.31,.74)
        };
      }
      draw(motion.matches ? still : elapsed);
    }

    function ascend(p,age) {
      const t = 1 + age/p.climb;
      const scale = Math.min(1.15,.52+p.r/220);
      const bend = (p.x < p.from ? 1 : -1) * p.r*(phone ? .07 : .12);
      const x = u => p.from + (p.x - p.from)*u + bend*4*u*(1-u) + 1.15*Math.sin(u*11)*Math.sin(u*Math.PI);
      const y = u => p.ground - (p.ground - p.y)*u*(1.39-.39*u);
      const u = Math.min(1,t);
      const lift = ease(t*8) * p.light;
      const head = lift*(1-ease(age/.16));
      shine(mist,p.from,p.ground,44*scale,lift*(1-ease(t*2.7))*.37,7*scale);
      for (const f of exhaust) {
        const a = (t-f.u)*p.climb;
        if (a<0 || a>f.age) continue;
        const alpha = lift*(1-a/f.age)**1.58;
        shine(f.size > .8 ? fire : coal,x(f.u)+f.dx*(1+32*a)*scale,
          y(f.u)+(f.dy*19+18*a)*a,scale*(.86+f.size*2.37),alpha);
      }
      if (!head) return;
      for (let i=0;i<11 && u>i*.014;i++) {
        const m = u-i*.014;
        ctx.beginPath();
        ctx.moveTo(x(m),y(m));
        const n = Math.max(0,m-.015);
        ctx.lineTo(x(n),y(n));
        ctx.lineWidth = scale*(1.29-.07*i);
        ctx.strokeStyle = '#ffe6ad';
        ctx.globalAlpha = head*(1-i/11)**1.6;
        ctx.stroke();
      }
      shine(mist,x(u),y(u),18*scale,head*.68);
      shine(fire,x(u),y(u),6.2*scale,head,9*scale);
    }

    function burst(p,age,stars,turn) {
      const r = p.r;
      const size = Math.min(1.32,.42+r/204);
      const cx = p.x + age*r*.029;
      const cy = p.y - r * .096 * (1 - Math.exp(-1.85 * age));
      // Korte, plaatselijke gloed. De kern dooft al tijdens het openvouwen.
      const light = p.light * ease(age/.17);
      const glow = light*(1-ease((age-.12)/1.66));
      const core = light*(1-ease((age-.085)/.53));
      if (smoke.naturalWidth && age<2.8) {
        const haze = light * (1-ease((age-.37)/2.43));
        ctx.save();
        ctx.translate(cx+r*.055*age, cy-r*.042*age);
        ctx.rotate(turn);
        shine(smoke,0,0,r*(.34+1.04*(1-Math.exp(-1.72*age))),haze*.26);
        ctx.restore();
      }
      shine(mist,cx,cy,r*(.49+.62*ease(age/.73)),glow*.27);
      shine(mist,cx,cy,r*.26,core*.53);
      shine(fire,cx,cy,10*size,core);
      const sn = Math.sin(turn), cs = Math.cos(turn);
      for (const s of stars) {
        const t = age - s.delay;
        if (t <= 0 || t > s.life+1.83) continue;
        const vx = s.x*cs - s.y*sn, vy = s.x*sn + s.y*cs;
        const power = s.power * light;
        const width = size * s.scale;
        const head = power * ease(t/.216) * (1-ease((t-s.life*.56)/(s.life*.44)));
        if (head>.01) {
          // Luchtweerstand remt de radiale beweging. Een zijwind en de
          // zwaartekracht trekken de buitenste banen geleidelijk omlaag.
          const step = Math.min(.097,.05+t*.094);
          let x,y;
          ctx.strokeStyle = s.pale ? '#ffe7ae' : '#ffae4f';
          ctx.beginPath();
          for (let i=0;i<=6;i++) {
            const u = Math.max(0,t-i*step);
            const d = 1-Math.exp(-2.2*u);
            const k = r*d/(1-s.z*d*.18);
            const drift = s.sway * Math.sin(s.phase+u*3.35);
            x = cx + k*(vx + vy*drift) - i*step*r*.029;
            y = cy + k*(vy - vx*drift) + r*.186*u*u;
            if (i===0) {
              shine(s.pale ? pearl : fire,x,y,3.98*width,head);
              shine(mist,x,y,9.85*width,head*.24);
              ctx.moveTo(x,y);
            } else ctx.lineTo(x,y);
            if (i===2 || i===6 || !u) {
              ctx.lineWidth = (i<=2 ? 1.04 : .82)*width;
              ctx.globalAlpha = head * (i<=2 ? .93 : .43);
              ctx.stroke();
              if (!u) break;
              ctx.beginPath();
              ctx.moveTo(x,y);
            }
          }
        }
        // Na het loslaten koelt ieder korreltje afzonderlijk af.
        for (const f of s.flecks) {
          const a = t-f.t;
          if (a<0) break;
          if (a>f.life) continue;
          const heat = 1-a/f.life;
          const alpha = 1.26*power*heat*ease(f.t*5)*(.63+.37*Math.cos(s.phase+f.t*66+a*6));
          if (alpha<.078) continue;
          const d = f.distance + (1-f.distance)*.23*(1-Math.exp(-a*7));
          const k = r*d/(1-s.z*d*.18);
          const drift = s.sway * Math.sin(s.phase+f.t*3.35);
          const x = cx + k*(vx+vy*drift+f.dx*(.15+a));
          const y = cy + k*(vy-vx*drift+f.dy*(.15+a)) + r*(.186*f.t*f.t+.25*f.t*a+.097*a*a);
          const radius = width*f.size*(1.42+.87*heat);
          shine(f.size>1.3 && heat>.48 ? pearl : coal,x,y,radius,alpha);
        }
      }
    }

    function draw(time) {
      if (!sites) return;
      ctx.clearRect(left,top,width+1,height+1);
      for (const [at,key,index] of cues) {
        const p = sites[key];
        const age = ((time-at+p.climb+duration)%duration) - p.climb;
        if (age>0 && age<4.2) burst(p,age,recipes[index],at*3.1);
        if (age<1.17) ascend(p,age);
      }
    }

    function running() {
      return inView && !document.hidden && !paused && !motion.matches && !signal.aborted;
    }
    function tick(now) {
      if (!running()) return;
      if (last && now-last < 15) {
        frame = requestAnimationFrame(tick);
        return;
      }
      // Volg bij scrollen dezelfde parallax als de aarde. Horizon is de
      // enige bron voor deze verplaatsing, ook als de muis meebeweegt.
      const y = earth.style.getPropertyValue('--earth-y');
      if (offset !== y) {
        sky.style.transform = y ? 'translateY('+y+')' : '';
        offset = y;
      }
      if (last) elapsed = (elapsed + Math.min(.09,(now-last)/1000)) % duration;
      last = now;
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (running()) frame = requestAnimationFrame(tick);
    }
    control.addEventListener('click', () => {
      paused = !paused;
      setAction(paused ? 'resume' : 'pause');
      sync();
    },{signal});
    motion.addEventListener('change', () => {
      if (motion.matches) {
        elapsed = still;
        offset = null;
        sky.style.transform = '';
      }
      draw(elapsed);
      sync();
    },{signal});
    document.addEventListener('visibilitychange',sync,{signal});
    const resize = new ResizeObserver(measure);
    for (const node of [hero,orb,bar,title,acts,hero.querySelector('.hero-inner')]) resize.observe(node);
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    visibility.observe(sky);

    signal.addEventListener('abort', () => {
      sync();
      resize.disconnect();
      visibility.disconnect();
      sky.remove();
    },{once:true});
    setAction('pause');
    smoke.addEventListener('load', () => draw(elapsed), {signal, once:true});
    smoke.src = './feest/nieuwjaar/rook.webp';
    measure();
  };
})();
