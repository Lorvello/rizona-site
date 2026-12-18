/* Cupido • De ringen en Nova zelf blijven in handen van Horizon. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const asset = file => new URL(file + '.webp', base).href;

  // De twee lichtbanen kruisen onder de bol. Alleen de twee kleine lichtkernen
  // en hun stofspoor hoeven tijdens de vlucht opnieuw te worden getekend.
  function ribbons(still, sparks, orb, signal) {
    const paper = still.getContext('2d');
    const ink = sparks.getContext('2d');
    if (!paper || !ink) return () => {};
    const colors = ['#ff4b78','#ffae4f'];
    const cores = ['#ffafa6','#ffe8a6'];
    const path = (line,t) => {
      const a = Math.PI * 2 * t;
      const x = 56 * Math.sin(a);
      return [75 + (line ? -x : x), 21 + 11.1 * Math.sin(2*a) + 1.8 * Math.cos(a) + 1.2 * (line ? 1 : -1) * Math.sin(a)];
    };
    function light(ctx,x,y,r,color,strength) {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fff8df');
      g.addColorStop(.14,color);
      g.addColorStop(.43,color+'79');
      g.addColorStop(1,color+'00');
      ctx.globalAlpha = strength;
      ctx.fillStyle = g;
      ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function glint(ctx,x,y,size,alpha) {
      light(ctx,x,y,size*1.72,'#ffb25d',alpha*.54);
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(size,size*1.31);
      ctx.fillStyle='#fff9de';
      ctx.globalAlpha=alpha;
      ctx.beginPath();
      ctx.moveTo(-1,0);
      ctx.quadraticCurveTo(-.08,-.06,0,-1);
      ctx.quadraticCurveTo(.07,-.06,1,0);
      ctx.quadraticCurveTo(.07,.06,0,1);
      ctx.quadraticCurveTo(-.08,.06,-1,0);
      ctx.fill();
      ctx.restore();
    }
    function arc(ctx,i,a,b,width,color,alpha,offset=0) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = width;
      ctx.beginPath();
      const n = Math.ceil(340*(b-a));
      for (let j=0;j<=n;j++) {
        const t=a+(b-a)*j/n;
        const [x,y]=path(i,t);
        ctx.lineTo(x,y+offset*Math.sin(t*4*Math.PI));
      }
      ctx.stroke();
    }
    function paint() {
      if (signal.aborted) return;
      const unit = Math.min(7.5,orb.offsetWidth*Math.min(2,devicePixelRatio||1)/100);
      for (const ctx of [paper,ink]) {
        ctx.canvas.width = Math.ceil(unit*150);
        ctx.canvas.height = Math.ceil(unit*44);
        ctx.setTransform(unit,0,0,unit,0,0);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
      }
      let seed=43;
      const random=() => (seed=seed*16807%2147483647)/2147483647;
      for(let i=0;i<2;i++){
        const color=colors[i];
        const gradient=paper.createLinearGradient(19,0,131,0);
        const reverse=i ? '#ffd389' : '#ff7885';
        [0,.15,.41,.69,.83,1].forEach((p,j)=>{
          gradient.addColorStop(p,reverse+['23','ed','83','95','ff','20'][j]);
        });
        // Een dun filament naast de gespannen bocht, met een bredere gloed.
        for (const [w,alpha] of [[5,.043],[2.65,.066],[1.38,.14],[.68,.22]]) {
          arc(paper,i,0,.5,w,color,alpha);
        }
        arc(paper,i,0,.5,.34,gradient,.87);
        arc(paper,i,0,.5,.105,cores[i],.67);
        arc(paper,i,.018,.482,.134,gradient,.65,1.45);
        for(let k=0;k<88;k++){
          const [x,y]=path(i,random()*.5);
          const r=.073+.26*random()**3;
          const dx=(random()-.5)*8, dy=(random()-.5)*12;
          paper.fillStyle = k%3===0 ? cores[i] : color;
          paper.globalAlpha = .3+.69*random();
          paper.beginPath();
          paper.arc(x+dx,y+dy,r,0,Math.PI*2);
          paper.fill();
          if(k%11===5) light(paper,x+dx,y+dy,.95,color,.42);
        }
      }
      glint(paper,75,22.7,2.14,.91);
      glint(paper,113,8.2,.96,.78);
      glint(paper,22,25,.82,.8);
    }
    const resize=new ResizeObserver(paint);
    resize.observe(orb);
    paint();
    signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
    return seconds=>{
      ink.clearRect(0,0,150,44);
      if(seconds===null) return;
      for(let i=0;i<2;i++){
        const phase=(seconds/(i?5.67:6.42)+i*.35+.63)%1;
        const t=.5*phase;
        const a=Math.min(1,phase*9,(1-phase)*10);
        const [x,y]=path(i,t);
        for (let k=0;k<9;k++){
          const start=t-.004*k;
          if(start<=0) break;
          arc(ink,i,Math.max(0,start-.004),start,.56-k*.053,cores[i],a*(1-k/9));
        }
        light(ink,x,y,3.8,colors[i],a*.78);
        glint(ink,x,y,1.35+.46*Math.cos(4*seconds),a);
      }
    };
  }

  window.HorizonDecor.valentijn = ({kind,hero,orb,mark,layer,signal,control,setAction}) => {
    if (signal.aborted || kind !== 'valentijn') return;
    const roots=[];
    const append=(parent,tag,name)=>{
      const el=document.createElement(tag);
      el.className='av-'+name;
      el.setAttribute('aria-hidden','true');
      parent.append(el);
      if (parent===orb||parent===layer||parent===mark) roots.push(el);
      return el;
    };
    const part=(parent,name)=>append(parent,'span',name);
    part(mark,'pin');
    const field=part(layer,'field');
    part(field,'spray av-west');
    part(field,'spray av-east');
    const petals=part(field,'petals');
    const home=part(orb,'cupid');
    const trails=part(home,'trails');
    const draw=ribbons(append(trails,'canvas','light'),append(trails,'canvas','comets'),orb,signal);

    // Gelijke camerastand en schouderpunt in de vier Cycles-opnamen.
    // De buitenste pennen veren wat verder door dan de dekveren.
    for(const side of ['left','right']){
      const wing=part(part(home,side),'wing');
      for(const row of ['outer','inner','mantle','shoulder']){
        part(part(wing,'joint av-'+row),'feathers');
      }
    }
    const aiming=part(orb,'aim');
    const arrow=part(aiming,'arrow');
    part(arrow,'jewel');
    const sky=part(orb,'sky');
    for(const [x,y,w,rotation,delay] of [
      [13,6,8.2,-17,1.82],[34,15,4.4,15,3.4],[64,-1,5.4,15,2.5],[96,67,6.45,-17,4],[-3,68,4.1,14,2]
    ]){
      const heart=part(sky,'floating');
      heart.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;transform:rotate('+rotation+'deg);--av-phase:-'+delay+'s';
      part(heart,'heart');
    }
    for(const [x,y,size] of [[-8,43,4],[10,23,2.4],[75,20,2.8],[111,35,3.7],[64,78,2.4]]){
      const star=part(sky,'star');
      star.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'%;--av-phase:-'+(.4*x+6)+'s';
    }
    for(const [i,x] of [1,97,9,87,28,4,91,16,76,45,94,58].entries()){
      const shell=part(petals,'fall');
      shell.style.cssText='left:'+x+'%;--av-width:'+(9+i*11%14)+'px;--av-time:'+(12+i*7%8)+'s;--av-phase:-'+(i*4.74%14+.8)+'s;--av-sway:'+(i%2?-1:1);
      part(shell,'petal');
    }

    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let paused=false, visible=false, loaded=false, frame, last, seconds=0;
    function tick(now){
      if(!last||now-last>=31){
        if(last) seconds+=Math.min(.1,(now-last)/1000);
        last=now;
        draw(seconds);
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      last=0;
      if(signal.aborted)return;
      const run=loaded&&visible&&!document.hidden&&!paused&&!motion.matches;
      if(motion.matches) draw(null);
      hero.classList.toggle('av-still',!run);
      setAction(loaded ? (paused ? 'resume' : 'pause') : '');
      if(run) frame=requestAnimationFrame(tick);
    }
    control.addEventListener('click',()=>{
      paused=!paused;
      sync();
    },{signal});
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    });
    observer.observe(orb);
    document.addEventListener('visibilitychange',sync,{signal});
    motion.addEventListener('change',sync,{signal});
    sync();
    // Start het openvouwen pas als alle veerlagen zijn gedecodeerd.
    Promise.allSettled(['plume-outer','plume-inner','plume-mantle','plume-shoulder','amor'].map(name=>{
      const img=new Image();
      img.src=asset(name);
      return img.decode();
    })).then(()=>{loaded=true;sync()});
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      hero.classList.remove('av-still');
      for(const node of roots)node.remove();
    },{once:true});
  };
})();
