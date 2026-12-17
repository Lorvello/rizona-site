// De porseleinen schaal, paasornamenten en bewegende haas delen één horizon.
(() => {
  const registry = window.HorizonDecor ||= {};
  const ears = `<svg class="hpe-ears" viewBox="0 0 60 70" aria-hidden="true">
     <path d="M17 69C11 55 -4 12 7 6S30 25 27 67M30 67C31 42 39 3 52 4S54 47 39 68" fill="#ffead5"/>
     <path d="M21 63Q0 3 15 21Q23 34 21 63M34 64Q41 15 50 14Q57 15 34 64" fill="#e79479"/>
  </svg>`;
  const rim = 'M29 59l3 -4 2 4 4 -2 4 6 4 -4 5 3 5 -5 5 4 4 -5 3 2 3 -3';
  const egg = `<svg class="hpe-shell" viewBox="0 0 100 100" aria-hidden="true">
   <defs>
    <linearGradient id="hpe-gold">
     <stop stop-color="#bf672c"/><stop offset=".18" stop-color="#fff5c3"/><stop offset=".34" stop-color="#e6a976"/><stop offset=".64" stop-color="#94532c"/><stop offset=".89" stop-color="#f8c285"/><stop offset="1" stop-color="#63301d"/>
    </linearGradient>
    <radialGradient id="hpe-glaze" gradientUnits="userSpaceOnUse" cx="40" cy="39" r="44">
      <stop stop-color="#fffcf4"/><stop offset=".4" stop-color="#eaddcf"/><stop offset=".69" stop-color="#d5b9ab"/><stop offset=".91" stop-color="#915848"/><stop offset=".99" stop-color="#ffb16d"/>
    </radialGradient>
    <linearGradient id="hpe-jade">
     <stop stop-color="#477264"/><stop offset=".2" stop-color="#bae5d2"/><stop offset=".53" stop-color="#759a89"/><stop offset=".9" stop-color="#304845"/><stop offset="1" stop-color="#926151"/>
    </linearGradient>
    <path id="hpe-egg" d="M29 59C29 41 39 24 50 24S71 39 71 55C71 73 62 81 50 81S29 73 29 59Z"/>
    <clipPath id="hpe-cup"><path d="${rim}V85H29Z"/></clipPath>
    <clipPath id="hpe-cap"><path d="${rim}V20H29Z"/></clipPath>
    <clipPath id="hpe-edge"><use href="#hpe-egg"/></clipPath>
    <g id="hpe-enamel" clip-path="url(#hpe-edge)">
     <use href="#hpe-egg" fill="url(#hpe-glaze)"/>
     <g fill="none" stroke="url(#hpe-gold)" stroke-width=".65">
      <path d="M26 37Q50 45 74 37M26 44Q50 53 74 44M26 61Q50 74 74 61M26 69Q50 82 74 69"/>
      <path d="M26 39Q50 47 74 39M26 64Q50 77 74 64" stroke-width=".3"/>
      <path d="M27 67Q50 79 73 67" stroke="url(#hpe-jade)" stroke-width="3.6"/>
      <path d="M26 65Q50 78 74 65M26 69Q50 81 74 69"/>
      <path d="M26 41Q50 50 74 41" stroke="url(#hpe-jade)" stroke-width="3.5"/>
      <path d="M26 41Q50 50 74 41M27 67Q50 79 73 67" stroke="#fff4dd" stroke-dasharray=".1 3.2" stroke-width=".95"/>
      <path d="M28 52Q50 61 72 52" stroke-width=".9" stroke-dasharray=".2 3.5"/>
     </g>
    </g>
   </defs>
   <g clip-path="url(#hpe-cup)"><use href="#hpe-enamel"/></g>
   <path d="${rim}" stroke="url(#hpe-gold)" stroke-width="1" fill="none"/>
   <g class="hpe-lid">
    <g clip-path="url(#hpe-cap)"><use href="#hpe-enamel"/></g>
    <path class="hpe-fracture" d="${rim}" fill="none" stroke="#a95427" stroke-width=".55" pathLength="1"/>
   </g>
  </svg>`;

  // Detailtekening uit de oorspronkelijke Rizona-site, aangepast aan de nieuwe kleuren.
  const hare = `
<svg class="hpe-hare" viewBox="0 0 120 100" aria-hidden="true"><defs>
      <radialGradient id="hpe-vacht" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#f3ece2"/><stop offset="1" stop-color="#cfc2b1"/></radialGradient>
      <linearGradient id="hpe-mand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c58a4a"/><stop offset="1" stop-color="#7a4a1f"/></linearGradient>
</defs>
            <g class="hpe-oor-a"><path d="M42 33C44 18 52 6 60 4 65 3 66 9 62 16 58 23 52 30 48 35Z" fill="#ddd1c2"/><path d="M45 31C47 20 53 11 58 9 61 8 61 12 59 16 56 21 51 28 48 33Z" fill="#e7a7b6" fill-opacity="0.7"/></g>
            <circle cx="100" cy="63" r="8" fill="url(#hpe-vacht)"/>
            <g class="hpe-achterpoot"><path d="M60 91C64 87 86 87 92 90 95 92 93 95.5 88 95.5H62C58 95.5 57 93 60 91Z" fill="#efe7dc"/><path d="M88 92.5 91 93.5M85 92.8 87.6 94" stroke="#bfb09c" stroke-width="0.7" stroke-linecap="round"/></g>
            <path d="M44 70C42 55 52 44 68 43 86 42 102 52 104 68 105 82 95 91 80 92H56C49 92 45 84 44 70Z" fill="url(#hpe-vacht)"/><path d="M73 60C85 55 98 63 98 77" stroke="#bfb09c" stroke-opacity="0.55" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="51" cy="69" rx="7" ry="11" fill="#fff" fill-opacity="0.35"/>
            <g class="hpe-voorpoot"><path d="M46 74C44 82 42 90 40 93 39 95.5 44 96.5 47.5 95.3 50 92 51 84 52.5 76Z" fill="#f4ede3"/></g>
            <g class="hpe-mand"><path d="M65 44C66 31 88 29 91 43" stroke="#8a5a2b" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="72" cy="42.5" rx="3.6" ry="4.6" fill="#e6a98a" transform="rotate(-14 72 42.5)"/><ellipse cx="79" cy="40.5" rx="3.6" ry="4.6" fill="#9ecab9"/><ellipse cx="85.5" cy="42.5" rx="3.6" ry="4.6" fill="#ffe8c8" transform="rotate(14 85.5 42.5)"/><path d="M72.6 39.6 71 41.4 72.8 42.6 71.2 44.3M78.2 38.6H80.4M78 41H80.6M77.9 43.4H80.5" stroke="#fff" stroke-opacity="0.85" stroke-width="0.7" fill="none"/><path d="M64 45H92L88.5 55C84 58.5 72 58.5 67.5 55Z" fill="url(#hpe-mand)"/><path d="M65.2 48.4H90.8M66.4 51.7H89.6M70 45.2 71.2 56.6M75 45.2 75.6 57.6M80 45.2V57.8M85 45.2 84.4 57.4" stroke="#5a3412" stroke-opacity="0.45" stroke-width="0.7"/><path d="M64 45H92" stroke="#e0a868" stroke-width="1.3" stroke-linecap="round"/></g>
            <path d="M24 38C28 28 40 25 48 30 55 35 56 46 51 53 46 60 35 62 27 59 20 57 16 51 17 46 18 42 21 40 24 38Z" fill="url(#hpe-vacht)"/>
            <g class="hpe-oor-b"><path d="M40 31C40 15 46 3 53 2 58 2 59 8 56 16 53 24 49 31 46 35Z" fill="url(#hpe-vacht)"/><path d="M44 30C44 18 48 8 52 7 55 7 55 11 53 16 51 22 48 28 46.5 32Z" fill="#d7967b"/></g>
            <circle cx="29.5" cy="52" r="3.6" fill="#f5a9bb" fill-opacity="0.38"/><ellipse cx="34" cy="42" rx="2.8" ry="3.3" fill="#2a1d1a"/><circle cx="33" cy="40.8" r="1.05" fill="#fff"/><path d="M18.4 45.4C19.4 44.5 21.5 44.7 21.8 45.9 21.6 47.3 19.6 47.7 18.6 46.8Z" fill="#ee8fa6"/><path d="M20.2 47.4C20.6 49.4 22.6 50 24.2 49" stroke="#b98a90" stroke-width="0.6" fill="none" stroke-linecap="round"/><path d="M22 47.6 10.5 45.6M22.2 48.8 11.5 51.6M23 46.8 14 41.8" stroke="#fff" stroke-opacity="0.55" stroke-width="0.45"/>
  </svg>`;

  const pendants = `<svg class="hpe-pendants" viewBox="0 0 220 104" aria-hidden="true">
   <defs>
    <radialGradient id="hpe-shine" cx=".28" cy=".2" r=".82">
     <stop stop-color="#fff" stop-opacity=".85"/><stop offset=".48" stop-color="#fff3db" stop-opacity=".03"/>
     <stop offset=".9" stop-color="#241415" stop-opacity=".61"/><stop offset="1" stop-color="#f8a768" stop-opacity=".35"/>
    </radialGradient>
    <g id="hpe-gem" fill="currentColor">
     <circle cy="-2" r="2" fill="none" stroke="#f4b474" stroke-width="1"/>
     <path id="hpe-gem-shape" d="M0 0C11 0 20 34 0 34S-11 0 0 0"/>
     <path d="M-11 15Q0 21 11 15M-11 23Q0 29 11 23" stroke="#fff4cc" stroke-width="1"/>
     <path d="M-11 19Q0 25 11 19" stroke="#f8fcf2" stroke-width="2.6" stroke-dasharray=".1 4"/>
     <use href="#hpe-gem-shape" fill="url(#hpe-shine)" style="fill:url(#hpe-shine)"/>
    </g>
   </defs>
   ${[[22,26,'#98c9b0'],[105,61,'#f1ae72'],[185,36,'#e7bfbc']].map(([x,y,color],i)=>`
     <g transform="translate(${x} 0)">
      <g class="hpe-swing" style="--s:${3.5+i*.47}s;--lag:${-i*2.9}s">
       <path d="M0 0V${y-4}" stroke="#e9ac7e" stroke-width=".8" opacity=".8"/>
       <circle cy="${(y*.54).toFixed(2)}" r="1.8" fill="#ffdaab"/>
       <use y="${y}" href="#hpe-gem" color="${color}"/>
      </g>
     </g>`).join('')}
   <path d="M61 0V34M147 0V22" stroke="#d49263" stroke-width=".6"/>
   <path d="M61 31L64 37L61 43L58 37ZM147 18L150 24L147 30L144 24Z" fill="#ffbc83"/>
  </svg>`;

  function petals() {
    return Array.from({length:15}, (_,i) => {
      const x=52+(i*29)%50;
      return `<i class="hpe-petal" style="left:${x}%;--size:${4+i%6}px;--drop:${12+i%7}s;--lag:-${(i*.89).toFixed(2)}s;--drift:${-3-i%4}vw"></i>`;
    }).join('');
  }

  // De haas landt telkens op de kromming van de oorspronkelijke foto.
  function journey(bunny, hero, signal) {
    const photo=hero.querySelector('.hero-earth');
    if (!photo) return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const part=key=>bunny.querySelector('.hpe-'+key);
    const back=part('achterpoot'), front=part('voorpoot'), ear=part('oor-b'), other=part('oor-a'), basket=part('mand');
    let active=false, frame=0, timer=0, last=0, time=0;
    function tick(now) {
      frame=0;
      time+=Math.min(.08,(now-last)/1000);
      last=now;
      const small=hero.clientWidth<=760;
      const jumps=small?8:10;
      const step=.51;
      const t=time/step;
      if(t>=jumps) {
        bunny.style.opacity='0';
        time=0; start(19500);
        return;
      }
      const f=photo.getBoundingClientRect(), l=hero.getBoundingClientRect();
      const width=bunny.clientWidth || 60;
      const u=Math.min(1,(t%1)/.8), leap=4*u*(1-u), land=Math.max(0,5*(t%1-.8));
      const phase=(Math.floor(t)+u)/jumps;
      const x=l.width+width-(small?l.width+width*2:l.width*.49+width)*phase;
      const k=f.width/1536, dx=(x+l.left-f.left)/k-760;
      const drop=Math.sqrt(Math.max(1,2882**2-dx**2));
      const y=f.top-l.top+(3370-drop)*k;
      const stretch=Math.sin(land*Math.PI);
      const tilt=(Math.atan(dx/drop)+.18*leap*(u*2-1));
      bunny.style.opacity=String(Math.min(1,(1-phase)*6));
      bunny.style.transform=`translate3d(${x-width/2}px,${y-width*(.79+.33*leap)}px,0) rotate(${tilt}rad) scaleY(${1-.08*stretch})`;
      back.setAttribute('transform',`rotate(${-35*leap*(1-u)} 84 80)`);
      front.setAttribute('transform',`rotate(${30*leap*u} 49 76)`);
      const flick=leap*15-stretch*6;
      ear.setAttribute('transform',`rotate(${flick} 44 33)`);
      other.setAttribute('transform',`rotate(${.65*flick} 47 34)`);
      basket.setAttribute('transform',`translate(0 ${-leap*1.8})`);
      frame=requestAnimationFrame(tick);
    }
    function stop(){clearTimeout(timer);cancelAnimationFrame(frame);bunny.style.opacity='0'}
    function start(delay=4000){
      stop();
      if(!active||document.hidden||reduce.matches||signal.aborted)return;
      timer=setTimeout(()=>{last=performance.now();frame=requestAnimationFrame(tick)},delay);
    }
    const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting; start()});
    observer.observe(hero);
    reduce.addEventListener('change',()=>start(),{signal});
    document.addEventListener('visibilitychange',()=>start(),{signal});
    signal.addEventListener('abort',()=>{observer.disconnect();stop()},{once:true});
  }
  registry.pasen = ({orb,hero,mark,layer,signal}) => {
    if(signal.aborted)return;
    mark.classList.add('hpe-mark');
    mark.insertAdjacentHTML('beforeend',ears);
    orb.classList.add('hpe-orb');
    orb.insertAdjacentHTML('beforeend',egg);
    layer.innerHTML=pendants+'<div class="hpe-bloom">'+petals()+'</div>'+hare;
    journey(layer.querySelector('.hpe-hare'),hero,signal);
    signal.addEventListener('abort',()=>{
      mark.classList.remove('hpe-mark');
      mark.querySelector('.hpe-ears')?.remove();
      orb.classList.remove('hpe-orb');
      orb.querySelector('.hpe-shell')?.remove();
      layer.replaceChildren();
    },{once:true});
  };
})();
