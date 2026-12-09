import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, MessageCircle, ArrowUpRight } from 'lucide-react';
import { getWhatsAppUrl } from '../utils/whatsapp';

const links = [['Home','home'],['Work','portfolio'],['Services','services'],['Pricing','pricing'],['About','about'],['Contact','contact']];
export function Navbar() {
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState('home');
  const [compact,setCompact] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const scroll = () => {
      setCompact(window.scrollY > 50);
      const current = links.filter(([,id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 160).at(-1);
      setActive(current?.[1] ?? 'home');
    };
    const escape = (e:KeyboardEvent) => { if (open && e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    scroll();
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('keydown',escape);
    return () => { window.removeEventListener('scroll',scroll); window.removeEventListener('keydown',escape); };
  },[open]);
  return <header className={'night-nav '+(compact?'compact':'')}>
    <a href="#home" aria-label="Local Rise Web Studio home"><img width="164" height="44" src="/logo-horizontal-dark.svg" alt="Local Rise Web Studio"/></a>
    <nav id="night-menu" aria-label="Main navigation" className={open?'open':''}>{links.map(([label,id])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined} onClick={()=>{if(open)toggle.current?.focus();setOpen(false)}}>{label}</a>)}</nav>
    <div className="nav-actions"><a href={getWhatsAppUrl()} className="wa" aria-label="WhatsApp Local Rise Web Studio"><MessageCircle size={20}/></a><a className="night-button nav-project" href="#contact">Start a Project <ArrowUpRight size={16}/></a>
    <button ref={toggle} className="menu-toggle" aria-label="Toggle navigation" aria-controls="night-menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </header>
}
