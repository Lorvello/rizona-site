/* <div data-flux> in a square container with a width set by the design. */
(()=>{
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const el=document.querySelector('[data-flux]');
 if(!el)return;
 const img=new Image(),c=document.createElement('canvas');
 img.alt='';img.src='assets/brand/flux.webp';el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{display:'grid',aspectRatio:'1'});
 for(const child of [img,c]){child.style.cssText='grid-area:1/1;width:100%;height:100%;min-width:0;min-height:0;align-self:stretch;pointer-events:none;';el.append(child)}
 let scene,inView=false,stop=false,lost=false,playing=false;
 function fallback(){lost=true;img.style.opacity='1';c.style.opacity='0'}
 function render(){
   const active=!motion.matches&&inView&&!document.hidden&&!stop&&!lost;
   if(active&&!scene){
     try{
       if(!window.Rizona3D||!c.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return fallback();
       scene=Rizona3D.createOrbScene(c,fallback,null,1);img.style.opacity='0';
     }catch{return fallback()}
   }
   if(scene&&active!==playing){playing=active;scene.setPlaying(active)}
 }
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;render()}).observe(el);
 motion.addEventListener('change',render);
 document.addEventListener('visibilitychange',render);
 window.pauseFlux=v=>{stop=v;render()};
})();
