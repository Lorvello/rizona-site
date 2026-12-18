/* Kleine illustraties rond Nova. Coördinaten in procenten van de bestaande bol. */
(() => {
  'use strict';
  const gold = '<linearGradient id="fx-gold" x2="1" y2=".3"><stop stop-color="#b74a13"/><stop offset=".26" stop-color="#ffad46"/><stop offset=".43" stop-color="#fff5c8"/><stop offset=".7" stop-color="#ffbd56"/><stop offset="1" stop-color="#b94716"/></linearGradient>';
  const light = (x,y,r=1) => `<g transform="translate(${x} ${y}) scale(${r})"><path class="fx-spark" fill="#ffefca" d="M-1.6 0Q0 -.12 0 -2.4Q.12 0 1.6 0Q0 .12 0 2.4Q-.12 0 -1.6 0"/></g>`;
  const place=(art,x,y,size,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${art}</g>`;
  const heart='M0 5C-3 2-9-2-5-5Q-2-7 0-3Q2-7 5-5C9-2 3 2 0 5Z';
  const ruby='<linearGradient id="fx-ruby" x2=".7" y2="1"><stop stop-color="#ffcfac"/><stop offset=".27" stop-color="#ff795c"/><stop offset=".6" stop-color="#cd202c"/><stop offset="1" stop-color="#710621"/></linearGradient>';
  const designs={
    valentijn(){
      // Een veer volgt een gebogen schacht. De buitenste veren openen als laatste.
      const plume=(x,y,len,bend,w,i)=>`<g transform="translate(${x} ${y}) rotate(${bend})">
        <g class="fx-feather" style="--delay:${(6-i)*50+340}ms">
          <path fill="url(#fx-ivory)" stroke="#ffb88a" stroke-width=".2"
            d="M0 0 Q${len*.48} ${-w*.6} ${len} ${-w*1.6} Q${len*.64} ${w*.78} 0 ${w}Z"/>
          <path fill="url(#fx-quill)" d="M0 ${w*.69} Q${len*.53} ${w*.21} ${len} ${-w*1.6} Q${len*.65} ${w*.65} 0 ${w}"/>
          <path stroke="#fff4e1" stroke-width=".2" d="M0 ${w*.63} Q${len*.54} ${w*.21} ${len*.89} ${-w*1.1}"/>
        </g></g>`;
      const wing=`<g class="fx-wingbeat">
        <path fill="url(#fx-ivory)" d="M0 0Q-1-18 15-19Q29-21 39-30Q33-3 15 3L0 9Z"/>
        ${[[1,-15,42,-7,8],[4,-12,39,2,7],[6,-8,35,10,7],[7,-5,30,17,6],[6,-1,26,22,6],[4,2,21,26,5],[2,4,16,31,5]].map((a,i)=>plume(...a,i)).join('')}
        <path fill="url(#fx-ivory)" d="M0 8Q-4-16 13-18L26-20Q22-13 15-12L22-12Q20-7 11-6L17-5Q14 1 7 0L11 2L5 7Z"/>
        <path stroke="#fff6e2" stroke-width=".65" d="M1-4Q1-15 13-18Q22-19 25-20"/>
      </g>`;
      const arrow=`<g class="fx-arrow">
        <path stroke="#69272a" stroke-width="1.7" d="M-59 0H60"/>
        <path stroke="url(#fx-gold)" stroke-width="1.2" d="M-59 0H60"/>
        <path stroke="#fff1cd" stroke-width=".25" d="M-59-.34H60"/>
        ${[-57,-53,-49,-45].map(x=>place('<path fill="url(#fx-rose)" stroke="#ffa585" stroke-width=".16" d="M0 0L-5-7H-1L4 0L-1 7H-5Z"/>',x,0,1)).join('')}
        <path stroke="#ffe0a6" stroke-width=".6" d="M-60 0H-39M-41 -1V1M-39-1V1M51-1V1M53-1V1"/>
        ${place(`<path fill="url(#fx-rose)" stroke="#ffcd9d" stroke-width=".44" d="${heart}"/><path d="M-5-4L0-2L5-4L0 4Z" fill="#ff6375" opacity=".52"/><path d="M-5-3Q-4-6-2-4" stroke="#fff4d8" stroke-width=".76"/>`,64,0,1.42,-90)}
        ${light(59,-5,1.3)}
      </g>`;
      const trail=(d,c)=>`<path d="${d}" stroke="${c}" stroke-width="1.9" opacity=".31" style="filter:blur(1px)"/>
        <path d="${d}" stroke="${c}" stroke-width=".4"/>
        <path d="${d}" stroke="#fff3da" class="fx-orbit" pathLength="100" stroke-width=".74" stroke-dasharray="3 97"/>`;
      return {
        badge:place(`<path fill="url(#fx-rose)" d="${heart}"/>`,50,53,7,-12),
        art:`<defs>
        <linearGradient id="fx-ivory" x1=".2" y1="1" x2=".44" y2=".08"><stop stop-color="#903229"/><stop offset=".29" stop-color="#e98059"/><stop offset=".66" stop-color="#ffce99"/><stop offset="1" stop-color="#fff5df"/></linearGradient>
        <linearGradient id="fx-quill" x2=".25" y2="1"><stop stop-color="#ffdfca"/><stop offset=".55" stop-color="#faac7e"/><stop offset="1" stop-color="#d86851"/></linearGradient>
        <linearGradient id="fx-rose" x2=".26" y2="1"><stop stop-color="#ffdfcb"/><stop offset=".28" stop-color="#ff5864"/><stop offset=".7" stop-color="#d71141"/><stop offset="1" stop-color="#700e2b"/></linearGradient>
        <mask id="fx-behind" x="-35%" y="-30%" width="170%" height="160%" maskUnits="userSpaceOnUse"><rect x="-35" y="-30" width="170" height="160" fill="white"/><circle cx="50" cy="50" r="18.35" fill="black"/></mask>
        </defs>
        <g mask="url(#fx-behind)">
        ${trail('M-7 59C-5 75 28 91 50 76S102 55 106 65','#ff667c')}
        ${trail('M107 53C112 76 72 92 50 76S7 57-7 72','#ffbb81')}
        <g transform="translate(67 49) scale(.93)">${wing}</g><g transform="translate(33 49) scale(-.93 .93)">${wing}</g>
        <g transform="translate(50 50) rotate(-39)">${arrow}</g></g>
        ${light(50,76,1.42)}${light(7,28)}${light(80,73,.65)}
        ${[[12,14,.62,20],[71,4,.4,14],[91,62,.63,-20],[28,71,.34,32],[30,22,.29,-24]].map(([x,y,s,a])=>place(`<path class="fx-float" fill="url(#fx-rose)" d="${heart}"/>`,x,y,s,a)).join('')}`
      };
    },
    bevrijdingsdag(){
      const bird=`<g class="fx-float">
        <path fill="#a5adbf" d="M0 1L-5-12L5-4L6 0Z"/>
        <path fill="#fffdf3" d="M-7 3L-19 1L-15 8L1 6L10 1L12-3L16-4L11-6L6-4L3-1Z"/>
        <path fill="#b0b4c1" d="M-15 8L-5 3L6 2L1 6Z"/>
        <path fill="#e1dfdc" d="M6 2L11-6L12-3L10 1L1 6Z"/>
        <g class="fx-wing"><path fill="#e5e8ed" d="M-5 4L-15-16L1-7L5 2Z"/><path fill="#fff" d="M-15-16L1-7L5 2Z"/><path fill="#c0c6d1" d="M-15-16L-5 4L5 2Z"/></g>
        <path fill="#ffa056" d="M12-3L11-6L16-4Z"/>
      </g>`;
      const flag=['#ff5142','#fff9ed','#549cff'].map((c,i)=>`<path d="M0 0C23-17 58 16 91-6V18C61 39 29 6 0 23Z" transform="translate(3 ${13+i*22})" fill="${c}"/>`).join('');
      return {badge:flag,art:`<defs><linearGradient id="fx-tail"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="fx-stream"><rect x="-40" y="-10" width="160" height="120" fill="url(#fx-tail)"/></mask></defs>
        <g mask="url(#fx-stream)"><path d="M-25 81C12 37 53 119 89 43" stroke="#ed4836" stroke-width="1.6"/>
        <path d="M-25 83C13 42 57 125 90 44" stroke="#fff7eb" stroke-width="1.6"/>
        <path d="M-25 85C14 47 61 131 91 45" stroke="#488bff" stroke-width="1.6"/></g>
        ${place(bird,94,35,.92,-19)}${place(bird,72,8,.52,-8)}${place(bird,9,57,.44,-12)}${light(84,58)}${light(37,76,.6)}`};
    },
    hemelvaart(){
      const balloon=`<g class="fx-rise">
        <path fill="url(#fx-silk)" d="M-4 14C-8 7-15 2-15-6A15 15 0 0 1 15-6C15 2 8 7 4 14Z"/>
        <path fill="#ffeed2" d="M-3 14C-10 2-16-15-3-20C-10-12-4 7-2 14ZM3 14C10 2 16-15 3-20C10-12 4 7 2 14Z"/>
        <path fill="#fff" opacity=".27" d="M-14-6Q-10-21 0-20Q-8-16-8-5Z"/>
        <path stroke="#ffd398" stroke-width=".42" d="M-4 14L-2 19M4 14L2 19M-1 14L0 19M-5 13H5"/>
        <path fill="url(#fx-gold)" d="M-2.6 18H2.6L2 22H-2Z"/>
        <path fill="#fffac3" d="M-1 15L0 12L1 15Z"/>
      </g>`;
      return {badge:place(balloon,50,48,2.4,9),art:`<defs><radialGradient id="fx-silk" cx=".28" cy=".29" r=".75"><stop stop-color="#ffd78d"/><stop offset=".5" stop-color="#ff8c26"/><stop offset=".85" stop-color="#b53508"/><stop offset="1" stop-color="#ffae49"/></radialGradient></defs>
      ${place(balloon,96,26,.95,6)}${place(balloon,10,39,.51,-8)}${place(balloon,81,73,.34,4)}
      <path d="M-10 56Q2 54 18 55M78 52Q94 50 120 51" stroke="#ffe0ba" opacity=".5" stroke-width=".22"/>${light(21,27,.76)}${light(87,58)}`};
    },
    pinksteren(){
      const flower=`<g class="fx-sway">${[0,90,180,270].map(a=>`<path fill="url(#fx-petal)" transform="rotate(${a})" d="M0 .6C-1-2-9-5-6-10Q-4-13 0-12Q4-14 6-10C9-5 1-2 0 .6"/>`).join('')}
        <circle r="2.1" fill="#ffb132"/><circle cx="-.5" cy="-.6" r="1.2" fill="#fff3ba"/></g>`;
      const sprig=`<path stroke="#d7bb79" stroke-width=".34" d="M0 0Q-1-19 8-35M0-8Q-4-22-12-24M3-22L15-20"/>
        <path fill="#aac491" d="M0-2Q-10-6-10-16Q-2-13 0-2M0-6Q5-16 14-14Q10-8 0-6M3-23Q-2-30 0-35Z"/>
        ${place(flower,8,-35,.86,33)}${place(flower,-12,-24,.64,-15)}${place(flower,15,-20,.46,24)}`;
      return {badge:place(flower,50,53,3.8,24),art:`<defs><radialGradient id="fx-petal" cx=".49" cy=".9" r=".83"><stop stop-color="#fff5df"/><stop offset=".44" stop-color="#f8c5dd"/><stop offset=".8" stop-color="#cd91c4"/><stop offset="1" stop-color="#fff0eb"/></radialGradient></defs>
        ${place(sprig,71,86,1.04,21)}${place(sprig,29,81,.66,-32)}
        ${[[20,18,.44,40],[70,12,.37,-15],[99,36,.48,33],[5,46,.26,70],[85,78,.31,12]].map(([x,y,s,a])=>place('<path class="fx-float" fill="url(#fx-petal)" d="M-5-8Q9-6 3 2Q2 6 0 6Q-8 2-5-8Z"/>',x,y,s,a)).join('')}${light(77,42)}${light(14,32,.8)}`};
    },
    halloween(){
      const bat='<path class="fx-flap" fill="#131017" stroke="#dc8954" stroke-width=".35" d="M-2-1L-14-6Q-10-2-12 2Q-7-1-6 4Q-2 2 0 7Q2 2 6 4Q7-1 12 2Q10-2 14-6L2-1V-4L0-2L-2-4Z"/>';
      const hat='<path fill="#291a36" stroke="#ffb668" d="M0 77L20 66L44 10L78 3L60 23L81 61L100 68Q60 89 0 77Z"/><path fill="#ff7a19" d="M20 66L26 52L75 48L81 61Z"/><path stroke="#ffdd81" stroke-width="4" d="M43 52L58 50L60 63L45 64Z"/>';
      return {badge:hat,art:`${place(bat,16,24,.92,-19)}${place(bat,81,12,.6,19)}${place(bat,96,44,1,16)}${place(bat,6,40,.44,6)}
        <g transform="translate(50 50) rotate(-8)"><g class="fx-pumpkin">
        <defs><radialGradient id="fx-squash" cx=".44" cy=".42" r=".6"><stop stop-color="#ffe080"/><stop offset=".6" stop-color="#ff8119"/><stop offset=".95" stop-color="#b73509"/><stop offset="1" stop-color="#ff9634"/></radialGradient></defs>
        <path fill="#998045" stroke="#ecb266" stroke-width=".45" d="M-3-15Q0-25-5-27L0-28Q5-25 3-16Z"/>
        ${[-12,12,-6,6,0].map((x,i)=>`<ellipse fill="url(#fx-squash)" cx="${x}" rx="${i===4?8:11}" ry="${i<2?17:19}"/>`).join('')}
        <path fill="#1e0a09" stroke="#ffb72b" stroke-width=".35" d="M-16-11L-3-5Q-11 4-16-11M16-11L3-5Q11 4 16-11M0-3L3 1H-3ZM-17 1Q-13 5-9 5V8H-5V6Q3 7 11 4V7L14 5V3L17 1Q12 11 4 12V9H0V13Q-13 12-17 1Z"/>
        </g></g>
        <defs>
          <radialGradient id="fx-ember"><stop stop-color="#ffefac"/><stop offset=".18" stop-color="#ff8035"/><stop offset="1" stop-color="#ff3500" stop-opacity="0"/></radialGradient>
          <linearGradient id="fx-bone" x1="0" x2="1" y2=".26"><stop stop-color="#975845"/><stop offset=".1" stop-color="#e8b584"/><stop offset=".28" stop-color="#fff5ca"/><stop offset=".49" stop-color="#ffeed6"/><stop offset=".63" stop-color="#c5b9ab"/><stop offset=".9" stop-color="#66575a"/><stop offset="1" stop-color="#fb9045"/></linearGradient>
          <linearGradient id="fx-cloak" x2=".96" y2=".42"><stop stop-color="#71332b"/><stop offset=".15" stop-color="#211920"/><stop offset=".45" stop-color="#08070c"/><stop offset=".82" stop-color="#18131c"/><stop offset="1" stop-color="#9f4521"/></linearGradient>
          <radialGradient id="fx-hollow"><stop stop-color="#040308"/><stop offset=".73" stop-color="#100b10"/><stop offset=".91" stop-color="#443232"/><stop offset="1" stop-color="#946347"/></radialGradient>
        </defs>
        <g transform="translate(50 48)">
          <g class="fx-phantom">
            <circle r="42" fill="url(#fx-ember)" opacity=".8"/>
            <path fill="url(#fx-cloak)" stroke="#f77e32" stroke-width=".28" d="M-32 19Q-27 17-28 9C-36-14-17-33-4-34C9-36 25-26 27-9C28 3 35 13 30 25L24 15L25 29L15 23L11 33L3 28L-4 35L-6 28L-22 31L-18 17L-31 28Z"/>
            <path fill="#06060b" d="M-24-9Q-14-33 8-29Q21-25 23-5L18 17L0 32L-23 16Z"/>
            <path fill="url(#fx-bone)" d="M-20-10C-22-21-9-27 1-27Q23-25 20-8L18-1L19 4L13 9L11 18L4 25L0 28L-6 24L-12 16L-13 9L-19 4L-18-1Z"/>
            <path fill="#67372a" opacity=".53" d="M-18 1L-10 5L-7 19L-13 9L-19 4ZM19 1L8 4L7 21L13 9L19 4Z"/>
            ${[1,-1].map(s=>`<g transform="scale(${s} 1)">
              <path fill="#634439" opacity=".55" d="M.8-6L12-13L17-17L15-12L18-10L11 2L8 7L6 0Z"/>
              <path fill="#09080d" d="M1.5-6Q8-13 17-12Q16-2 10-1L8 3L7-1Q2-1 1.5-6"/>
              <path fill="#fff3cd" opacity=".71" d="M1-7Q8-15 17-14Q12-14 1-7"/>
              <ellipse cx="9" cy="-6.6" rx="8" ry="5" fill="url(#fx-ember)" opacity=".7"/>
              <path fill="#ff862e" d="M4-5L14-10Q11-3 4-5Z"/><path fill="#fffec8" d="M6-5L12-8L9-5Z"/>
              <path fill="#362221" d="M.1 2L1-2L3.2 3Z"/>
              <path stroke="#6e4537" stroke-width=".39" d="M17-15L13-17L14-19L10-21M13-17L9-17M16 1L11 2L12 5L10 6"/>
            </g>`).join('')}
            <path fill="url(#fx-hollow)" d="M-11 5Q-4 7 0 5Q6 7 11 4Q8 10 7 16Q0 29-7 16Z"/>
            ${[-7,-4,-1,2,5].map((x,i)=>place('<path fill="url(#fx-bone)" d="M0 0L1.7 4L2.9 0ZM0 10L1.7 7L2.8 10Z"/>',x,5.9,1,0)).join('')}
            <path fill="#fff5da" d="M-18-16Q-13-25-3-25Q-12-22-18-16"/>
            <path d="M-5-26L-2-21L-4-18L1-13L-1-9M-4-18L-9-19L-11-17M-3-17L-3-14L-5-13M-7 21L-4 20L-2 24L1 23" stroke="#6e4937" stroke-width=".5"/>
            <path d="M-1-26Q5-20 1-16L5-12L3-6" stroke="#ff8e35" stroke-width=".34"/>
          </g>
          ${Array.from({length:18},(_,i)=>place(`<path class="fx-shard" style="--lift:${30+i%5*4}px;--wait:${(i%4)*40}ms" fill="${i%2?'#ff8b38':'#ffedcd'}" d="M-1 0L0-6L1-2Z"/>`,0,0,1,20*i)).join('')}
        </g>
        `};
    },
    ondernemer(){
      const nib=`<path fill="url(#fx-gold)" d="M0 0L-8-15L-5-24H5L8-15Z"/><path fill="#332328" d="M0-1L-.48-12A1.5 1.5 0 1 1 .48-12Z"/><path fill="#fff2cf" d="M-7-15L-4-23H-3L-5-14L-1-3Z"/>`;
      const ink='M-10 85C25 91 40 77 28 76C17 75 13 96 44 85S51 85 48 88S57 81 62 82Q64 83 61 85Q67 82 75 82';
      return {badge:place(nib,16,88,3.9,37),art:`<defs><linearGradient id="fx-pen"><stop stop-color="#09090b"/><stop offset=".24" stop-color="#656371"/><stop offset=".41" stop-color="#383640"/><stop offset=".75" stop-color="#0b090f"/><stop offset="1" stop-color="#745943"/></linearGradient></defs>
        <path d="M-1 86Q34 101 92 85" stroke="url(#fx-gold)" stroke-width=".21"/>
        <path d="${ink}" stroke="#ff9637" stroke-width=".92" opacity=".8" style="filter:blur(.85px)"/>
        <path d="${ink}" class="fx-write" pathLength="1" stroke="#ffe0a2" stroke-width=".47"/>
        ${place(`${nib}<path fill="url(#fx-pen)" stroke="#d18e44" stroke-width=".42" d="M-6-24Q-10-82-5-88Q0-91 5-88Q10-82 6-24Z"/>
        <path stroke="url(#fx-gold)" stroke-width="2.2" d="M-7-25H7M-7-44H7M-6-86H6M3-85V-61"/><path stroke="#ffe6aa" stroke-width=".5" d="M-7-41H7"/>`,75,82,.89,32)}
        ${light(75,82,1.3)}${light(100,33)}${light(15,86,.66)}`};
    },
    sinterklaas(){
      const mitre=`<path fill="url(#fx-ruby)" stroke="url(#fx-gold)" stroke-width="1.5" d="M-11 0L-13-15Q-10-24 0-30Q10-24 13-15L11 0Q0-3-11 0Z"/>
        <path stroke="url(#fx-gold)" stroke-width="2.4" d="M0-26V-4M-8-14H8M-10-3Q0-6 10-3"/>${light(0,-14,1.3)}`;
      const parcel=`<g class="fx-float"><path fill="url(#fx-ruby)" d="M-6-5H6V5H-6Z"/><path stroke="url(#fx-gold)" stroke-width="1.5" d="M0-5V5M-6-1H6"/><path stroke="#ffce72" stroke-width=".77" d="M0-5C-10-5-3-12 0-5C10-5 3-12 0-5Z"/></g>`;
      return {badge:place(mitre,57,90,3,-13),art:`<defs>${ruby}</defs>
        <g transform="translate(81 77) rotate(10)"><path d="M0 0V-52C0-70 23-66 19-53C16-43 5-49 10-55" stroke="url(#fx-gold)" stroke-width="2.05"/>${light(10,-55)}</g>
        ${place(mitre,43,34,1.14,-14)}${place(parcel,12,43,1.14,-15)}${place(parcel,25,76,.72,18)}${place(parcel,98,61,.96,24)}${light(15,20)}${light(67,15,.8)}`};
    }
  };

  window.HorizonDecor.extra=({kind,orb,mark,hero,layer,signal})=>{
    const {badge,art}=designs[kind]();
    const mount=(parent,cls,content)=>{
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('class','fx-art '+cls);
      svg.setAttribute('viewBox','0 0 100 100');
      svg.setAttribute('aria-hidden','true');
      svg.setAttribute('focusable','false');
      svg.innerHTML=content;
      parent.append(svg);
      signal.addEventListener('abort',()=>svg.remove(),{once:true});
    };
    mount(orb,'fx-nova','<defs>'+gold+'</defs>'+art);
    mount(mark,'fx-badge',badge);
    // De losse sterren staan stil ten opzichte van de aarde.
    mount(layer,'fx-stars',light(9,46,.62)+light(91,5,.42)+light(69,81,.48));
    const observer=new IntersectionObserver(([entry])=>{
      hero.classList.toggle('fx-paused',!entry.isIntersecting);
    });
    observer.observe(hero);
    signal.addEventListener('abort',()=>{
      observer.disconnect();
      hero.classList.remove('fx-paused');
    },{once:true});
  };
})();
