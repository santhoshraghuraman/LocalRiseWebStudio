import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { water } from './waterRenderer';
import './cinematic.css';

// Shared lighting presets for the chapter currently crossing the viewport.
const states = [
  ['home', .38], ['portfolio', .61], ['services', .53], ['pricing', .34],
  ['process', .48], ['about', .42], ['experience', .41], ['contact', .32], ['waterfront-footer', .25],
] as const;

export function Waterfront({scene}:{scene:RefObject<HTMLElement|null>}){
  const poster=useRef<HTMLImageElement>(null);
  const surface=useRef<HTMLCanvasElement>(null);
  const compactSurface=useRef<HTMLCanvasElement>(null);
  const world=useRef<HTMLDivElement>(null);
  const skip=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const element=scene.current,image=poster.current,canvas=surface.current,layer=world.current,skipButton=skip.current,compactCanvas=compactSurface.current;
    if(!element||!image||!canvas||!layer||!skipButton||!compactCanvas)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const desktop=matchMedia('(min-width: 601px)');
    const touchOnly=matchMedia('(pointer: coarse) and (hover: none)');
    const fullWater = () => desktop.matches && !touchOnly.matches;
    const device = navigator as Navigator & {deviceMemory?: number;connection?: {saveData?: boolean}};
    let compactReady = false;
    const compactGateway = () => compactReady && (touchOnly.matches || innerWidth < 601)
      && !device.connection?.saveData && navigator.hardwareConcurrency >= 4
      && (device.deviceMemory ?? 4) >= 4;
    const eligible = () => fullWater() || compactGateway();
    let ready=false,visible=false,disposed=false,pending=false,attempted=false;
    let worker: Worker | undefined;
    let compactAttempted=false;
    let width=1,height=1;
    let renderer:ReturnType<typeof water>;
    let arrivalAllowed = !location.hash && scrollY < 32 && !device.connection?.saveData;
    const sessionKey = 'local-rise-gateway-v1';
    try { if(sessionStorage.getItem(sessionKey)) arrivalAllowed=false; } catch { /* Optional storage. */ }
    const finish = () => {
      arrivalAllowed=false;
      element.dataset.arrival='settled';
      const restoreFocus=document.activeElement===skipButton;
      skipButton.hidden=true;
      if(worker){worker.terminate();worker=undefined;compactCanvas.hidden=true;}
      if(!fullWater()){renderer?.stop();canvas!.hidden=true;}
      if(restoreFocus){
        document.getElementById('main')?.focus({preventScroll:true});
      }
    };
    const interrupt = () => {
      arrivalAllowed=false;
      if(worker)finish();
      else if(element.dataset.arrival==='playing')renderer?.finishArrival();
      else if(!skipButton.hidden)finish();
    };
    const markArrival = () => {
      arrivalAllowed=false;
      try { sessionStorage.setItem(sessionKey,'1'); } catch { /* Optional storage. */ }
      element.dataset.arrival='playing';
      skipButton.hidden=false;
      return true;
    };
    const key = (event: KeyboardEvent) => {
      if(event.key==='Escape' || (event.key!=='Tab' && event.target!==skipButton)) interrupt();
    };
    window.addEventListener('keydown',key);
    const touch = (event: PointerEvent) => { if(event.target!==skipButton) interrupt(); };
    window.addEventListener('pointerdown',touch,{passive:true});
    window.addEventListener('hashchange',interrupt);
    skipButton.addEventListener('click',interrupt);
    const focusSite = (event: FocusEvent) => {
      if(event.target!==skipButton && element.dataset.arrival==='playing')interrupt();
    };
    element.addEventListener('focusin',focusSite);
    const size=()=>renderer?.size(width,height);
    function prepareCompact() {
      if(compactAttempted || !arrivalAllowed || scrollY>=32 || !compactCanvas) return;
      compactAttempted=true;
      try {
        worker=new Worker(new URL('./waterWorker.ts',import.meta.url),{type:'module'});
        worker.onerror=()=>finish();
        worker.onmessage=({data})=>{
          if(data!=='ready' || disposed || !arrivalAllowed || !visible || document.hidden || reduced.matches){
            finish();
            return;
          }
          const epoch=performance.timeOrigin+performance.now();
          markArrival();
          compactCanvas.hidden=false;
          worker?.postMessage({type:'start',epoch});
        };
        const canvas=compactCanvas.transferControlToOffscreen();
        skipButton!.hidden=false;
        worker.postMessage({type:'prepare',canvas,width,height},[canvas]);
      } catch {
        finish();
      }
    }
    const pointer = matchMedia('(pointer: fine) and (hover: hover)');
    let pointerX=0,pointerY=0;
    function place(){
      if(!layer || reduced.matches || !eligible())return;
      layer.style.setProperty('--world-x',String(pointerX)+'px');
      layer.style.setProperty('--world-y',String(pointerY+Math.min(3,scrollY*.003))+'px');
    }
    const scroll=()=>{
      if(!visible || reduced.matches)return;
      if(scrollY>32)interrupt();
      renderer?.scroll(scrollY);
      place();
    };
    const move=(event:PointerEvent)=>{
      if(!visible||!pointer.matches||!eligible()||reduced.matches)return;
      pointerX=(event.clientX/innerWidth-.5)*5;
      pointerY=(event.clientY/innerHeight-.5)*3;
      place();
    };
    const center=()=>{pointerX=pointerY=0;place();};
    let chapters: IntersectionObserver | undefined;
    const watchChapters = () => {
      chapters?.disconnect();
      const margin = Math.round(innerHeight * .42);
      chapters = new IntersectionObserver(entries => {
        const current = entries.find(entry => entry.isIntersecting);
        const state = states.find(([id]) => id === current?.target.id);
        if(state){
          layer.dataset.chapter = state[0];
          layer.style.setProperty('--chapter-light', String(state[1]));
        }
      }, { rootMargin: `-${margin}px 0px -${margin}px 0px` });
      for(const [id] of states){
        const section = document.getElementById(id);
        if(section) chapters.observe(section);
      }
    };
    watchChapters();
    window.addEventListener('resize', watchChapters, { passive:true });
    window.addEventListener('pointermove',move,{passive:true});
    element.addEventListener('pointerleave',center);
    async function update(){
      const motion=visible&&!document.hidden&&!reduced.matches;
      element!.classList.toggle('moving',motion);
      if(!motion||!eligible()){
        renderer?.stop();canvas!.hidden=true;
        if(!skipButton!.hidden)interrupt();
        return;
      }
      if(!fullWater()&&!arrivalAllowed&&element!.dataset.arrival!=='playing')return;
      if(!ready||pending)return;
      if(!fullWater() && 'transferControlToOffscreen' in compactCanvas! && typeof Worker !== 'undefined'){
        prepareCompact();
        return;
      }
      if(!renderer&&!attempted){
        attempted=pending=true;
        try{
          await image!.decode();
          const module=await import('./waterRenderer');
          if(!disposed){
            renderer=module.water(canvas!,image!,!fullWater());
            if(renderer && arrivalAllowed && visible && !document.hidden && !reduced.matches && eligible()){
              const gateway = new Image();
              gateway.src = fullWater() ? (innerWidth >= 1800 ? '/gateway/waterfront-large.webp' : '/gateway/waterfront.webp') : '/gateway/waterfront-small.webp';
              skipButton!.hidden=false;
              try {
                await gateway.decode();
                if(!disposed && visible && !document.hidden && !reduced.matches && eligible() && arrivalAllowed && scrollY<32 && renderer.arrive(gateway,finish)){
                  markArrival();
                  canvas!.hidden=false;
                  size();
                  renderer.start();
                }else if(!disposed && !skipButton!.hidden)finish();
              }catch{if(!disposed && !skipButton!.hidden)finish();}
            }
          }
        }catch{ /* The poster remains visible. */ }
        finally{pending=false;}
      }
      if(!renderer||disposed||!visible||document.hidden||reduced.matches||!eligible())return;
      if(!fullWater()&&element!.dataset.arrival!=='playing')return;
      if(canvas!.hidden){canvas!.hidden=false;size();}
      scroll();renderer.start();
    }
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;void update();});
    const resize=new ResizeObserver(([entry])=>{
      width=entry.contentRect.width;
      height=entry.contentRect.height;
      size();
      worker?.postMessage({type:'resize',width,height});
    });
    intersection.observe(element);resize.observe(layer);
    let idle=0, probeFrame=0;
    const prepare = () => {
      if(fullWater() || !arrivalAllowed || reduced.matches || document.hidden){
        ready=true;
        void update();
        return;
      }
      // Sample real compositor cadence before allocating a GPU context on touch screens.
      let previous=0, samples=0, delayed=0;
      const probe = (now:number) => {
        if(disposed)return;
        if(!arrivalAllowed || document.hidden || reduced.matches){ready=true;void update();return;}
        if(previous){
          samples++;
          if(now-previous>29)delayed++;
        }
        previous=now;
        if(samples<24){
          probeFrame=requestAnimationFrame(probe);
          return;
        }
        compactReady=delayed<3;
        ready=true;
        void update();
      };
      probeFrame=requestAnimationFrame(probe);
    };
    const afterLoad = () => {
      if((fullWater() || arrivalAllowed) && 'requestIdleCallback' in window){
        idle=window.requestIdleCallback(prepare);
      }else{
        prepare();
      }
    };
    if(document.readyState==='complete')afterLoad();else window.addEventListener('load',afterLoad,{once:true});
    reduced.addEventListener('change',update);desktop.addEventListener('change',update);touchOnly.addEventListener('change',update);
    const contextLost = (event: Event) => { event.preventDefault(); renderer?.dispose(); canvas.hidden=true; };
    const contextRestored = () => { renderer=undefined; attempted=false; void update(); };
    canvas.addEventListener('webglcontextlost',contextLost); canvas.addEventListener('webglcontextrestored',contextRestored);
    document.addEventListener('visibilitychange',update);window.addEventListener('scroll',scroll,{passive:true});
    return ()=>{
      disposed=true;worker?.terminate();cancelAnimationFrame(probeFrame);if(idle)window.cancelIdleCallback(idle);intersection.disconnect();resize.disconnect();chapters?.disconnect();
      window.removeEventListener('resize',watchChapters);
      window.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',center);renderer?.dispose();
      reduced.removeEventListener('change',update);desktop.removeEventListener('change',update);touchOnly.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);window.removeEventListener('scroll',scroll);
      window.removeEventListener('load',afterLoad);
      window.removeEventListener('keydown',key);
      window.removeEventListener('pointerdown',touch);
      window.removeEventListener('hashchange',interrupt);
      skipButton.removeEventListener('click',interrupt);element.removeEventListener('focusin',focusSite);
      canvas.removeEventListener('webglcontextlost',contextLost); canvas.removeEventListener('webglcontextrestored',contextRestored);
    };
  },[scene]);
  return <>
  <div className="night-world" ref={world} data-chapter="home" aria-hidden="true">
    <picture className="night-art"><source media="(max-width:600px)" srcSet="/waterfront-mobile.webp"/><img ref={poster} src="/waterfront.webp" alt="" fetchPriority="high"/></picture>
    <canvas ref={surface} className="night-water" aria-hidden="true" hidden/>
    <canvas ref={compactSurface} className="night-water" aria-hidden="true" hidden/>
    <div className="world-illumination"/>
    <div className="gateway-brand">
      <img className="arrival-mark" src="/brand/logo-horizontal-dark.webp" alt="" width="460" height="123"/>
      <div className="gateway-identity"><strong>Santhosh R</strong><span>Freelance Web &amp; Mobile App Developer</span></div>
    </div>
    <div className="night-atmos" aria-hidden="true"><i/><b/></div>
  </div>
  <button ref={skip} className="arrival-skip" type="button" hidden>Skip intro</button>
  </>;
}
