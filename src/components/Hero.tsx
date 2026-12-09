import React, { useRef } from 'react';
import { ArrowRight, ArrowUpRight, PenTool, Code2, Layers } from 'lucide-react';
import { FEATURED_PROJECT_NEARVA as project, FOUNDER_HERO as copy } from '../data/content';
import { Waterfront } from './Waterfront';
import './night.css';
import './studio-tokens.css';
import './screen01-art.css';

export function Hero() {
  const scene = useRef<HTMLElement>(null);
  const icons=[PenTool,Code2,Layers];
  return <section id="home" ref={scene} className="night-scene">
    <Waterfront scene={scene}/>
    <div className="night-inner"><div className="night-copy"><p className="eyebrow">{copy.eyebrow}</p>
    <h1><span className="headline-first">{copy.headline[0]}</span> <span>{copy.headline[1]}</span></h1><p className="intro-copy">{copy.description}</p>
    <div className="hero-actions"><a href="#contact" className="night-button">Start your project <ArrowRight size={18}/></a><a href="#portfolio" className="night-button secondary">Explore my work <ArrowUpRight size={17}/></a></div>
    <ul className="capabilities">{copy.capabilities.map((label,i)=>{const Icon=icons[i];return <li key={label}><Icon size={19}/>{label}</li>})}</ul></div>
    <article className="night-feature"><div><p className="eyebrow">Featured work</p><h2>{project.name}</h2><p>{copy.projectDescription}</p><a className="project-link" href={project.liveUrl} target="_blank" rel="noreferrer">Explore project <ArrowUpRight size={17}/></a></div>
    <div className="devices" aria-hidden="true"><div className="laptop"><img src="/nearva-desktop.webp" alt=""/></div><img className="phone" src="/portfolio/nearva-phone-crop.webp" alt=""/></div></article></div>
  </section>
}
