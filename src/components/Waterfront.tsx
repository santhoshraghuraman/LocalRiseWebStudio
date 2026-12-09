import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { water } from './waterRenderer';

export function Waterfront({scene}:{scene:RefObject<HTMLElement|null>}){
  const poster=useRef<HTMLImageElement>(null);
  const surface=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const element=scene.current,image=poster.current,canvas=surface.current;
    if(!element||!image||!canvas)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const desktop=matchMedia('(min-width: 601px)');
    let ready=false,visible=false,disposed=false,pending=false,attempted=false;
    let renderer:ReturnType<typeof water>;
    const size=()=>renderer?.size(element.clientWidth,element.clientHeight);
    const scroll=()=>renderer?.scroll(scrollY);
    async function update(){
      const motion=visible&&!document.hidden&&!reduced.matches;
      element!.classList.toggle('moving',motion);
      if(!motion||!desktop.matches){renderer?.stop();canvas!.hidden=true;return;}
      if(!ready||pending)return;
      if(!renderer&&!attempted){
        attempted=pending=true;
        try{
          await image!.decode();
          const module=await import('./waterRenderer');
          if(!disposed)renderer=module.water(canvas!,image!);
        }catch{ /* The poster remains visible. */ }
        finally{pending=false;}
      }
      if(!renderer||disposed||!visible||document.hidden||reduced.matches||!desktop.matches)return;
      if(canvas!.hidden){canvas!.hidden=false;size();}
      scroll();renderer.start();
    }
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;void update();});
    const resize=new ResizeObserver(size);
    intersection.observe(element);resize.observe(element);
    let timer=0;
    const afterLoad=()=>{timer=window.setTimeout(()=>{ready=true;void update();},1600);};
    if(document.readyState==='complete')afterLoad();else window.addEventListener('load',afterLoad,{once:true});
    reduced.addEventListener('change',update);desktop.addEventListener('change',update);
    document.addEventListener('visibilitychange',update);window.addEventListener('scroll',scroll,{passive:true});
    return ()=>{
      disposed=true;clearTimeout(timer);intersection.disconnect();resize.disconnect();renderer?.dispose();
      reduced.removeEventListener('change',update);desktop.removeEventListener('change',update);
      document.removeEventListener('visibilitychange',update);window.removeEventListener('scroll',scroll);
      window.removeEventListener('load',afterLoad);
    };
  },[scene]);
  return <>
    <picture className="night-art"><source media="(max-width:600px)" srcSet="/waterfront-mobile.webp"/><img ref={poster} src="/waterfront.webp" alt="" fetchPriority="high"/></picture>
    <canvas ref={surface} className="night-water" aria-hidden="true" hidden/>
    <div className="night-atmos" aria-hidden="true"><i/><b/></div>
  </>;
}

