/* Horizon · winter. All decorations are local and optional. */
(() => {
  const svg = (name, viewBox, content) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg","svg");
    node.setAttribute("class","hw-svg " + name);
    node.setAttribute("viewBox",viewBox);
    node.setAttribute("aria-hidden","true");
    node.setAttribute("focusable","false");
    node.innerHTML = content;
    return node;
  };
  // Twee ragfijne koperdraden met warmwitte lampjes. Het licht zit op de
  // draad, de dennetakken liggen ervoor. Alleen opnieuw bouwen bij een resize.
  function lights(width) {
    const phone = width <= 760;
    const runs = Math.max(2, Math.round(width / (phone ? 246 : 480)));
    const step = width / runs;
    const sag = Math.min(phone ? 10 : 30, step * .068);
    const count = phone ? 7 : 13;
    let art = '';
    for (let i = 0; i < runs; i++) {
      const start = step * i;
      art += `<path d="M${start} -4 q${step/2} ${sag*2} ${step} 0" stroke="#f8c083" stroke-opacity=".55" stroke-width=".76"/>
        <path d="M${start} -4 q${step*.53} ${sag*1.72} ${step} 0" stroke="#c27f4a" stroke-opacity=".44" stroke-width=".61"/>`;
      for (let j = 0; j < count; j++) {
        const f = (j + .5) / count;
        const x = step * (i + f), y = sag * 4 * f * (1-f) - 4;
        const star = j === (count - 1) / 2;
        const length = star ? 10 : 2 + (3*j + i) % 6;
        const color = ['#ffc073','#ffe9b6','#ffab58','#ffe1aa'][(j+i)%4];
        art += `<g transform="translate(${x} ${y}) scale(${phone ? .61 : 1})" color="${color}">
          <path d="M0 0v${length}" stroke="#c69554" stroke-width=".9"/>
          <g transform="translate(0 ${length+3})">
            <g class="hw-lamp" style="animation-delay:-${(j*1.35+i*.7)%5}s">
              <circle r="${star ? 31 : 21}" fill="url(#hw-glow)"/>
              ${star ? '<path d="M0 -5Q1 3 7 4Q1 5 0 15Q-1 5 -7 4Q-1 3 0 -5" fill="#ffdfa1"/><circle cy="4" r="2" fill="#fffdf3"/>'
                   : '<rect x="-1.7" y="-4" width="3.4" height="3" rx=".7" fill="#9c6834"/><ellipse cy="1" rx="2.25" ry="3.6" fill="currentColor"/><ellipse cy=".7" rx="1.25" ry="2.2" fill="#fffade"/>'}
            </g>
          </g></g>`;
      }
    }
    const glow = '<defs><radialGradient id="hw-glow"><stop stop-color="#ffcf77" stop-opacity=".85"/><stop offset=".24" stop-color="#ffb056" stop-opacity=".29"/><stop offset="1" stop-color="#ff9636" stop-opacity="0"/></radialGradient></defs>';
    return svg('hw-string', '0 0 ' + width + ' 64', glow + art);
  }

  // De originele 3D-modellen zijn vooraf gerenderd. Per rendier één cyclus
  // van 24 beelden, de kerstman zwaait heen en terug door 9 standen.
  function flight({hero, bar, orb, field, signal}) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.className = 'hw-flight';
    field.append(canvas);
    const greeting = hero.querySelector('.feest-groet');
    const sleigh = new Image(), deer = new Image();
    const tau = 2 * Math.PI;
    let width, phone, middle, size, duration;
    let loaded = false, inView = false, paused = false;
    let last = 0, elapsed = 0, frame, timeout;

    function measure() {
      width = hero.clientWidth;
      phone = width <= 760;
      const barHeight = bar.offsetHeight;
      const gap = greeting.offsetTop - barHeight;
      // Op kleine schermen ligt de vrije ruimte tussen de knoppen en de bol.
      size = phone
        ? Math.min(width * .2, 89)
        : Math.min(width * .10, 161, Math.max(54, (gap - 38) * .842));
      const center = phone ? orb.offsetTop + orb.offsetWidth * .084 : barHeight + gap * .668;
      const height = Math.ceil(2.4 * size);
      middle = height / 2;
      const progress = duration ? elapsed / duration : 0;
      duration = phone ? 7.4 : 9.6;
      elapsed = progress * duration;
      const ratio = Math.min(2, devicePixelRatio || 1, 4096 / width);
      canvas.style.top = (center - middle) + 'px';
      canvas.style.height = height + 'px';
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (loaded && !timeout && !motion.matches) draw(elapsed);
    }

    // De slee komt naar voren en duikt vervolgens achter de ophanging.
    function position(t) {
      const f = t / duration;
      const x = (width + size * 2.4) * f - size * 1.57;
      const peak = phone ? .31 : .43;
      const approach = Math.exp(-(((f - peak) / .265) ** 2));
      const scale = size * (.43 + .57 * approach);
      const arc = tau * (phone ? 1.15 * f + .242 : 1.26 * f - .26);
      const dip = (phone ? .15 : .082) * Math.sin(arc);
      const angle = (phone ? .057 : .053) * Math.cos(arc) - .024;
      // Draai om het midden van het span zodat het voorste gewei bij
      // het stijgen vrij blijft van de lampjes (of de mobiele knoppen).
      const y = middle + size * (dip + .019 * Math.cos(t * 3.1)) - scale * angle;
      return {x, y, scale, angle};
    }

    function sprite(image, index, columns, w, h, x, y, span) {
      const height = span * h / w;
      ctx.drawImage(image, (index % columns)*w, Math.floor(index / columns)*h, w, h,
        x - span/2, y - height/2, span, height);
    }

    // Iedere vonk blijft even achter op het punt waar de glijder hem losliet.
    const stars = Array.from({length: 182}, (_, i) => ({
      phase: (i * .618034) % 1, drift: Math.sin(i * 42.12), speed: .85 + .31 * Math.cos(i * 6.7),
      radius: i % 11 ? .42 + (i % 5) * .17 : 1.65
    }));
    function trail(t) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Het diffuse licht verdwijnt eerder dan de losse gouddeeltjes.
      for (let i = 0; i < 22; i++) {
        const p = position(t - i * .041);
        const x = p.x - p.scale * .38, y = p.y + p.scale * (.303 - p.angle * .38);
        const halo = ctx.createRadialGradient(x, y, 0, x, y, p.scale * (.125 + i * .003));
        halo.addColorStop(0, 'rgba(255,154,47,.27)');
        halo.addColorStop(1, 'rgba(255,107,0,0)');
        ctx.globalAlpha = (1 - i/22) ** 2;
        ctx.fillStyle = halo;
        ctx.fillRect(x - p.scale/4, y - p.scale/4, p.scale/2, p.scale/2);
      }
      for (const star of stars) {
        const age = (star.phase + t * star.speed) % 1;
        const p = position(t - age * (phone ? 1.23 : 1.54));
        const x = p.x - p.scale * (.385 + age * .28);
        const y = p.y + p.scale * (.30 - p.angle * .38 + age * (.19 + star.drift * .205));
        const r = star.radius * (1 - age * .65) * Math.min(1.2, size / 103);
        ctx.globalAlpha = (1 - age) ** 1.5;
        ctx.fillStyle = star.drift > .2 ? '#ffdb87' : '#ffae4e';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, tau);
        ctx.fill();
        if (r > 1.36) {
          ctx.fillStyle = '#fff3bc';
          ctx.fillRect(x - .42, y - r*3, .84, r*6);
          ctx.fillRect(x - r*2.7, y - .42, r*5.4, .84);
        }
        if (r > .88) {
          ctx.globalAlpha *= .13;
          ctx.beginPath();
          ctx.arc(x, y, r * 2.75, 0, tau);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function draw(t) {
      ctx.clearRect(0, 0, width + 1, middle * 2 + 1);
      if (t > duration + 2) return;
      trail(t);
      const {x, y, angle, scale} = position(t);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);
      const stride = t * 1.27;
      const team = [0, 1].map(i => {
        const phase = stride + .31 * i;
        return {x: 1.007 + .867 * i, y: -.018 - .026 * i + .041 * Math.sin(tau * phase),
          index: Math.floor((phase % 1) * 24)};
      });
      // De teugels volgen de borst van elk dier. De tweede lijn hangt lager.
      for (let line = 0; line < 2; line++) {
        ctx.beginPath();
        ctx.moveTo(.255, .026);
        for (const d of team) {
          ctx.quadraticCurveTo(d.x - .339, .16 + .061 * line, d.x + .124, d.y + .023);
        }
        ctx.lineWidth = .008;
        ctx.strokeStyle = line ? '#f49a42' : '#ffe4a3';
        ctx.stroke();
      }
      for (const d of team) sprite(deer, d.index, 6, 232, 232, d.x, d.y, 1.013);
      const wave = Math.round((1 - Math.cos(t * 5.3)) * 4);
      sprite(sleigh, wave, 3, 324, 252, 0, 0, 1);
      ctx.restore();
    }

    function running() {
      return loaded && !paused && inView && !document.hidden && !motion.matches && !signal.aborted;
    }
    function tick(now) {
      if (!running()) return;
      if (last) elapsed += Math.min(.09, (now - last) / 1000);
      last = now;
      draw(elapsed);
      if (elapsed < duration + 2) frame = requestAnimationFrame(tick);
      else {
        last = elapsed = 0;
        timeout = setTimeout(sync, 7500);
      }
    }
    function sync() {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      timeout = 0;
      last = 0;
      if (signal.aborted) return;
      if (inView && !paused && !document.hidden && !motion.matches && !sleigh.src) {
        sleigh.src = './feest/winter/slee.webp';
        deer.src = './feest/winter/rendier.webp';
        Promise.all([sleigh.decode(), deer.decode()]).then(() => {
          loaded = true;
          sync();
        }).catch(() => {
          visible.disconnect();
          canvas.remove();
        });
      }
      if (running()) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(measure);
    [hero, orb, greeting, hero.querySelector('.hero-inner')].forEach(node => resize.observe(node));
    const visible = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    visible.observe(canvas);

    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'hw-control';
    hero.append(control);
    function label() {
      const en = document.documentElement.lang === 'en';
      control.title = en
        ? (paused ? 'Resume Christmas animation' : 'Pause Christmas animation')
        : (paused ? 'Kerstanimatie hervatten' : 'Kerstanimatie pauzeren');
      control.setAttribute('aria-label', control.title);
    }
    label();
    const language = new MutationObserver(label);
    language.observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
    control.addEventListener('click', () => {
      paused = !paused;
      control.classList.toggle('hw-resume', paused);
      field.classList.toggle('hw-rest', paused);
      window.pauseFlux?.(paused);
      label();
      sync();
    }, {signal});
    motion.addEventListener('change', sync, {signal});
    document.addEventListener('visibilitychange', sync, {signal});
    signal.addEventListener('abort', () => {
      resize.disconnect();
      visible.disconnect();
      language.disconnect();
      control.remove();
      if (paused) window.pauseFlux?.(false);
      sync();
    }, {once:true});
    measure();
  }

  function burst(i){
    let rays="";
    for(let j=0;j<52;j++){
      const angle=Math.PI*2*j/52;
      const r=56+35*Math.sin(10.03*j);
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
      const hue=["#ffd2a2","#ff833b","#fff2d6","#ed954d"][j%4];
      rays+=`<path d="M${x*.12} ${y*.12} Q${x*.73} ${y*.73} ${x} ${y+r*.18}" pathLength="100" stroke="${hue}" stroke-width="${j%3===0?1.75:1.04}"/>
        <circle cx="${x}" cy="${y+r*.18}" r="${j%2?1.72:1.1}" fill="${hue}"/>`;
    }
    return svg("hw-burst hw-burst-"+i,"-100 -100 200 220",`<g>${rays}<circle r="2" fill="#fff6d2"/><circle r="5" fill="#ffb356" opacity=".25"/></g>`);
  }

  window.HorizonDecor=window.HorizonDecor||{};
  window.HorizonDecor.winter=({kind,hero,orb,mark,bar,layer,signal})=>{
    if(signal.aborted)return;
    const created=[];
    const append=(el,child)=>{
      child.setAttribute('aria-hidden','true');
      el.append(child);
      created.push(child);
      return child;
    };
    const field=append(layer,document.createElement('div'));
    field.className='hw-field';
    let resize;
    mark.classList.add('hw-mark');
    if(kind==='kerst'){
      append(mark,document.createElement('span')).className='hw-hat';
      const string=append(field,document.createElement('div'));
      string.className='hw-cable';
      let width=0;
      const redraw=()=>{
        if(hero.clientWidth && hero.clientWidth!==width){
          width=hero.clientWidth;
          string.replaceChildren(lights(width));
        }
      };
      redraw();
      resize=new ResizeObserver(redraw);
      resize.observe(hero);
      append(orb,document.createElement('span')).className='hw-ribbon';
      append(orb,document.createElement('span')).className='hw-bow';
      flight({hero, bar, orb, field, signal});
    }else{
      append(mark,svg("hw-spark","0 0 30 28",`
        <path d="M12 0Q12 11 22 13Q12 14 12 26Q11 14 1 13Q11 11 12 0" fill="#ffca81"/>
        <path d="M25 1Q25 6 30 6Q25 7 25 12Q25 7 20 6Q25 6 25 1" fill="#fff9f0"/>
        <circle cx="12" cy="13" r="2.6" fill="#fffce9"/>`));
      field.append(burst(1),burst(2),burst(3));
    }

    const dust=document.createElement('div');
    dust.className= kind==='kerst'?'hw-snow':'hw-snow hw-dust';
    const flakes=kind==='kerst'?104:36;
    for(let j=0;j<flakes;j++){
      const dot=document.createElement('i');
      const d=(j*31)%5;
      dot.style.cssText=`left:${j*61%101}%;width:${1+d*.6}px;opacity:${.22+d*.105};animation-duration:${18-d*2.35}s;animation-delay:-${(j*7.352)%21}s`;
      dust.append(dot);
    }
    field.append(dust);
    let inView=false;
    const pause=()=>field.classList.toggle('hw-paused',!inView || document.hidden);
    document.addEventListener('visibilitychange',pause,{signal});
    const observer=new IntersectionObserver(([e])=>{inView=e.isIntersecting;pause();});
    observer.observe(hero);
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      resize?.disconnect();
      mark.classList.remove('hw-mark');
      for(const node of created)node.remove();
    },{once:true});
  };
})();
