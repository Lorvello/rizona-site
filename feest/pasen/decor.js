/* Pasen | Rizona Studio. De echte Flux en haar eigen renderlus blijven in de hero staan. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const clamp = t => Math.max(0, Math.min(t, 1));
  function ramp(a, b, t) {
    const u = clamp((t-a)/(b-a));
    return u*u*(3-2*u);
  }
  // Vooraanzicht van de snede van beide Blender-modellen. Dezelfde maat als de straal van het ei.
  const outline = new Path2D('M0 -1.33 C.586 -1.33 1.016 -.452 1.014 .21 C1.014 .93 .588 1.33 0 1.33 C-.588 1.33 -1.014 .93 -1.014 .21 C-1.016 -.452 -.586 -1.33 0 -1.33');
  const cut = [[-1.002,.016],[-1.001,.218],[-.946,-.061],[-.942,.177],[-.886,-.007],[-.814,.236],[-.737,.008],[-.591,.209],[-.497,.024],[-.377,.242],[-.221,-.088],[-.146,.177],[0,-.021],[.097,.173],[.222,-.065],[.422,.239],[.531,-.025],[.59,.289],[.7,.031],[.815,.118],[.881,-.027],[.933,.249],[.965,.047],[1,.239],[1.001,.009]];
  const splits = [
    [cut[12], [.045,-.104],[.024,-.152],[.108,-.265],[.124,-.346]],
    [cut[11], [-.137,.25],[-.171,.28],[-.134,.361]],
    [cut[15], [.445,.29],[.422,.363],[.45,.415]],
    [cut[8], [-.471,-.063],[-.542,-.13],[-.535,-.198]],
    [cut[17], [.651,.317],[.695,.435]]
  ];
  const hatch = 2.26, end = 4.6;
  function trace(g, points, part, width, hot) {
    if (part <= 0) return;
    g.beginPath();
    g.moveTo(...points[0]);
    const tip = clamp(part)*(points.length-1);
    for (let i=0; i<tip; i++) {
      const [x,y]=points[i], [u,v]=points[i+1];
      const s=Math.min(1,tip-i);
      g.lineTo(x+(u-x)*s, y+(v-y)*s);
    }
    g.lineWidth = width*1.85;
    g.strokeStyle = '#6f360f';
    g.stroke();
    g.lineWidth = width;
    g.strokeStyle = hot>.12 ? '#fff1aa' : '#f7be78';
    g.shadowColor = '#ff8b20';
    g.shadowBlur = hot*17;
    g.stroke();
    g.shadowBlur = 0;
  }
  function shell(g, whole, pair, t) {
    g.save();
    const d = t-hatch;
    if (d<0) {
      // Twee tikken van binnenuit. Bij de tweede opent de haarscheur zich verder.
      const tremor = (start,len) => {
        const f=clamp((t-start)/len);
        return Math.sin(f*12.566)*Math.sin(f*Math.PI);
      };
      g.translate(0, -.076*Math.sin(t*2.78));
      g.rotate(-.048*Math.sin(t*2.78)+.068*tremor(.52,.46)-.096*tremor(1.37,.55)+.028*tremor(1.98,.28));
      const size=.82+.18*ramp(0,.37,t);
      g.scale(size,size);
      g.globalAlpha = ramp(0,.22,t);
      g.drawImage(whole,-1.08,-1.44,2.16,2.88);
      const hot = ramp(1.42,2.17,t);
      const open = .21*ramp(.82,1.08,t)+.81*ramp(1.32,2.01,t);
      if (open>0) {
        g.lineJoin='round';
        g.lineCap='round';
        g.save();
        g.clip(outline);
        for (const [i,path] of splits.entries())
          trace(g,path,(open-[.05,.14,.3,.38,.53][i])*4,.006+.006*hot,hot);
        trace(g,cut.slice(0,13).reverse(),open,.013+.017*hot,hot);
        trace(g,cut.slice(12),open*1.12,.013+.017*hot,hot);
        g.restore();
      }
    } else {
      // De helft van elk filmbeeld is één holle schaal. Het draaien in de diepte
      // is voorgerenderd, horizontale snelheid en valbeweging volgen hier de klok.
      for (let side=0; side<2; side++) {
        const lower=side===1, f=d/(lower ? 1.19 : 1.38);
        if (f>=1) continue;
        const frame=Math.min(23, Math.floor(f*24));
        const x=lower ? -1.87*f : 1.28*f;
        const y=lower ? .713+1.91*f+2.42*f*f : -.621-4.85*f+4.22*f*f;
        g.save();
        g.translate(x,y);
        g.rotate((lower ? -1.51 : 1.65)*f);
        const size=1-(lower ? .32 : .45)*f*f;
        g.scale(size,size);
        g.globalAlpha = 1-ramp(lower ? .46 : .5,1,f);
        g.drawImage(pair, (frame%4)*560+side*280, Math.floor(frame/4)*280,280,280,-1.4,-1.4,2.8,2.8);
        // Het warme licht komt vanuit de opening en valt weg met de afstand.
        // Alleen de al getekende keramiek vangt licht op. Flux blijft onaangeroerd.
        g.globalCompositeOperation='source-atop';
        g.translate(0,(lower ? -.68 : .78)*(1-.37*f));
        g.scale(1,.17+1.17*f);
        const light=g.createRadialGradient(-.08,0,.03,0,0,1.04);
        light.addColorStop(0,'#fff6b8eb');
        light.addColorStop(.37,'#ffb34182');
        light.addColorStop(.72,'#b535100f');
        light.addColorStop(1,'#b5351000');
        g.globalAlpha*=1-ramp(.34,.88,f);
        g.fillStyle=light;
        g.fillRect(-1.04,-1.04,2.08,2.08);
        g.restore();
      }
    }
    g.restore();
  }

  // Losse splinters van het glazuur en goudstof. Snelheid en gewicht verschillen per deeltje.
  function sparks(g, age) {
    if (age<0 || age>2.31) return;
    for (let i=0; i<70; i++) {
      const sign = i%2===0 ? -1 : 1;
      const chip=i<9;
      const u=age/(chip ? .86+.17*(i%4) : 1.14+.16*(i%8));
      if (u>1) continue;
      const k=Math.cos(i*44.17);
      const x=sign*((i%5)*.136+(.94+.31*Math.cos(i*1.2))*2.2*(1-(1-u)**1.64));
      const y=.089*Math.sin(i*7)+u*(-1.56+k*2.78)+(chip?4.7:2.86)*u*u;
      const size=(chip ? .068 : .018)*(1+.46*Math.cos(i*3.86))*(1-.44*u);
      g.save();
      g.globalAlpha=ramp(0,.063,u)*(1-ramp(.38,.96,u));
      g.translate(x,y);
      g.rotate(k*9*u+i);
      if (chip) {
        const turn=Math.cos(i+u*10);
        g.scale(size,size*turn);
        g.beginPath();
        g.moveTo(-.92,-.9);g.lineTo(.16,-.48);g.lineTo(1,-.72);g.lineTo(.27,1.32);
        g.closePath();
        const glaze=g.createLinearGradient(-.6,.6,.85,-.45);
        glaze.addColorStop(0,turn>0 ? '#227767' : '#cc7342');
        glaze.addColorStop(.6,turn>0 ? '#89e6d5' : '#ffdc9c');
        glaze.addColorStop(1,'#fff5cf');
        g.fillStyle=glaze;
        g.fill();
        g.strokeStyle='#fff0c1';g.lineWidth=.19;g.stroke();
      } else {
        g.fillStyle=i%3===0 ? '#fffce9' : '#ffd783';
        g.beginPath();g.arc(0,0,size,0,Math.PI*2);g.fill();
        if (i%4===0) {
          g.globalAlpha*=.25;
          g.beginPath();g.arc(0,0,2.55*size,0,Math.PI*2);g.fill();
        }
      }
      g.restore();
    }
  }

  function display(parent,cls,tag='span') {
    const el=document.createElement(tag);
    el.setAttribute('aria-hidden','true');
    el.className='pe-'+cls;
    parent.append(el);
    return el;
  }
  function branches(layer) {
    const sky=display(layer,'sky','div');
    // De hangers zitten achter de levende takken, met de draad onder de schors.
    const tree=display(sky,'tree','div');
    display(tree,'drop pe-rose');
    display(tree,'drop pe-mint');
    const nest=display(sky,'nest','div');
    display(nest,'drop pe-cream');
    display(nest,'drop pe-hare');
    for(let i=0;i<24;i++) {
      const mote=display(sky,'pollen','i');
      mote.style.cssText='left:'+((i*37+7)%100)+'%;top:'+(10+(i*29%37))+
        '%;--pe-delay:'+((i*271)%1250)+'ms;--pe-d:'+(2+i%4)+'px';
    }
    return sky;
  }

  window.HorizonDecor.pasen = ({kind,orb,mark,layer,signal,control,setAction}) => {
    if (signal.aborted || kind!=='pasen') return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    mark.classList.add('pe-mark');
    const ears=display(mark,'ears');
    const sky=branches(layer);
    const whole=new Image(),pair=new Image();
    let state='idle', canvas, g, tick=0, last=0, elapsed=0, onScreen=false;
    const measure=()=>{
      if (!canvas) return;
      const size=Math.max(1,Math.min(1160,Math.round(orb.clientWidth*1.86*Math.min(2,devicePixelRatio))));
      if (canvas.width!==size) {
        canvas.width=canvas.height=size;
        paint();
      }
    };
    const resize=new ResizeObserver(measure);
    function paint() {
      const n=canvas.width, radius=n*.254/1.86;
      g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,n,n);
      g.setTransform(radius,0,0,radius,n/2,n/2);
      shell(g,whole,pair,elapsed);
      sparks(g,elapsed-hatch+.015);
      const d=elapsed-hatch;
      const exit=ramp(0,.57,d);
      const arc=ramp(0,.69,d)-ramp(.69,1.49,d);
      orb.style.setProperty('--pe-size',.39+.61*exit+.044*arc);
      orb.style.setProperty('--pe-lift', (2*(1-exit)-6*arc)+'%');
    }
    function clear() {
      cancelAnimationFrame(tick);
      tick=last=0;
      resize.disconnect();
      canvas?.remove();
      canvas=g=null;
      orb.classList.remove('pe-birth');
      orb.style.removeProperty('--pe-size');
      orb.style.removeProperty('--pe-lift');
      sky.classList.remove('pe-playing','pe-hold');
    }
    function advance(now) {
      tick=0;
      if(last)elapsed+=Math.min(.075,(now-last)/1000);
      last=now;
      if(elapsed>=end) {
        clear();
        state='done';
        setAction('replay');
        return;
      }
      paint();
      tick=requestAnimationFrame(advance);
    }
    function sync(){
      cancelAnimationFrame(tick);
      tick=last=0;
      if(signal.aborted)return;
      if (reduce.matches) {
        clear();
        state='done';
        setAction('');
        return;
      }
      if(state==='done' && !(pair.naturalWidth && whole.naturalWidth))state='idle';
      if(state==='idle' && onScreen && !document.hidden) {
        state='loading';
        whole.src=new URL('ei.webp',base);
        pair.src=new URL('schaal.webp',base);
        Promise.all([whole.decode(),pair.decode()]).then(()=>{
          if(!signal.aborted && state==='loading' && !reduce.matches) start();
        }).catch(()=>{state='error';setAction('')});
      }
      setAction(({playing:'pause', paused:'resume', done:'replay'})[state] || '');
      const run=state==='playing' && onScreen && !document.hidden;
      sky.classList.toggle('pe-hold',!run);
      if(run)tick=requestAnimationFrame(advance);
    }
    function start() {
      clear();
      elapsed=0;
      canvas=display(orb,'shell','canvas');
      g=canvas.getContext('2d');
      if(!g) {clear();state='error';setAction('');return}
      orb.classList.add('pe-birth');
      sky.classList.add('pe-playing');
      state='playing';
      resize.observe(orb);
      measure();
      sync();
    }
    const observer=new IntersectionObserver(([entry])=>{
      onScreen=entry.isIntersecting;
      sync();
    });
    observer.observe(orb);
    control.addEventListener('click',()=>{
      if (reduce.matches) return;
      if(state==='done')return start();
      state=state==='playing' ? 'paused' : 'playing';
      sync();
    },{signal});
    document.addEventListener('visibilitychange',sync,{signal});
    reduce.addEventListener('change',sync,{signal});
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      clear();
      mark.classList.remove('pe-mark');
      ears.remove();sky.remove();
    },{once:true});
  };
})();
