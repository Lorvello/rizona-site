/* Horizon · Dag van de Ondernemer */
(() => {
  'use strict';
  const unit = 360; // coördinaten van de bestaande Nova, onafhankelijk van pixeldichtheid
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => (3 - 2*clamp(n)) * clamp(n)**2;
  const mix = (a, b, t) => a + (b-a)*t;
  const bell = (t, center, width) => Math.exp(-(((t-center)/width)**2));

  // Eén haal, met een ruime lus die zich opent naar de horizon.
  // De korte handgrepen vertragen de punt in de bocht.
  function curve(start, end, t) {
    const loop = start < -.4*unit ? .324 : .291;
    const [u, x0,y0, x1,y1, x2,y2, x3,y3] = t < .285
      ? [t/.285, 0,.852, .106,.848, loop-.023,.761, loop,.659]
      : t < .555
        ? [(t-.285)/.27, loop,.659, loop+.022,.562, .111,.622, .099,.731]
        : [(t-.555)/.445, .099,.731, .079,.911, .61,.898, 1,.739];
    const v = 1-u;
    const cubic = (a,b,c,d) => a*v**3 + 3*b*u*v*v + 3*c*u*u*v + d*u**3;
    const x = mix(start, end, cubic(x0,x1,x2,x3));
    const y = unit*cubic(y0,y1,y2,y3);
    const pressure = .72 + 1.24*bell(t,.15,.084) + 2.85*bell(t,.57,.076)
      + 1.83*bell(t,.714,.12) + .87*bell(t,.963,.047);
    return { x, y, r:pressure * (.22+.78*smooth(t/.10)), t };
  }

  // Bovenrand, gewelfde spiegeling en donkere onderrand van de natte inkt.
  function gilding(ctx, x0, x1) {
    const metal = ctx.createLinearGradient(x0,0,x1,0);
    ['#bf6d24','#ffe294','#ffb43d','#fff8c4','#d78827','#ffcb5c',
     '#ffeea8','#dc8620','#ffc967','#fffdd9','#fab742','#e99126','#fff1ac']
      .forEach((color,i)=>metal.addColorStop(i/12,color));
    return [
      [-1.6,1.6,'#ff94251e'],[-1.1,1.12,'#8e410b'],[-1,.91,metal],
      [-.96,-.73,'#fffadaec'],[-.64,-.42,'#fff9bbaa'],[.32,.68,'#87320066'],
      [.84,1,'#ffd583b5']
    ];
  }
  function wetInk(ctx, path, tip, bands, thickness) {
    if (tip.t <= 0) return;
    // Splits bij de kruising, zodat de tweede haal over de eerste ligt.
    const n = Math.ceil(tip.t*path.length);
    for (let first=0; first<n; first+=108) {
      const last = Math.min(n,first+108);
      const points = path.slice(first,last);
      points.push(last === n ? tip : path[last]);
      for (let i=0; i<points.length; i++) {
        const a = points[Math.max(0,i-1)], b = points[Math.min(i+1,points.length-1)];
        const m = points[i].r * thickness / (Math.hypot(b.x-a.x,b.y-a.y) || 1);
        points[i].nx = (b.y-a.y)*m;
        points[i].ny = (a.x-b.x)*m;
      }
      for (const [lo,hi,color] of bands) {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (const p of points) ctx.lineTo(p.x + lo*p.nx,p.y + lo*p.ny);
        for (let k=points.length-1; k>=0; k--) {
          const p=points[k];
          ctx.lineTo(p.x + hi*p.nx,p.y + hi*p.ny);
        }
        ctx.fill();
      }
    }
  }

  function disc(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function gleam(ctx,x,y,r) {
    const halo = ctx.createRadialGradient(x,y,0,x,y,3*r);
    halo.addColorStop(0,'#fff4c9f5');
    halo.addColorStop(.12,'#ffcd68b8');
    halo.addColorStop(.47,'#ffa32e3b');
    halo.addColorStop(1,'#ff7b1300');
    disc(ctx,x,y,r*3,halo);
    ctx.beginPath();
    ctx.moveTo(x-r,y);
    ctx.quadraticCurveTo(x,y,x,y-1.42*r);
    ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.quadraticCurveTo(x,y,x,y+1.42*r);
    ctx.quadraticCurveTo(x,y,x-r,y);
    ctx.fillStyle = '#fffae4';
    ctx.fill();
    disc(ctx,x,y,r*.16,'#fff');
  }
  function droplet(ctx, x, y, r) {
    if (r<1.6) return disc(ctx,x,y,r,'#ffd885');
    const fill = ctx.createRadialGradient(x-r*.32,y-r*.48,r*.09,x,y,r);
    fill.addColorStop(0,'#fffbea');
    fill.addColorStop(.32,'#ffd666');
    fill.addColorStop(.73,'#a14708');
    fill.addColorStop(1,'#ffd36a');
    disc(ctx,x,y,r,fill);
    disc(ctx,x-r*.35,y-r*.46,r*.2,'#fff9c9');
  }

  // Het onderste contactpunt is in alle vijftien standen (82,805).
  function pen(ctx, atlas, point, angle, roll, height, time) {
    const frame = Math.floor(roll);
    ctx.save();
    ctx.translate(point.x,point.y);
    ctx.rotate(angle);
    ctx.scale(height/820,height/820);
    function image(i, alpha) {
      ctx.globalAlpha=alpha;
      ctx.drawImage(atlas, (i%5)*164, Math.floor(i/5)*820, 164,820, -82,-805,164,820);
    }
    image(frame,1);
    if (roll > frame) image(frame+1,roll-frame);
    ctx.globalAlpha=1;
    const shine = bell(time,3.98,.157);
    if (shine>.02) gleam(ctx,32+(roll-7)*2,-625,22*shine);
    ctx.restore();
  }

  window.HorizonDecor.ondernemer=({kind,hero,orb,bar,mark,signal,control,setAction})=>{
    if (kind!=='ondernemer' || signal.aborted) return;
    const badge = document.createElement('span');
    badge.className = 'ho-nib';
    badge.setAttribute('aria-hidden','true');
    mark.append(badge);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.className = 'ho-letter';
    canvas.setAttribute('aria-hidden','true');
    orb.append(canvas);
    const atlas = new Image();
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const written = 3.63, finish = 4.85;
    let paused=false, loaded=false, visible=false, elapsed=0, last=0, request=0;
    let bounds, path, bands, drops;
    function measure() {
      if (signal.aborted || !ctx) return;
      const side = orb.offsetWidth;
      if (!side) return;
      const small = hero.clientWidth<=760;
      const narrow = small && hero.clientWidth<=360;
      const limit = unit*(hero.clientWidth - orb.offsetLeft - 15)/side;
      const start = unit*(narrow ? -.47 : small ? -.55 : -.249);
      const end = unit*(narrow ? .838 : small ? .85 : .947);
      // Op brede, lage schermen blijft ook de dop onder de navigatiebalk.
      const room = .6+(orb.offsetTop - bar.offsetHeight - 22)/side;
      const height = unit*(narrow ? .765 : small ? .817 : Math.min(.956,room));
      const width = Math.ceil(end-start+height*.79+86);
      const top = -unit*.445, left = start-40, tall = unit*1.52;
      bounds = {small, limit, start, end, height, top, left, width, tall};
      // Een klein, transparant schrijfvlak. Geen schermvullende animatielaag.
      const ratio = side/unit * Math.min(2.5,Math.max(1.5,devicePixelRatio || 1));
      canvas.style.cssText = 'left:'+left/unit*100+'%;top:'+top/unit*100+
        '%;width:'+width/unit*100+'%;height:'+tall/unit*100+'%';
      canvas.width = Math.ceil(width*ratio);
      canvas.height = Math.ceil(tall*ratio);
      ctx.scale(canvas.width/width,canvas.height/tall);
      ctx.translate(-left,-top);
      ctx.imageSmoothingQuality='high';
      bands = gilding(ctx,start,end);
      path = Array.from({length:216},(_,i)=>curve(start,end,i/216));
      // Spetters horen bij het precieze punt waarop ze loskwamen.
      drops = Array.from({length:49}, (_,i)=>{
        const t = .015 + .967*((i*.618034)%1);
        const size = i%11===0 ? 2.7 : .38+(i%6)*.15;
        const spread = 8+Math.sin(7.71*i)**4*18;
        return {p:curve(start,end,t), size, dx:Math.cos(i*13.4)*spread,
          dy:Math.sin(3.71*i)>0 ? spread*.82 : -spread};
      });
      if (loaded) draw(still.matches ? written : elapsed);
    }

    function draw(time) {
      const {small,limit,start,end,height,top,left,width,tall} = bounds;
      ctx.clearRect(left,top,width,tall);
      const progress = clamp((time-.18)/(written-.18));
      const t = progress - Math.sin(Math.PI*2*progress)*.085
        + (1-.17*Math.PI)*progress**10*(1-progress);
      const tip = curve(start,end,t);
      wetInk(ctx,path,tip,bands,small ? 1.18 : 1);
      for (const {p,size,dx,dy} of drops) {
        if (p.t>=t) continue;
        const age = smooth((t-p.t)/.113);
        ctx.globalAlpha = age*(size>1.6 ? 1 : .79);
        droplet(ctx,p.x+dx*age,p.y+dy*age,size*(small ? 1.22 : 1));
      }
      ctx.globalAlpha=1;
      for (const [phase,offset] of [[.135,.3],[.578,1.1],[.884,.68]]) {
        if (t<=phase) continue;
        const q=curve(start,end,phase);
        const strength = .42+.58*bell(time,3.54+offset,.23);
        gleam(ctx,q.x,q.y,(small?9:7)*strength*smooth((t-phase)/.119));
      }
      const lift = smooth((time-written)/.72);
      const theta = (small ? 42 : 27) + 3.3*Math.sin(t*7.1) - 6*bell(t,.5,.13)
        + (small ? -10 : 9)*smooth((t-.58)/.35) - 3.4*lift;
      const desired = theta*Math.PI/180;
      const edge = Math.asin(clamp((limit-tip.x)/height))-.061;
      const angle = Math.min(desired,edge)-.04*clamp(1-Math.abs(desired-edge)/.16)**2;
      const roll = 7 - 5.2*Math.sin(t*6.66+.6) + 1.6*Math.cos(t*11) + 3*lift;
      const touching = smooth(time/.18);
      const scratch = Math.sin(t*33)*.08;
      const flair = (small ? 12 : 9) * (1.03+scratch-.24*lift+.23*bell(time,3.64,.15));
      if (touching>0) gleam(ctx,tip.x,tip.y,flair*touching);
      // Zolang er geschreven wordt deelt de pen letterlijk dezelfde punt met het spoor.
      pen(ctx,atlas,{x:tip.x+3*lift,y:tip.y-7*lift-11*(1-touching)},
        angle,clamp(roll/14)*14,height*(1+.025*Math.sin(Math.PI*t)),time);
    }
    function tick(now) {
      request=0;
      if (last) elapsed=Math.min(finish,elapsed+Math.min(64,now-last)/1000);
      last=now;
      draw(elapsed);
      if (elapsed<finish) request=requestAnimationFrame(tick);
      else setAction('replay');
    }
    function sync() {
      cancelAnimationFrame(request);
      last=0;
      if (!loaded || !bounds || signal.aborted) return;
      if (still.matches) {
        elapsed=finish;
        paused=false;
        draw(written);
      } else if (visible && !document.hidden && !paused && elapsed<finish) {
        request=requestAnimationFrame(tick);
      }
      setAction(elapsed>=finish ? 'replay' : paused ? 'resume' : 'pause');
    }
    control.addEventListener('click',()=>{
      if (elapsed>=finish) {elapsed=0; paused=false;}
      else paused=!paused;
      sync();
    },{signal});
    const resize = new ResizeObserver(measure);
    resize.observe(orb);
    resize.observe(hero);
    const view = new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    });
    view.observe(orb);
    document.addEventListener('visibilitychange',sync,{signal});
    still.addEventListener('change',sync,{signal});
    signal.addEventListener('abort',()=>{
      cancelAnimationFrame(request);
      resize.disconnect();
      view.disconnect();
      badge.remove();
      canvas.remove();
    },{once:true});
    atlas.addEventListener('load',()=>{
      loaded=true;
      measure();
      sync();
    },{once:true,signal});
    measure();
    atlas.src='./feest/ondernemer/vulpen.webp';
  };
})();
