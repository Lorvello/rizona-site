/* Koningsdag · Rizona Studio. Alle maten volgen de bestaande hero en Nova. */
(() => {
  'use strict';
  const { PI, sin, cos, min, max } = Math;
  const tau = PI * 2;

  // De drie stroken van de atlas delen zestien standen van dezelfde zijden wimpel.
  function garland(canvas) {
    const ctx = canvas.getContext('2d');
    const fabric = new Image();
    fabric.src = './feest/koningsdag/vlag.webp';
    let w, h, arcs, span, sag, count, size;
    function fit(width) {
      const narrow = width <= 760;
      w = width;
      arcs = max(2, Math.round(w / (narrow ? 237 : 498)));
      span = w / arcs;
      count = max(6, Math.round(span / (narrow ? 24 : 47)));
      size = min(span / count * 1.02, narrow ? 24 : 49);
      sag = min(span * .069, narrow ? 10 : 36);
      h = Math.ceil(sag + size + 8);
      const ratio = min(2, devicePixelRatio);
      canvas.width = Math.ceil(w * ratio);
      canvas.height = Math.ceil(h * ratio);
      canvas.style.height = h + 'px';
      ctx.setTransform(ratio,0,0,ratio,0,0);
    }
    function draw(t) {
      if (!w) return;
      ctx.clearRect(0,0,w,h);
      const cord = new Path2D();
      for (let i=0; i<arcs; i++) {
        cord.moveTo(i*span, 1);
        cord.quadraticCurveTo((i+.5)*span, sag*2+1, (i+1)*span, 1);
      }
      ctx.lineWidth = size*.045;
      ctx.strokeStyle = '#93501d';
      ctx.stroke(cord);
      ctx.lineWidth = size*.024;
      ctx.strokeStyle = '#ffe0a6';
      ctx.setLineDash([2.4,1]);
      ctx.stroke(cord);
      ctx.setLineDash([]);
      if (!fabric.naturalWidth) return;
      for (let i=0; i<arcs*count; i++) {
        const f = (i%count+.5)/count;
        const x = (i+.5)*span/count;
        const y = 1+4*sag*f*(1-f);
        const wind = t*2.35-x*.019+sin(x*.49)*.63+.8*sin(t*1.04-x*.012);
        const frame = Math.floor((wind/tau%1+1)*16)%16;
        const colour = [0,2,0,1,0,2,0][i%7];
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(Math.atan(4*sag*(1-2*f)/span));
        ctx.transform(1,0,.042*sin(wind),1,0,0);
        ctx.drawImage(fabric,96*colour,108*frame,96,108,-size*4/9,-size*.085,size*8/9,size);
        ctx.restore();
      }
      // Gouden kopjes op het koord, met een rond beslag bij elk ophangpunt.
      for (let i=1; i<arcs*count; i++) {
        const f=(i%count)/count;
        const x=i*span/count, y=1+4*sag*f*(1-f);
        const r=f===0 ? size*.117 : size*.037;
        const highlight=.5+.5*cos(t*1.67-i*.95);
        const bead=ctx.createRadialGradient(x-.35*r,y-.32*r,.04*r,x,y,r);
        bead.addColorStop(0,'#fffde4');
        bead.addColorStop(.51,'#ffc056');
        bead.addColorStop(1,'#803415');
        ctx.fillStyle=bead;
        ctx.shadowColor='#ffad45';
        ctx.shadowBlur=(1+6*highlight)*r*.69;
        ctx.beginPath();
        ctx.arc(x,y,r,0,tau);
        ctx.fill();
      }
      ctx.shadowBlur=0;
    }
    return { fit, draw, fabric };
  }

  // Korte worp vanaf beide kanten van de kroon. Een gedraaid stukje folie
  // reflecteert telkens een andere kant van de lichtbron.
  function confetti(canvas) {
    const ctx = canvas.getContext('2d');
    const palette = [
      ['#b43308','#ff7116','#ffc467'], ['#c1781c','#ffbe4a','#fff2bc'],
      ['#cf9b66','#ffe2ab','#fffcee'], ['#ad4c0d','#ff8528','#ffe1b3']
    ];
    // Een gekrulde strook folie wordt als een reeks kleine, gedraaide vlakken getekend.
    function spiral(length,phase,colours) {
      const n=32;
      for(let j=0; j<n; j++) {
        const a=phase+j*.37, b=a+.37;
        const s=j/n-.5;
        const q=cos((a+b)*.5);
        const w=.063*length*(1.15+.34*sin(a));
        const x=length*.132*sin(a), x2=length*.132*sin(b);
        ctx.fillStyle=colours[q<-.5?0:q>.64?2:1];
        ctx.beginPath();
        ctx.moveTo(x-w,s*length);
        ctx.lineTo(x+w,s*length);
        ctx.lineTo(x2+w,(s+1.25/n)*length);
        ctx.lineTo(x2-w,(s+1.25/n)*length);
        ctx.fill();
      }
    }
    const pieces = Array.from({length:48},(_,i) => ({
      side:i%2 ? 1 : -1,
      delay:(i*17%19)*.032, speed:.079+(i*29%37)*.0148,
      lift:.153+(i*41%29)*.0203, phase:tau*(i*23%37)/37,
      spin:3.1+(i*19%31)*.17, size:.011+(i*5%7)*.00235,
      colours:palette[(i*5+Math.floor(i/4))%4], curl:i===2 || i===9 || i===17 || i===36
    }));
    let shown=false, narrow=false;
    function fit(side, width) {
      narrow=width<=760;
      const px = Math.ceil(min(devicePixelRatio,2)*side);
      canvas.width = Math.ceil(px*1.84);
      canvas.height = Math.ceil(px*1.23);
      ctx.setTransform(px,0,0,px,canvas.width*.5,px*.29);
      shown=false;
    }
    function draw(time) {
      const age = time%17-.68;
      if (age<0 || age>4.33) {
        if (shown) ctx.clearRect(-1,-.3,2,1.3);
        shown=false;
        return;
      }
      shown=true;
      ctx.clearRect(-1,-.3,2,1.3);
      for (const p of pieces) {
        const t = age-p.delay;
        if(t<=0 || t>=3.7)continue;
        // Luchtweerstand dempt de beginsnelheid, daarna draagt de wind de snippers.
        const impulse = 1-Math.exp(-t*1.75);
        const wind = sin(t*3.1+p.phase);
        const x = p.side*(.123+impulse*(p.speed+.036*wind))-.026*t*sin(t+p.phase);
        const y = .204 + (.238+p.lift*.095)*t - p.lift*impulse + .046*wind;
        const angle = p.phase+p.spin*t;
        const shine = cos(angle);
        const ribbon = p.size*1.77;
        ctx.save();
        ctx.globalAlpha=min(1,t*7,(3.7-t)*1.02,max(0,(.845-y)*5));
        // De actielink staat op een telefoon direct boven Nova.
        ctx.translate(x, narrow && y<.204 ? .204+(y-.204)*.72 : y);
        if (p.curl) {
          ctx.rotate(.72*wind-.76*p.side);
          spiral(.084+p.size*3.4,angle,p.colours);
          ctx.restore();
          continue;
        }
        ctx.rotate(.77*wind+angle*.37);
        ctx.lineWidth=p.size*(.1+.61*Math.abs(shine));
        ctx.strokeStyle=p.colours[shine<-.32?0:shine>.7?2:1];
        ctx.beginPath();
        ctx.moveTo(0,-ribbon*.5);
        ctx.quadraticCurveTo(.006*wind,0,0,ribbon*.5);
        ctx.stroke();
        ctx.restore();
      }
    }
    return { fit, draw };
  }

  window.HorizonDecor.koningsdag = ({kind,hero,orb,bar,mark,layer,signal,control,setAction}) => {
    if (signal.aborted || kind!=='koningsdag') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const add = (parent,name,tag='span') => {
      const node = document.createElement(tag);
      node.className = 'kd-'+name;
      node.setAttribute('aria-hidden','true');
      parent.append(node);
      return node;
    };
    mark.classList.add('kd-mark');
    const small=add(mark,'mini');
    const scene=add(layer,'sky');
    const flags=garland(add(scene,'line','canvas'));
    add(scene,'pin kd-west');
    add(scene,'pin kd-east');
    const balloon=add(scene,'balloon kd-near');
    add(scene,'balloon kd-far');
    const royal=add(orb,'royal');
    const foil=confetti(add(royal,'foil','canvas'));
    add(royal,'crown');

    let paused=false, visible=false, elapsed=0, last=0, frame, timeout, fabricStep=-1;
    setAction('pause');

    // De ballon zweeft in de vrije ruimte tussen de slinger en de titel.
    const title=hero.querySelector('.hero-title');
    function measure() {
      if(signal.aborted || !layer.clientWidth) return;
      flags.fit(layer.clientWidth);
      foil.fit(orb.clientWidth,layer.clientWidth);
      const high=bar.offsetHeight+min(88,layer.clientWidth*.063);
      const bottom=title.offsetTop;
      const room=max(0,bottom-high-15);
      balloon.style.setProperty('--altitude',(high+room*.51)+'px');
      balloon.style.setProperty('--size',min(104,room*.548)+'px');
      flags.draw(elapsed);
      if(!reduced.matches)foil.draw(elapsed);
    }
    const resize=new ResizeObserver(measure);
    for(const node of [hero,orb,bar,title,hero.querySelector('.hero-inner')])resize.observe(node);
    flags.fabric.addEventListener('load',()=>flags.draw(elapsed),{signal});
    function tick(now) {
      elapsed += last ? min(.125,(now-last)/1000) : 0;
      last=now;
      const step=Math.floor(elapsed*12);
      if (step!==fabricStep) { flags.draw(elapsed); fabricStep=step; }
      foil.draw(elapsed);
      const bursting=elapsed%17<5.04;
      timeout=setTimeout(()=>{frame=requestAnimationFrame(tick);},bursting?19:68);
    }
    function sync() {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      last=0;
      if(signal.aborted)return;
      const rest=paused || !visible || document.hidden || reduced.matches;
      scene.classList.toggle('kd-rest',rest);
      royal.classList.toggle('kd-rest',rest);
      if (reduced.matches) {
        elapsed=0;
        flags.draw(0);
        foil.draw(0);
      } else if(!rest) frame=requestAnimationFrame(tick);
    }
    control.addEventListener('click',()=>{
      paused=!paused;
      setAction(paused ? 'resume' : 'pause');
      sync();
    },{signal});
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    view.observe(hero);
    reduced.addEventListener('change',sync,{signal});
    document.addEventListener('visibilitychange',sync,{signal});
    signal.addEventListener('abort',()=>{
      view.disconnect();
      resize.disconnect();
      sync();
      mark.classList.remove('kd-mark');
      for(const node of [small,scene,royal])node.remove();
    },{once:true});
    measure();
    sync();
  };
})();
