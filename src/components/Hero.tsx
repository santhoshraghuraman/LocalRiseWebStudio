import React, { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, PenTool, Code2, Layers } from 'lucide-react';
import { FEATURED_PROJECT_NEARVA as project, FOUNDER_HERO as copy } from '../data/content';
import './night.css';

export function Hero() {
  const scene = useRef<HTMLElement>(null);
  useEffect(()=>{
    const el = scene.current;
    if (!el) return;
    let visible = true;
    const update = () => el.classList.toggle('moving',visible && !document.hidden);
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; update()});
    observer.observe(el);
    document.addEventListener('visibilitychange',update);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update)};
  },[]);
  const icons=[PenTool,Code2,Layers];
  return <section id="home" ref={scene} className="night-scene">
    <picture className="night-art"><source media="(max-width:600px)" srcSet="/waterfront-mobile.webp"/><img src="/waterfront.webp" alt="" fetchPriority="high"/></picture>
    <div className="night-atmos" aria-hidden="true"><i/><b/><em/></div>
    <div className="night-inner"><div className="night-copy"><p className="eyebrow">{copy.eyebrow}</p>
    <h1>{copy.headline[0]} <span>{copy.headline[1]}</span></h1><p className="intro-copy">{copy.description}</p>
    <div className="hero-actions"><a href="#contact" className="night-button">Start your project <ArrowRight size={18}/></a><a href="#portfolio" className="night-button secondary">Explore my work <ArrowUpRight size={17}/></a></div>
    <ul className="capabilities">{copy.capabilities.map((label,i)=>{const Icon=icons[i];return <li key={label}><Icon size={19}/>{label}</li>})}</ul></div>
    <article className="night-feature"><div><p className="eyebrow">Featured work</p><h2>{project.name}</h2><p>{copy.projectDescription}</p><a className="project-link" href={project.liveUrl} target="_blank" rel="noreferrer">Explore project <ArrowUpRight size={17}/></a></div>
    <div className="devices" aria-hidden="true"><div className="laptop"><img src="/nearva-desktop.webp" alt=""/></div><img className="phone" src={project.image} alt=""/></div></article></div>
  </section>
}
