/* Hemelvaart · een ballonvaart bij zonsopkomst boven de bestaande Horizon. */
window.HorizonDecor.hemelvaart = ({kind,hero,orb,bar,mark,layer,signal,control,setAction}) => {
  if (signal.aborted || kind !== 'hemelvaart') return;

  const add = (host, name, tag='span') => {
    const node = document.createElement(tag);
    node.className = 'vaart-' + name;
    host.append(node);
    return node;
  };
  const badge = add(mark, 'speld');
  badge.setAttribute('aria-hidden', 'true');
  const sky = add(layer, 'lucht');
  add(sky, 'nevel');
  add(sky, 'ver');
  const flight = (name) => {
    const ship = add(sky, name);
    const sail = add(ship, 'ballon');
    if (name !== 'zon') add(sail, 'vlam');
  };
  flight('zon');
  add(sky, 'west');
  add(sky, 'oost');
  flight('blauw');
  add(sky, 'sliert');
  flight('koper');

  // Houd de ballonnen bij de echte horizon, ook na een taal- of formaatwissel.
  const layout = () => {
    const size = orb.offsetWidth;
    const center = orb.offsetTop + size / 2;
    const top = bar.offsetHeight;
    const clear = hero.querySelector('.hero-title').offsetTop - top;
    sky.style.setProperty('--vaart-as', center + 'px');
    sky.style.setProperty('--vaart-straal', size / 2 + 'px');
    sky.style.setProperty('--vaart-ruimte', Math.max(0,clear) + 'px');
    sky.classList.toggle('vaart-krap', clear < 94);
  };
  const resize = new ResizeObserver(layout);
  [hero, orb, bar, hero.querySelector('.hero-inner'), hero.querySelector('.hero-title')].forEach(el => resize.observe(el));
  layout();

  let paused = false, inView = false;
  setAction('pause');
  const update = () => sky.classList.toggle('vaart-stil', paused || !inView || document.hidden);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  });
  observer.observe(hero);
  control.addEventListener('click', () => {
    paused = !paused;
    setAction(paused ? 'resume' : 'pause');
    update();
  }, {signal});
  document.addEventListener('visibilitychange', update, {signal});
  signal.addEventListener('abort', () => {
    resize.disconnect();
    observer.disconnect();
    badge.remove();
    sky.remove();
  }, {once:true});
};
