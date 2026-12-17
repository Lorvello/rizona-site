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
  const hat = () => svg("hw-hat","0 0 52 42", `
    <defs>
      <linearGradient id="hw-cloth" x2=".75" y2="1">
        <stop stop-color="#ff7960"/><stop offset=".34" stop-color="#cf392a"/><stop offset=".83" stop-color="#851a1a"/><stop offset="1" stop-color="#50151a"/>
      </linearGradient>
      <linearGradient id="hw-fur" x2="0" y2="1">
        <stop stop-color="#fff"/><stop offset=".6" stop-color="#fff6e2"/><stop offset="1" stop-color="#cebca7"/>
      </linearGradient>
    </defs>
    <path d="M5 22C2 4 25-2 36 7Q47 15 49 34H14Q14 24 20 15Q9 11 5 22" fill="url(#hw-cloth)"/>
    <path d="M6 17Q12 8 21 12L19 17Q9 13 6 22" fill="#6a1313"/>
    <path d="M20 21Q26 10 16 8Q28 9 20 21" fill="#7f1614"/>
    <path d="M12 9Q22 1 32 8" stroke="#ff9e7b" stroke-width="1.25" opacity=".8"/>
    <g fill="url(#hw-fur)">
      <path d="M14 30Q31 26 48 30Q53 31 51 37Q50 41 45 40Q30 38 14 40Q9 40 9 35Q9 30 14 30"/>
      <circle cx="6" cy="23" r="6"/>
    </g>`);

  // The actual Flux core sits at 50%, with its upper rim at ~32.5% of the canvas.
  const bow = () => svg("hw-bow","0 0 120 68",`
    <defs>
      <linearGradient id="hw-brass">
        <stop stop-color="#6f3a19"/><stop offset=".18" stop-color="#efac66"/>
        <stop offset=".35" stop-color="#fff4cc"/><stop offset=".66" stop-color="#dc8a42"/>
        <stop offset=".87" stop-color="#914815"/><stop offset="1" stop-color="#ffcc86"/>
      </linearGradient>
      <linearGradient id="hw-satin" x1="0" y1="0" x2=".3" y2="1">
        <stop stop-color="#ff8f5d"/><stop offset=".18" stop-color="#e44826"/>
        <stop offset=".55" stop-color="#a42017"/><stop offset=".76" stop-color="#751814"/>
        <stop offset=".92" stop-color="#d4462a"/><stop offset="1" stop-color="#ff8956"/>
      </linearGradient>
      <g id="hw-half">
        <path d="M60 26C41 29 38 53 12 51L19 43L12 37C31 42 39 22 58 22Z" fill="url(#hw-satin)"/>
        <path d="M59 20Q20-11 14 8C8 24 5 34 21 33Q38 32 59 25Z" fill="url(#hw-satin)"/>
        <path d="M52 25Q13 17 15 27Q17 35 52 25" fill="#510f11"/>
        <path d="M55 20Q24-3 17 5M36 21L53 24" stroke="#ffc38b" opacity=".63" stroke-width="1"/>
      </g>
    </defs>
    <path d="M46 63L49 42Q60 39 71 42L74 63Q60 59 46 63Z" fill="url(#hw-brass)"/>
    <path d="M50 47L48 60M54 46L53 59M58 46V59M62 46V59M66 46L67 59M70 47L72 60" stroke="#773911" stroke-width="1.3" opacity=".6"/>
    <path d="M46 62Q60 58 74 62M49 43H71" stroke="url(#hw-brass)" stroke-width="4"/>
    <path d="M47 61Q60 57 73 61" stroke="#ffdfae" stroke-width=".8"/>
    <circle cx="60" cy="34" r="7" stroke="url(#hw-brass)" stroke-width="2.6"/>
    <use href="#hw-half"/><use href="#hw-half" transform="translate(120 0) scale(-1 1)"/>
    <rect x="52.5" y="15" width="15" height="15" rx="5" fill="url(#hw-satin)"/>
    <circle cx="60" cy="22" r="3.2" fill="url(#hw-brass)"/>`);

  function lights(w) {
    const small = w<=760, runs = Math.max(2,Math.round(w/(small?206:392)));
    const step = w/runs, sag = small?8:Math.min(26,step*.065);
    const count = small?5:7;
    let art = "";
    for(let i=0;i<runs;i++){
      art+=`<path d="M${step*i} 0 q${step/2} ${sag*2} ${step} 0" stroke="#e6b07f" stroke-opacity=".5" stroke-width=".8"/>`;
      for(let j=0;j<count;j++){
        const f=(j+.5)/count;
        const x=step*(i+f),y=sag*4*f*(1-f);
        const color = ["#ffb469","#ffe5b6","#ed7745","#fff3d4"][(j+2*i)%4];
        const star=j===(count-1)/2;
        art+=`<g transform="translate(${x} ${y}) scale(${small?.69:1})" color="${color}">
          <path d="M0 0v${star?9:4}" stroke="#bd9165" stroke-width="1"/>
          <g class="hw-lamp" style="animation-delay:-${(j*1.35+i*.7)%4}s">
          ${star?'<path d="M0 6L2 12.5L7 14L2 15.5L0 22L-2 15.5L-7 14L-2 12.5Z" fill="#ffe5b8"/><circle cy="14" r="1.8" fill="#fff"/>':'<ellipse cy="6" rx="2.6" ry="3.5" fill="currentColor"/><ellipse cy="6" rx="1.5" ry="2.2" fill="#fff6df"/>'}
          </g></g>`;
      }
    }
    return svg('hw-string', '0 0 '+w+' 54',art);
  }

  // Original Rizona sleigh, with warm copper runners and garnet fabric.
  const sleigh=()=>svg("hw-sleigh","-50 -54 310 96",`
      <linearGradient id="hw-sl-rood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eb5a34"/><stop offset="1" stop-color="#7d1b14"/></linearGradient>
      <linearGradient id="hw-sl-goud" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ba6d30"/><stop offset="0.5" stop-color="#ffdeb5"/><stop offset="1" stop-color="#c8963c"/></linearGradient>
      <linearGradient id="hw-sl-bruin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49061"/><stop offset="1" stop-color="#643e27"/></linearGradient>
      <radialGradient id="hw-sl-huid" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffdcc4"/><stop offset="1" stop-color="#e9a987"/></radialGradient>
      <symbol id="hw-deer" viewBox="-24 -28 50 44">
        <g stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 2 13 7 17.5 6.5M-8 2.5-13 7.5-17 7" stroke="#4a2a0e" stroke-width="2.3" fill="none"/>
          <path d="M15.5-14.5C14.5-19 12.5-21 9.5-23M13.6-18.6 10-18.4M12-21 9-21.5M17.5-15C18.5-19.5 18-22 16-25M18.2-19.5 21-21.5M17.6-22.5 19.6-25.5" stroke="#e8cf9f" stroke-width="1.4" fill="none"/>
          <path fill="url(#hw-sl-bruin)" d="M-13.5-2C-13.5-6-9.5-7.5-4.5-7.5L7.5-7C9.5-7.5 11.5-9.5 13.5-12.5L15.5-15C16.5-16.3 18.6-16 19.8-14.8L23.2-12.8C24-12.2 23.6-11 22.6-11L18.6-10.6C17-9.8 15.2-6 13.4-2 12.2 1 9 3.2 5 3.6L-6 3.6C-10.5 3.6-13.5 1.2-13.5-2Z"/>
          <path fill="#e9d3b0" fill-opacity="0.55" d="M-8 2.2C-3 3.4 3 3.4 9 1.6 7 3.2 4 3.6 0 3.6-4 3.6-7 3.2-8 2.2Z"/>
          <path d="M9.5 2 15.5 6.5 20 5.5M6.5 2.8 11 9 13.5 11.5M-6.5 3-11 9-13.5 11.5M-10 2-16.5 5.5-20.5 4.5" stroke="#7a4a1e" stroke-width="2.3" fill="none"/>
          <path d="M19.5 5.4 20.6 5.2M13.3 11.3 14 12M-13.3 11.3-14 12M-20.3 4.5-21.3 4.4" stroke="#2a1606" stroke-width="2.4" fill="none"/>
          <path fill="#8a5424" d="M15.8-14.8 12.5-16.8 14.6-13.4Z"/>
          <circle cx="19.4" cy="-13.4" r="0.8" fill="#1a0c03"/>
          <path fill="#e9d6b6" d="M-13-4-15-5.2-14.2-2.8Z"/>
          <path d="M9.5-6.5C10.5-3 10.5 0 9 2.6M-1-7.4V3.4" stroke="#c8142f" stroke-width="1.6" fill="none"/>
          <circle cx="9.8" cy="-1.8" r="1.4" fill="url(#hw-sl-goud)"/>
        </g>
      </symbol>
        <g stroke-linecap="round" stroke-linejoin="round">
          <path d="M58 6C100 12 150 6 236-6" stroke="url(#hw-sl-goud)" stroke-width="0.9" fill="none" stroke-opacity="0.9"/>
          <path fill="#8a5a2b" d="M7 12C3 2 7-9 16-11 25-12 29-3 27 12Z"/>
          <path d="M14-11 16-15M18-11 20-15" stroke="#6b4319" stroke-width="1.6" fill="none"/>
          <rect x="11" y="-18" width="9" height="8" rx="1" fill="#2f9e5b" transform="rotate(-12 15 -14)"/>
          <path d="M15.5-18.5 14.5-10M10.8-14.6 19.8-13.2" stroke="#ffd078" stroke-width="1.2" fill="none" transform="rotate(-12 15 -14)"/>
          <path fill="url(#hw-sl-rood)" d="M28 14C26 2 29-8 38-10 47-11.5 52-4 52 6L52 14Z"/>
          <path d="M29 9H52" stroke="#1d1310" stroke-width="2.8" fill="none"/>
          <rect x="38" y="7.2" width="4" height="3.6" rx="0.6" fill="none" stroke="#ffd078" stroke-width="1"/>
          <path d="M44-3C50-2 55 1 58 5" stroke="#c4142d" stroke-width="5" fill="none"/>
          <path d="M56.5 3.6 58.6 6.2" stroke="#f4f6fa" stroke-width="5.2" fill="none"/>
          <circle cx="60.2" cy="6.8" r="2.4" fill="#1d1310"/>
          <path fill="#f4f6fa" d="M37-14C35-8 37-1 43 0 49 1 52-5 51-12 48-9 41-9 37-14Z"/>
          <circle cx="44.5" cy="-15.5" r="5.6" fill="url(#hw-sl-huid)"/>
          <path fill="#f4f6fa" d="M41-12.5C43-11 46.5-11 49-12.8 48.5-10.6 46-9.6 44.5-10.4 43-9.6 41.4-10.6 41-12.5Z"/>
          <circle cx="48.6" cy="-15" r="1.3" fill="#f08a7a"/>
          <circle cx="46.6" cy="-17" r="0.7" fill="#1d1310"/>
          <path fill="url(#hw-sl-rood)" d="M38.5-19.5C38.5-27 47-30 51.5-20.5ZM44-26.5C37-29 31.5-28 28.6-23.4 32-24.6 36.5-23.4 40-19.5Z"/>
          <path d="M38.5-19.5C42-21.5 47-21.5 50.5-19.5" stroke="#f4f6fa" stroke-width="3.6" fill="none"/>
          <circle cx="28.6" cy="-23.4" r="2.6" fill="#f4f6fa"/>
          <path fill="url(#hw-sl-rood)" d="M3 13C0 4 3-2 8-3 12-3.5 13 1 10.5 2.5 10 7 12 12 15 13.5H58C62 13.5 64 10 66 6L69 6.5C68 15 62 24 52 24H14C8 24 4 19.5 3 13Z"/>
          <path d="M8-3C12-3.5 13 1 10.5 2.5M15 13.5H58C62 13.5 64 10 66 6" stroke="url(#hw-sl-goud)" stroke-width="1.6" fill="none"/>
          <path d="M2 33H60C69 33 72 28 71 24 70 20.5 66.5 20.5 65.5 23" stroke="url(#hw-sl-goud)" stroke-width="2.4" fill="none"/>
          <path d="M17 24V33M50 24V33" stroke="url(#hw-sl-goud)" stroke-width="2" fill="none"/>
        </g>
        <use href="#hw-deer" x="94" y="-4" width="50" height="44"/>
        <use href="#hw-deer" x="146" y="-11" width="50" height="44"/>
        <use href="#hw-deer" x="198" y="-18" width="50" height="44"/>
      <path d="M-50 47Q-18 25 6 32M-21 27Q-7 21 0 22" stroke="#efaf6f" opacity=".5" stroke-width="1.1"/>
      <g fill="#ffd7a3"><circle cx="-16" cy="31" r="2"/><circle cx="-24" cy="40" r="1"/><circle cx="-38" cy="34" r="1.2"/></g>`);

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
  window.HorizonDecor.winter=({kind,hero,orb,mark,layer,signal})=>{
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
      append(mark,hat());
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
      append(orb,bow());
      field.append(sleigh());
    }else{
      append(mark,svg("hw-spark","0 0 30 28",`
        <path d="M12 0Q12 11 22 13Q12 14 12 26Q11 14 1 13Q11 11 12 0" fill="#ffca81"/>
        <path d="M25 1Q25 6 30 6Q25 7 25 12Q25 7 20 6Q25 6 25 1" fill="#fff9f0"/>
        <circle cx="12" cy="13" r="2.6" fill="#fffce9"/>`));
      field.append(burst(1),burst(2),burst(3));
    }

    const dust=document.createElement('div');
    dust.className= kind==='kerst'?'hw-snow':'hw-snow hw-dust';
    const flakes=kind==='kerst'?80:36;
    for(let j=0;j<flakes;j++){
      const dot=document.createElement('i');
      const d=(j*31)%5;
      dot.style.cssText=`left:${j*61%101}%;width:${1+d*.6}px;opacity:${.22+d*.105};animation-duration:${18-d*2.35}s;animation-delay:-${(j*7.352)%21}s`;
      dust.append(dot);
    }
    field.append(dust);
    const observer=new IntersectionObserver(([e])=>field.classList.toggle('hw-paused',!e.isIntersecting));
    observer.observe(hero);
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      resize?.disconnect();
      mark.classList.remove('hw-mark');
      for(const node of created)node.remove();
    },{once:true});
  };
})();
