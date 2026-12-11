import React, { memo, useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { getWhatsAppUrl } from '../utils/whatsapp';

const links = [['Home','home'],['Work','portfolio'],['Services','services'],['Pricing','pricing'],['About','about'],['Contact','contact']];
export const Navbar = memo(function Navbar() {
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState('home');
  const [compact,setCompact] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = links.map(([, id]) => document.getElementById(id)).reverse();
    let frame = 0;
    const update = () => {
      frame = 0;
      setCompact(window.scrollY > 50);
      const current = sections.find(section => section && section.getBoundingClientRect().top <= 160);
      setActive(current?.id ?? 'home');
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    if (window.scrollY) scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [open]);
  return <header className={'night-nav '+(compact?'compact':'')}>
    <a href="#home" aria-label="Local Rise Web Studio home"><img width="164" height="44" src="/brand/logo-horizontal-dark.webp" alt="Local Rise Web Studio"/></a>
    <nav id="night-menu" aria-label="Main navigation" className={open?'open':''}>{links.map(([label,id])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} onClick={()=>{if(open)toggle.current?.focus();setOpen(false)}}>{label}</a>)}</nav>
    <div className="nav-actions"><a href={getWhatsAppUrl()} className="wa" aria-label="WhatsApp Local Rise Web Studio"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg></a><a className="night-button nav-project" href="#contact">Start a Project <ArrowUpRight size={16}/></a>
    <button ref={toggle} className="menu-toggle" aria-label="Toggle navigation" aria-controls="night-menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </header>
});
