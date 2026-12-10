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
  const world=useRef<HTMLDivElement>(null);
  const skip=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const element=scene.current,image=poster.current,canvas=surface.current,layer=world.current,skipButton=skip.current;
    if(!element||!image||!canvas||!layer||!skipButton)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const desktop=matchMedia('(min-width: 601px)');
    const touchOnly=matchMedia('(pointer: coarse) and (hover: none)');
    const eligible = () => desktop.matches && !touchOnly.matches;
    let ready=false,visible=false,disposed=false,pending=false,attempted=false;
    let renderer:ReturnType<typeof water>;
    let arrivalAllowed = !location.hash && scrollY < 32;
    const finish = () => {
      element.dataset.arrival='settled';
      const restoreFocus=document.activeElement===skipButton;
      skipButton.hidden=true;
      if(restoreFocus){
        document.getElementById('main')?.focus({preventScroll:true});
      }
    };
    const interrupt = () => {
      arrivalAllowed=false;
      renderer?.finishArrival();
    };
    const markArrival = () => {
      if(!arrivalAllowed || scrollY>=32)return;
      arrivalAllowed=false;
      try{
        if(sessionStorage.getItem('local-rise-arrival-v1'))return;
        sessionStorage.setItem('local-rise-arrival-v1','1');
      }catch{ /* Storage can be restricted. The experience remains optional. */ }
      element.dataset.arrival='playing';
      skipButton.hidden=false;
      renderer?.arrive(finish);
    };
    const key = (event: KeyboardEvent) => {
      if(event.key==='Escape' || (event.key!=='Tab' && event.target!==skipButton)) interrupt();
    };
    window.addEventListener('keydown',key);
    const touch = (event: PointerEvent) => { if(event.target!==skipButton) interrupt(); };
    window.addEventListener('pointerdown',touch,{passive:true});
    window.addEventListener('hashchange',interrupt);
    skipButton.addEventListener('click',interrupt);
    const size=()=>renderer?.size(layer.clientWidth,layer.clientHeight);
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
      if(!motion||!eligible()){renderer?.stop();canvas!.hidden=true;return;}
      if(!ready||pending)return;
      if(!renderer&&!attempted){
        attempted=pending=true;
        try{
          await image!.decode();
          const module=await import('./waterRenderer');
          if(!disposed){
            renderer=module.water(canvas!,image!);
            if(renderer && visible && !document.hidden && !reduced.matches && eligible())markArrival();
          }
        }catch{ /* The poster remains visible. */ }
        finally{pending=false;}
      }
      if(!renderer||disposed||!visible||document.hidden||reduced.matches||!eligible())return;
      if(canvas!.hidden){canvas!.hidden=false;size();}
      scroll();renderer.start();
    }
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;void update();});
    const resize=new ResizeObserver(size);
    intersection.observe(element);resize.observe(layer);
    let timer=0, idle=0;
    const prepare = () => { ready=true; void update(); };
    const afterLoad = () => {
      timer=window.setTimeout(()=>{
        if(eligible() && 'requestIdleCallback' in window){
          idle=window.requestIdleCallback(prepare,{timeout:250});
        }else{
          prepare();
        }
      },750);
    };
    if(document.readyState==='complete')afterLoad();else window.addEventListener('load',afterLoad,{once:true});
    reduced.addEventListener('change',update);desktop.addEventListener('change',update);touchOnly.addEventListener('change',update);
    const contextLost = (event: Event) => { event.preventDefault(); renderer?.stop(); canvas.hidden=true; };
    const contextRestored = () => { renderer=undefined; attempted=false; void update(); };
    canvas.addEventListener('webglcontextlost',contextLost); canvas.addEventListener('webglcontextrestored',contextRestored);
    document.addEventListener('visibilitychange',update);window.addEventListener('scroll',scroll,{passive:true});
    return ()=>{
      disposed=true;clearTimeout(timer);if(idle)window.cancelIdleCallback(idle);intersection.disconnect();resize.disconnect();chapters?.disconnect();
      window.removeEventListener('resize',watchChapters);
      window.removeEventListener('pointermove',move);element.removeEventListener('pointerleave',center);renderer?.dispose();
      reduced.removeEventListener('change',update);desktop.removeEventListener('change',update);touchOnly.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);window.removeEventListener('scroll',scroll);
      window.removeEventListener('load',afterLoad);
      window.removeEventListener('keydown',key);
      window.removeEventListener('pointerdown',touch);
      window.removeEventListener('hashchange',interrupt);
      skipButton.removeEventListener('click',interrupt);
      canvas.removeEventListener('webglcontextlost',contextLost); canvas.removeEventListener('webglcontextrestored',contextRestored);
    };
  },[scene]);
  return <>
  <div className="night-world" ref={world} data-chapter="home" aria-hidden="true">
    <picture className="night-art"><source media="(max-width:600px)" srcSet="/waterfront-mobile.webp"/><img ref={poster} src="/waterfront.webp" alt="" fetchPriority="high"/></picture>
    <canvas ref={surface} className="night-water" aria-hidden="true" hidden/>
    <div className="world-illumination"/>
    <img className="arrival-mark" src="/brand/logo-horizontal-dark.webp" alt="" width="240" height="60"/>
    <div className="night-atmos" aria-hidden="true"><i/><b/></div>
  </div>
  <button ref={skip} className="arrival-skip" type="button" hidden>Skip intro</button>
  </>;
}
