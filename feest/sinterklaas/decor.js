/* Sinterklaas · een korte bezorging vanaf Nova Flux naar de schoorsteen. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const tau = 2 * Math.PI;
  const duration = 4.65;
  const frameSize = 156;
  const mouth = { x: .532, y: .211 };
  const rests = [.145, .363, .593];
  const spins = [1.71, -.9, .406];

  function make(parent, tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    parent.append(node);
    return node;
  }

  // Het midden van de opening in het metselwerk is in beide layouts het eindpunt.
  // Bereken de baan alleen bij een nieuwe maat. De vaste omgeving blijft in CSS.
  function edgeInHero(node, hero, horizontal = false) {
    let edge = horizontal ? node.offsetWidth : node.offsetHeight;
    while(node && node !== hero) {
      edge += horizontal ? node.offsetLeft : node.offsetTop;
      node = node.offsetParent;
    }
    return edge;
  }

  function route(orb, roof, canvas, ctx, hero, title, actions) {
    const width = hero.clientWidth;
    const small = width <= 760;
    const size = orb.offsetWidth;
    const cx = orb.offsetLeft + size / 2;
    const cy = orb.offsetTop + size / 2;
    const end = roof.offsetLeft + mouth.x * roof.offsetWidth;
    const rim = roof.offsetTop + mouth.y * roof.offsetHeight;
    // Houd de hele omtrek van een draaiend pakje vrij van de kop, ook in het Engels.
    const start = small ? Math.max(cy - size * .488, edgeInHero(actions,hero) + 18) : cy - size * .62;
    const unit = Math.min(roof.offsetWidth * .105, size * (small ? .269 : .274), (rim - start) * .218);
    const clear = small ? width * .145 : Math.max(width * .558, edgeInHero(title,hero,true) + .61*unit);
    const reach = Math.min(size * (small ? .93 : .68), cx - clear);
    const left = Math.max(0, Math.floor(Math.min(cx - reach, end) - unit));
    const top = Math.floor(start - unit * .56);
    const w = Math.ceil(Math.max(cx, end) + unit - left);
    const h = Math.ceil(rim - top + unit * .42);
    const dpr = Math.min(devicePixelRatio || 1, 2, 2048 / Math.max(w, h));
    canvas.style.left = left + 'px';
    canvas.style.top = top + 'px';
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    canvas.width = Math.ceil(w * dpr);
    canvas.height = Math.ceil(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
    const x = t => {
      if (t <= .32) return cx - reach * (1 - .66 * (1 - t / .32) ** 2);
      const f = clamp((t - .32) / .64);
      return cx - reach + (end - cx + reach) * ease(f * f * .49 + .51 * f);
    };
    const y = t => start + (rim - start) * t;
    const dust = [];
    let seed = 1205;
    function next() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (let i = 0; i < (small ? 131 : 219); i++) {
      const t = next() * .976;
      const spread = (.034 + .29 * next() ** 3) * unit;
      dust.push({x:x(t)+(next()-.5)*spread*2, y:y(t)+(next()-.5)*spread*1.6,
        r:(.33+next()**3*1.17) * (small ? .68 : 1), seed:next()*tau, t});
    }
    return {x, y, unit, left, top, end, rim, w, h, dust};
  }

  function glow(ctx, x, y, r, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, '#ff890000');
    ctx.fillStyle = light;
    ctx.fillRect(x-r, y-r, 2*r, 2*r);
  }

  function glint(ctx, x, y, r) {
    glow(ctx, x, y, r*2.35, '#ffb33873');
    ctx.fillStyle = '#fff5d5';
    ctx.beginPath();
    ctx.moveTo(x-r, y);
    ctx.quadraticCurveTo(x,y-r*.08,x,y-r*1.28);
    ctx.quadraticCurveTo(x,y-r*.08,x+r,y);
    ctx.quadraticCurveTo(x,y+r*.08,x,y+r*1.28);
    ctx.quadraticCurveTo(x,y+r*.08,x-r,y);
    ctx.fill();
  }

  function trail(ctx, path, time) {
    const {x,y,unit,dust} = path;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const line = ctx.createLinearGradient(0,y(0),0,y(1));
    line.addColorStop(0, '#ffbf5200');
    line.addColorStop(.31, '#ffb94b87');
    line.addColorStop(.64, '#ffeeafc2');
    line.addColorStop(.97, '#ffc46900');
    for (let i=0; i<3; i++) {
      ctx.lineWidth = i===0 ? unit*.063 : .78;
      ctx.globalAlpha = i===0 ? .114 : i===1 ? .56 : .27;
      ctx.strokeStyle = line;
      ctx.beginPath();
      for (let j=0; j<=110; j++) {
        const t = j/110;
        const offset = i===2 ? unit*.102*Math.sin(10*t+time)*Math.sin(Math.PI*t) : 0;
        ctx.lineTo(x(t) + offset, y(t));
      }
      ctx.stroke();
    }
    for (const p of dust) {
      const live = .55+.45*Math.sin(time*5+p.seed);
      ctx.globalAlpha = (.22+.74*live)*clamp(p.t*9)*clamp((1-p.t)*10);
      ctx.fillStyle = p.seed<3 ? '#ffb055' : '#ffebc1';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r*(.64+.47*live), 0, tau);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i=0; i<4; i++) {
      const t = [.064,.263,.485,.755][i];
      const size = unit*(.047+.026*Math.cos(time*4+t*19));
      glint(ctx,x(t)+unit*(i%2?.125:-.105),y(t),size);
    }
    ctx.restore();
  }

  // Elke rij bevat tien echte aanzichten van één gevouwen pakje. De zijden,
  // het patroon en de reflecties van het satijn draaien samen in het licht.
  function parcel(ctx, sheet, path, row, t, spin) {
    const {x,y,unit,rim} = path;
    const depth = ease(clamp((t-.67)/.316));
    const size = unit * (.728 + .448*t) * (1-.32*depth);
    const frame = 4.5 + 4.47*Math.sin(spin);
    const a = Math.floor(frame);
    const b = Math.min(9, a+1);
    ctx.save();
    ctx.globalAlpha = ease(clamp(t/.107));
    ctx.beginPath();
    ctx.rect(path.left, path.top, path.w, rim - path.top);
    ctx.clip();
    ctx.translate(x(t),y(t));
    ctx.rotate((.359*Math.sin(1.38*spin+.18) - .16) * (1-depth));
    glow(ctx,0,0,size*.58,'#ffb35e52');
    const draw = i => ctx.drawImage(sheet, i*frameSize,row*frameSize,frameSize,frameSize,
      -size/2,-size/2,size,size);
    draw(a);
    ctx.globalAlpha *= frame-a;
    if (frame-a>.025) draw(b);
    ctx.restore();
  }

  function embers(ctx, path, progress) {
    const {end,rim,unit} = path;
    ctx.save();
    const f = clamp(progress);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.sin(f*Math.PI);
    glow(ctx,end,rim,unit*.68,'#ff761080');
    glow(ctx,end,rim,unit*.26,'#ffdd769e');
    for(let i=0;i<19;i++) {
      const side = Math.sin(i*17.27);
      const x = end + unit*(side*.5*f+side*.21);
      const y = rim - unit*(f*(.65+.6*Math.sin(i*9.3))-f*f*.51);
      ctx.fillStyle = '#ffdb91';
      ctx.beginPath();
      ctx.arc(x,y,.62+.62*Math.cos(23.4*i),0,tau);
      ctx.fill();
    }
    ctx.restore();
  }

  function paint(ctx, sheet, path, elapsed) {
    ctx.clearRect(path.left,path.top,path.w,path.h);
    const time = elapsed * tau / duration;
    trail(ctx,path,time);
    for(let i=0; i<3; i++) {
      const r = rests[i];
      const phase = spins[i];
      const launch = .24+(2-i)*.827;
      const travel = 1.15+(2-i)*.19;
      const p = clamp((elapsed-launch)/travel);
      const t = r+(1.135-r)*p*p;
      if(p<1) parcel(ctx,sheet,path,2-i,t,phase + .36*Math.sin(time) + p*4.74);
      const impact = launch+travel*Math.sqrt((1-r)/(1.135-r));
      if(elapsed>impact && elapsed<impact+.62) embers(ctx,path,(elapsed-impact)/.62);
    }
    // Volgende bezorging staat klaar. Ook het stilstaande beeld is compleet.
    for(let i=2;i>=0;i--) {
      const p = clamp((elapsed-[3.81,3.29,2.69][i])/[.84,1.04,1.32][i]);
      if(!p) continue;
      const t = rests[i]*(1-(1-p)**2);
      const phase = spins[i];
      parcel(ctx,sheet,path,2-i,t,phase + .36*Math.sin(time) - (1-p)*2.8);
    }
  }

  window.HorizonDecor.sinterklaas = ({kind,root,hero,orb,bar,mark,layer,signal,control,setAction}) => {
    if(signal.aborted || kind !== 'sinterklaas') return;
    const cap = make(mark,'span','sk-mijter');
    const mitre = make(orb,'span','sk-mijter');
    const staff = make(orb,'span','sk-staf');
    const roofs = make(layer,'div','sk-daken');
    const canvas = make(layer,'canvas','sk-vlucht');
    const title = hero.querySelector('.hero-title');
    const actions = hero.querySelector('.hero-acts');
    const ctx = canvas.getContext('2d');
    signal.addEventListener('abort',()=>{
      for (const el of [cap,mitre,staff,roofs,canvas]) el.remove();
    },{once:true});
    if(!ctx) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sheet = new Image();
    let path, frame, last, visible=false, ready=false, paused=false, elapsed=0;
    function measure() {
      path = route(orb,roofs,canvas,ctx,hero,title,actions);
      if(ready) paint(ctx,sheet,path,elapsed);
    }
    function tick(now) {
      if(last!==undefined) elapsed = Math.min(duration,elapsed+(now-last)/1000);
      last = now;
      paint(ctx,sheet,path,elapsed);
      if(elapsed<duration) frame=requestAnimationFrame(tick);
      else setAction('replay');
    }
    function sync() {
      cancelAnimationFrame(frame);
      last=undefined;
      if(signal.aborted || !ready) return;
      if(motion.matches) {
        paused=false;
        elapsed=duration;
        paint(ctx,sheet,path,duration);
      } else if(visible && !document.hidden && !paused && elapsed<duration) {
        frame = requestAnimationFrame(tick);
      }
      setAction(elapsed>=duration ? 'replay' : paused ? 'resume' : 'pause');
    }
    const resize = new ResizeObserver(measure);
    for(const node of [hero,orb,roofs,bar,title,actions]) resize.observe(node);
    const language = new MutationObserver(measure);
    language.observe(root,{attributes:true,attributeFilter:['lang']});
    const observer = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    document.addEventListener('visibilitychange',sync,{signal});
    motion.addEventListener('change',sync,{signal});
    control.addEventListener('click',()=>{
      if(elapsed>=duration) {elapsed=0; paused=false;}
      else paused=!paused;
      sync();
    },{signal});
    signal.addEventListener('abort',()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      language.disconnect();
      observer.disconnect();
    },{once:true});
    sheet.addEventListener('load',()=>{
      ready=true;
      measure();
      sync();
    },{once:true,signal});
    sheet.src=new URL('pakjes.webp',base).href;
  };
})();
