/* Horizon · 31 oktober. Alleen kinderen van de bestaande Nova bewegen mee. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);

  window.HorizonDecor.halloween = ({ kind, orb, bar, mark, layer,signal,control,setAction}) => {
    if (signal.aborted || kind !== 'halloween') return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const add = (parent, name, tag = 'span') => {
      const node = document.createElement(tag);
      node.className = 'okt-' + name;
      parent.append(node);
      return node;
    };
    const art = (name, file) => {
      const img = new Image();
      img.className = 'okt-' + name;
      img.alt = '';
      img.draggable = false;
      img.src = new URL(file + '.webp', base);
      return img;
    };
    const hat = art('hoed', 'vilt');
    if (bar.contains(mark)) mark.append(hat);
    const night = add(layer, 'nacht');
    const stage = add(orb, 'toneel');

    let inView = false, paused = false, ready = false;
    function sync() {
      if (signal.aborted) return;
      if (reduce.matches && paused) {
        paused = false;
      }
      stage.classList.toggle('okt-stil', paused || !inView || document.hidden);
      setAction(ready && !reduce.matches ? (paused ? 'resume' : 'pause') : '');
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(orb);
    control.addEventListener('click', () => {
      paused = !paused;
      sync();
    }, { signal });
    document.addEventListener('visibilitychange', sync, { signal });
    reduce.addEventListener('change', sync, { signal });
    signal.addEventListener('abort', () => {
      observer.disconnect();
      for (const node of [hat, night, stage]) node.remove();
    }, { once: true });
    sync();

    // De drie bestanden mogen onafhankelijk mislukken. Wacht met de opening tot
    // de twee helften scherp zijn, ook bij een eerste bezoek over traag internet.
    const bowl = art('schil', 'pompoen');
    const lid = art('deksel', 'steel');
    const wing = art('slag', 'vleugels');
    Promise.allSettled([bowl.decode(), lid.decode(), wing.decode()]).then(([a, b, c]) => {
      if (signal.aborted) return;
      if (a.status === 'fulfilled' && b.status === 'fulfilled') {
        const fruit = add(stage, 'pompoen');
        fruit.append(bowl, lid);
        // Vonkjes komen uit de opening, met een verschillende hoek en stijgsnelheid.
        const sparks = add(stage, 'vonken');
        for (let i = 0; i < 17; i++) {
          const spark = add(sparks, 'vonk');
          spark.style.setProperty('--dx', (Math.sin(i * 2.4) * (8 + 1.7 * i)) + '%');
          spark.style.setProperty('--dy', -(10 + (i * 13) % 31) + '%');
          spark.style.animationDelay = (2.43 + (i * 7) % 17 * .053) + 's';
        }
      }
      if (c.status === 'fulfilled') {
        for (const route of ['links', 'rechts', 'hoog']) {
          const bat = add(stage, route);
          add(bat, 'vlerk').append(wing.cloneNode());
        }
        ready = true;
      }
      sync();
    });
  };
})();
