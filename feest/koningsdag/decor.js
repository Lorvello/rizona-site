// Koningsdag · gevouwen koper en oranje glas. Alleen decoratie.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  function svg(name, viewBox, shape) {
    const node = document.createElementNS(NS, 'svg');
    node.setAttribute('class', 'kd-art ' + name);
    node.setAttribute('viewBox', viewBox);
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('focusable', 'false');
    node.innerHTML = shape;
    return node;
  }

  function crown(place) {
    const id = 'kd-' + place;
    return svg('kd-crown kd-' + place, '0 0 120 78', `
      <defs>
        <linearGradient id="${id}-gold" x1="0" x2="1" y1=".1" y2=".24">
          <stop stop-color="#7c3216"/><stop offset=".08" stop-color="#ff9138"/>
          <stop offset=".21" stop-color="#ffdd99"/><stop offset=".3" stop-color="#fff5d4"/>
          <stop offset=".44" stop-color="#f8a64d"/><stop offset=".63" stop-color="#ad4214"/>
          <stop offset=".85" stop-color="#ffba63"/><stop offset=".98" stop-color="#ffdf97"/>
        </linearGradient>
        <linearGradient id="${id}-band" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#5a230b"/><stop offset=".25" stop-color="#f49248"/>
          <stop offset=".52" stop-color="#922a06"/><stop offset=".82" stop-color="#602005"/>
          <stop offset="1" stop-color="#dc6620"/>
        </linearGradient>
        <radialGradient id="${id}-pearl" cx="30%" cy="24%" r="77%">
          <stop stop-color="white"/><stop offset=".28" stop-color="#fff3c7"/>
          <stop offset=".61" stop-color="#ffb057"/><stop offset="1" stop-color="#9d3711"/>
        </radialGradient>
      </defs>
      <path d="M22 51L29 13Q60 57 91 13L99 53Z" fill="url(#${id}-band)" stroke="#ffb863" stroke-width="1.7"/>
      <path d="M16 65L6 22Q43 60 60 7Q76 59 114 22L104 65Q60 84 16 65Z" fill="url(#${id}-gold)" stroke="#ffca7e" stroke-width="1.6"/>
      <path d="M8 25L21 48L16 61ZM60 10L47 53L64 55ZM112 26L102 52L91 53Z" fill="#813409" opacity=".38"/>
      <path d="M16 53Q60 67 104 53L103 64Q60 81 17 64Z" fill="url(#${id}-band)" stroke="#ffdf94" stroke-width="1.3"/>
      <path d="M17 66Q60 85 103 66" stroke="url(#${id}-gold)" stroke-width="4"/>
      <g fill="url(#${id}-pearl)">
        <circle cx="6" cy="21" r="4.6"/><circle cx="114" cy="21" r="4.6"/>
        <circle cx="60" cy="7" r="5.6"/><circle cx="29" cy="13" r="3.5"/><circle cx="91" cy="13" r="3.5"/>
        <circle cx="29" cy="62" r="2.8"/><circle cx="91" cy="62" r="2.8"/>
        <circle cx="43" cy="65" r="2.5"/><circle cx="77" cy="65" r="2.5"/>
      </g>
      <path d="M60 56L67 65L60 74L53 65Z" fill="#f65a10" stroke="#ffe0a6" stroke-width="2"/>
      <path d="M60 58L60 65L55 65Z" fill="#ffe2c6"/>
      <path class="kd-glint" d="M37 31Q39 40 47 41Q39 42 37 51Q36 42 27 41Q36 40 37 31" fill="#fffbed"/>
    `);
  }

  function bunting(width) {
    const small = width <= 760, verySmall = width <= 360;
    const runs = Math.max(2, Math.round(width / (small ? 205 : 480)));
    const run = width / runs;
    const sag = small ? verySmall ? 5 : 8 : Math.min(28,run / 16);
    const size = small ? verySmall ? 9 : 12 : 20;
    const count = Math.max(5,Math.round(run / (small ? 24 : 43)));
    const h = Math.ceil(sag + size + 8);
    let shapes = `<defs>
      <linearGradient id="kd-orange" x1="0" y1="0" x2="1" y2=".15">
        <stop stop-color="#b83e0d"/><stop offset=".38" stop-color="#ff862a"/>
        <stop offset=".6" stop-color="#ffb162"/><stop offset="1" stop-color="#d8570e"/>
      </linearGradient>
      <linearGradient id="kd-peach" x1="0" y1="0" x2="1" y2=".1">
        <stop stop-color="#bf7135"/><stop offset=".55" stop-color="#ffe4b9"/><stop offset="1" stop-color="#ef9851"/>
      </linearGradient></defs>`;
    for(let i=0; i<runs; i++) {
      const start = i * run;
      shapes += `<path d="M${start} 0q${run/2} ${sag*2} ${run} 0" stroke="#ffac68" stroke-opacity=".48" stroke-width=".85"/>`;
      for(let j=0; j<count; j++) {
        const f=(j+.5)/count;
        const x=start+run*f, y=4*sag*f*(1-f);
        const angle=Math.atan((4*sag*(1-2*f))/run)*180/Math.PI;
        const k=i*count+j;
        shapes+=`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size/20})">
          <g class="kd-fold" style="animation-delay:-${k*.24}s">
            <path d="M-8 0L8 0L0 20Z" fill="url(#kd-${k%4===2?'peach':'orange'})"/>
            <path d="M-8 0H-1L0 20Z" fill="#fff1d2" opacity=".18"/>
            <path d="M-8 .5H8" stroke="#ffdaad" stroke-opacity=".6" stroke-width="1"/>
          </g></g>`;
      }
    }
    return svg('kd-bunting', '0 0 '+width+' '+h, shapes);
  }

  function balloons(){
    const colors = [['#ffe7be','#ec7323','#8a310d'],['#ffb869','#f4600b','#712106'],['#fff1c9','#fdaa52','#93340a']];
    const shapes = [[62,36,9,1.04],[29,65,-17,.95],[86,74,14,.86]];
    return svg('kd-balloons','0 0 120 208',`
      <path d="M55 63Q44 123 61 158Q66 167 57 189T59 205M37 94Q44 115 61 158M80 99Q68 120 61 158" stroke="#ffe5ce" stroke-width=".8" opacity=".62"/>
      ${shapes.map(([x,y,a,s],i)=>`
        <g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
          <radialGradient id="kd-b${i}" cx=".34" cy=".27" r=".76">
            <stop stop-color="${colors[i][0]}"/><stop offset=".55" stop-color="${colors[i][1]}"/><stop offset=".97" stop-color="${colors[i][2]}"/>
          </radialGradient>
          <path d="M0 29L-3 34H3Z" fill="#dd6618"/>
          <path d="M0 -30C36 -30 29 15 0 31C-29 15 -36 -30 0 -30Z" fill="url(#kd-b${i})" stroke="#ffb675" stroke-width=".85"/>
          <path d="M-18 -7Q-17 -21 -7 -23" stroke="#fff0e3" stroke-width="3.4" opacity=".78"/>
          <path d="M21 -11Q24 1 11 15" stroke="#ffd19e" stroke-width=".95" opacity=".72"/>
        </g>`).join('')}
    `);
  }

  function confetti(){
    const bits=document.createElement('span');
    bits.className='kd-confetti';
    for(let i=0;i<26;i++){
      const piece=document.createElement('i');
      const x=(i%2?1:-1)*(15+(i*19)%31);
      piece.style.cssText=`--x:${x}%;--y:${1+(i*29)%61}%;--delay:${.74+(i%7)*.038}s;--tilt:${i*69}deg`;
      bits.append(piece);
    }
    return bits;
  }

  window.HorizonDecor.koningsdag = ({hero,orb,mark,layer,signal})=>{
    if(signal.aborted)return;
    const small=crown('logo'), large=crown('nova'), air=balloons(), bits=confetti();
    mark.classList.add('kd-mark');
    mark.append(small);
    orb.append(large,bits);
    layer.append(air);
    let flags, lastWidth=0;
    const build=()=>{
      const width=layer.clientWidth;
      if(!width||width===lastWidth||signal.aborted)return;
      lastWidth=width;
      flags?.remove();
      flags=bunting(width);
      layer.append(flags);
    };
    build();
    const resize=new ResizeObserver(build);
    resize.observe(layer);
    const view=new IntersectionObserver(([entry])=>{
      hero.classList.toggle('kd-paused', !entry.isIntersecting);
    });
    view.observe(hero);
    signal.addEventListener('abort',()=>{
      view.disconnect();
      resize.disconnect();
      small.remove();large.remove();flags?.remove();air.remove();bits.remove();
      mark.classList.remove('kd-mark');
      hero.classList.remove('kd-paused');
    },{once:true});
  };
})();
