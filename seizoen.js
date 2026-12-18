/* De kalender volgt de dag in Nederland, ook als de bezoeker in het buitenland is.
   Voorbeeldlinks gelden alleen voor dit bezoek: ?seizoen=geen en ?datum=2027-01-03. */
(() => {
  'use strict';
  const clock = new Intl.DateTimeFormat('nl-NL', {
    timeZone:'Europe/Amsterdam', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'
  });
  const DAY = 86400000;
  const themes = new Map([
    ['kerst','winter'], ['nieuwjaar','nieuwjaar'], ['pasen','pasen'], ['koningsdag','koningsdag'],
    ['valentijn','valentijn'], ['bevrijdingsdag','bevrijdingsdag'], ['hemelvaart','hemelvaart'],
    ['pinksteren','pinksteren'], ['halloween','halloween'], ['ondernemer','ondernemer'], ['sinterklaas','sinterklaas']
  ]);
  function dutchTime(instant) {
    const parts = {};
    for (const {type,value} of clock.formatToParts(instant)) {
      if (type !== 'literal') parts[type] = Number(value);
    }
    return parts;
  }

  // Eerste paasdag volgens Meeus/Jones/Butcher, met UTC als kalender zonder zomertijdsprongen.
  function easter(year) {
    const a=year%19, b=Math.floor(year/100), c=year%100, d=Math.floor(b/4), e=b%4;
    const f=Math.floor((b+8)/25), g=Math.floor((b-f+1)/3), h=(19*a+b-d-g+15)%30;
    const i=Math.floor(c/4), k=c%4, l=(32+2*e+2*i-h-k)%7, m=Math.floor((a+11*h+22*l)/451);
    const n=h+l-7*m+114;
    return Date.UTC(year,Math.floor(n/31)-1,(n%31)+1);
  }

  function themeFor({year,month,day}) {
    if (month===12 && day===5) return 'sinterklaas';
    if (month===12) return 'kerst';
    if (month===1 && day<=6) return 'nieuwjaar';
    if (month===2 && day===14) return 'valentijn';
    if (month===10 && day===31) return 'halloween';
    if (month===5 && day===4) return 'geen';
    if (month===5 && day===5) return 'bevrijdingsdag';
    const date=Date.UTC(year,month-1,day);
    if (month===11 && day>=15 && day<=21 && new Date(date).getUTCDay()===5) return 'ondernemer';
    if (month<3 || month>6) return 'geen';
    const sunday=easter(year);
    if (date===sunday+39*DAY) return 'hemelvaart';
    if (date===sunday+49*DAY || date===sunday+50*DAY) return 'pinksteren';
    if (date>=sunday-7*DAY && date<=sunday+DAY) return 'pasen';
    const april27=Date.UTC(year,3,27);
    const kingsDay=april27-(new Date(april27).getUTCDay()===0 ? DAY : 0);
    if (date>=kingsDay-7*DAY && date<=kingsDay) return 'koningsdag';
    return 'geen';
  }

  function previewDate(input) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input)) return null;
    const [year,month,day]=input.split('-').map(Number);
    const date=new Date(Date.UTC(year,month-1,day));
    return date.toISOString().slice(0,10)===input ? {year,month,day} : null;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports={dutchTime,themeFor,previewDate,easter};
    return;
  }

  const params=new URLSearchParams(location.search);
  const forced=params.get('seizoen');
  const simulated=previewDate(params.get('datum'));
  const root=document.documentElement;
  const hero=document.querySelector('.hero');
  const orb=document.querySelector('#hero-orb');
  const bar=document.querySelector('#bar');
  const mark=bar.querySelector('.mark-wrap');
  const kicker=hero.querySelector('.hero-kicker');
  const greeting=kicker.cloneNode(true);
  greeting.classList.add('feest-groet');
  const footer=document.createElement('p');
  footer.className='feest-wens';
  // Eén bediening onder de feestwens. De animatie zelf bepaalt wanneer herhalen kan.
  const control=document.createElement('button');
  control.type='button';
  control.className='feest-bediening';
  control.hidden=true;
  const labels={
    pause:['Animatie pauzeren','Pause animation'],
    resume:['Animatie hervatten','Resume animation'],
    replay:['Animatie opnieuw afspelen','Replay animation']
  };
  function labelControl() {
    control.textContent=labels[control.dataset.action]?.[root.lang==='en' ? 1 : 0] || '';
  }
  function updateControl(action) {
    if (action===control.dataset.action) return;
    const paused=action==='resume';
    if (paused!==(control.dataset.action==='resume')) window.pauseFlux?.(paused);
    control.dataset.action=action;
    control.hidden=!action;
    labelControl();
  }
  control.addEventListener('click',()=>{
    if (control.dataset.action!=='replay') return;
    // Geef de eerste beelden pas vrij als de bezoeker ze ook kan zien.
    window.scrollTo({top:0,behavior:'instant'});
    hero.tabIndex=-1;
    hero.focus({preventScroll:true});
  });
  const registry=window.HorizonDecor=Object.create(null);
  let current, active, timer, year;

  function translate() {
    if (!active) return;
    const en=root.lang==='en';
    const wishes={
      valentijn: en ? ["Happy Valentine’s Day","Made with love at Rizona."] : ['Fijne Valentijnsdag','Met liefde gemaakt door Rizona.'],
      bevrijdingsdag: en ? ['Celebrating freedom','Happy Liberation Day.'] : ['Vandaag vieren we vrijheid','Fijne Bevrijdingsdag.'],
      hemelvaart: en ? ['Happy Ascension Day','Enjoy Ascension Day.'] : ['Fijne Hemelvaartsdag','Geniet van Hemelvaartsdag.'],
      pinksteren: en ? ['Happy Pentecost','Enjoy the long weekend.'] : ['Fijne pinksterdagen','Geniet van het lange weekend.'],
      halloween: ['Happy Halloween',en ? 'Happy Halloween from Rizona.' : 'Happy Halloween van Rizona.'],
      ondernemer: en ? ['Entrepreneurs’ Day','Here’s to everyone building a business.'] : ['Dag van de Ondernemer','Voor iedereen die bouwt aan een eigen bedrijf.'],
      sinterklaas: en ? ['Happy Sinterklaas','Enjoy Sinterklaas evening.'] : ['Fijne pakjesavond','Fijne Sinterklaas van Rizona.'],
      kerst: en ? ['Happy holidays from Rizona','Happy holidays and all the best for '+(year+1)+'.']
                : ['Fijne feestdagen van Rizona','Fijne feestdagen en een mooi '+(year+1)+'.'],
      nieuwjaar: en ? ['Happy New Year from Rizona','Wishing you a happy and healthy '+year+'.']
                    : ['Gelukkig nieuwjaar van Rizona','Een gelukkig en gezond '+year+'.'],
      pasen: en ? ['Happy Easter from Rizona','Happy Easter.'] : ['Vrolijk Pasen van Rizona','Fijne paasdagen.'],
      koningsdag: en ? ["Happy King's Day from Rizona","Happy King's Day."] : ['Fijne Koningsdag van Rizona','Fijne Koningsdag.']
    };
    greeting.lastChild.textContent=wishes[current][0];
    footer.textContent=wishes[current][1];
    labelControl();
  }

  function apply(kind) {
    active?.abort();
    active=null;
    current=kind;
    delete root.dataset.seizoen;
    if (!themes.has(kind)) return;
    active=new AbortController();
    const {signal}=active;
    const group=themes.get(kind);
    const layer=document.createElement('div');
    layer.className='feest-laag';
    layer.setAttribute('aria-hidden','true');
    orb.before(layer);
    kicker.hidden=true;
    kicker.after(greeting);
    document.querySelector('.foot-brand').append(footer,control);
    root.dataset.seizoen=kind;
    translate();

    // Alleen het actieve ontwerp ophalen, en pas starten zodra beide bestanden klaar zijn.
    const style=document.createElement('link');
    style.rel='stylesheet';
    const version='86';
    style.href='./feest/'+group+'/style.css?v='+version;
    const script=document.createElement('script');
    script.src='./feest/'+group+'/decor.js?v='+version;
    signal.addEventListener('abort',()=>{
      updateControl('');
      control.remove();layer.remove();greeting.remove();footer.remove();kicker.hidden=false;
      style.remove();script.remove();
    },{once:true});
    const load=node=>new Promise((resolve,reject)=>{
      node.onload=resolve;
      node.onerror=()=>reject(new Error('Feestdecoratie kon niet worden geladen'));
      document.head.append(node);
    });
    Promise.all([load(style),load(script)]).then(()=>{
      if (signal.aborted) return;
      registry[group]({
        kind, root, hero, orb, bar, mark, layer, signal, control,
        setAction(action) { if (!signal.aborted) updateControl(action); }
      });
    }).catch(error=>{
      if (!signal.aborted) {
        console.warn('[Horizon]',error);
        apply('geen');
      }
    });
  }

  function sync() {
    clearTimeout(timer);
    const now=new Date();
    const local=dutchTime(now);
    const date=simulated || local;
    const kind=themes.has(forced)||forced==='geen' ? forced : themeFor(date);
    year=date.year;
    if (kind!==current) apply(kind);
    else translate();
    // Herbereken ook rond de overgang naar zomer- en wintertijd en na slaapstand.
    const elapsed=((local.hour*60+local.minute)*60+local.second)*1000+now.getMilliseconds();
    timer=setTimeout(sync,Math.min(1800000,DAY-elapsed+50));
  }
  new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  window.addEventListener('pageshow',sync);
  sync();
})();
