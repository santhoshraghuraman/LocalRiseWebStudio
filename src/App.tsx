import { memo, Suspense, useCallback, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Bot, Code2, Globe2, Megaphone, Smartphone, ShoppingBag, Workflow } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Waterfront } from './components/Waterfront';
import { Enquiry } from './components/Enquiry';
import { PROJECTS_DATA, FEATURED_PROJECT_NEARVA, SERVICES_DATA, PRICING_PACKAGES, PRICING_CATEGORIES, SEPARATE_CHARGES_DATA, PROCESS_STEPS, EXPERIENCES_DATA, WHY_US_POINTS } from './data/content';
import { STUDIO_EMAIL } from './utils/enquiry';
import type { EnquirySelection } from './utils/enquiry';
import { getWhatsAppUrl, WHATSAPP_PHONE_DISPLAY } from './utils/whatsapp';
import './components/chapters.css';
import './components/release-art.css';

const serviceIcons = [Globe2, Smartphone, ShoppingBag, Megaphone, Workflow, Bot];
const technologies = [
  ['Web interfaces', 'React · Next.js · Vite · Tailwind CSS'],
  ['Backend and data', 'Node.js · Express · Python · FastAPI · PostgreSQL · MongoDB · Firebase'],
  ['Integrations and delivery', 'Google Maps API · n8n · WhatsApp Cloud API · Gemini API · Git · Vercel'],
];

const PackageCard = memo(function PackageCard({item, hidden, onSelect}: {
  item: (typeof PRICING_PACKAGES)[number];
  hidden: boolean;
  onSelect: (next: EnquirySelection) => void;
}) {
  return <article className="package" data-price-kind={item.isStartingPrice ? "starting" : "fixed"} data-package={item.id} hidden={hidden}>
            <h3>{item.title}</h3><p className="package-price">{item.price}{item.isStartingPrice && !item.price.includes('+') ? '+' : ''}</p><p className="price-kind">{item.isStartingPrice ? 'Starting price' : 'Fixed package'}</p>
            {item.tagline&&<p>{item.tagline}</p>}
            <details><summary>Inclusions and terms</summary><ul>{item.features.map(feature=><li key={feature}>{feature}</li>)}</ul>{item.disclaimer&&<p>{item.disclaimer}</p>}</details>
            <a className="studio-link" href="#contact" onClick={()=>onSelect({packageId:item.id})}>Enquire about this package <ArrowRight /></a>
          </article>;
});

export function App() {
  const [category, setCategory] = useState('all');
  const [selection, setSelection] = useState<EnquirySelection>({});
  const scene = useRef<HTMLDivElement>(null);
  const nearva = FEATURED_PROJECT_NEARVA;

  const selectEnquiry = useCallback((next: EnquirySelection) => setSelection(next), []);
  return <div className="studio-shell" ref={scene}>
    <Waterfront scene={scene} />
    <a className="skip-link" href="#main">Skip to content</a>
    <Navbar />
    <main id="main" tabIndex={-1}>
      <Hero />
      <Suspense fallback={null}>
      <section id="portfolio" className="chapter discovery">
        <div className="chapter-inner">
          <header className="chapter-heading"><p className="eyebrow">Selected work</p><h2>Explore the work</h2></header>
          <article className="nearva-story">
            <div><h3>Nearva</h3><p>Location-based service discovery and marketplace browsing.</p>
              <details><summary>Project details</summary><p>Explore local service discovery, location-based search and the marketplace interface.</p><p className="tech-line">{nearva.tags.join(' · ')}</p></details>
              <a className="studio-link" href={nearva.liveUrl} target="_blank" rel="noreferrer">Open Nearva <ArrowUpRight /></a>
            </div>
            <div className="story-devices">
              <figure className="story-laptop"><img src="/nearva-desktop.webp" width="1280" height="800" loading="lazy" alt="Nearva desktop website showing its local service search"/></figure>
            </div>
          </article>
          <div className="project-gallery">{PROJECTS_DATA.map(project => <article key={project.id}>
            <a className="project-shot" href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.name}`}><img src={project.image} loading="lazy" alt={`${project.name} website preview`}/></a>
            <div className="project-caption"><h3>{project.name}</h3><a className="studio-link icon-link" aria-label={`Visit ${project.name}`} href={project.liveUrl} target="_blank" rel="noreferrer"><ArrowUpRight /></a></div>
            <details><summary>Project details</summary><p>{project.description}</p><p className="tech-line">{project.tags.join(' · ')}</p></details>
          </article>)}</div>
        </div>
      </section>
      </Suspense>
      <Suspense fallback={null}>
      <section id="services" className="chapter expertise">
        <div className="chapter-inner">
          <header className="chapter-heading"><p className="eyebrow">Services</p><h2>What I can build for you</h2></header>
          <div className="service-grid">{SERVICES_DATA.map((service, index) => {
            const Icon = serviceIcons[index] ?? Code2;
            return <article key={service.id}><span className="service-emblem"><Icon aria-hidden="true"/></span><h3>{service.title}</h3><p>{service.description}</p>
              <div className="link-row"><a className="studio-link" href="#pricing" onClick={()=>setCategory(service.pricingCategoryId)}>View packages <ArrowDown /></a><a className="studio-link" href="#contact" onClick={()=>selectEnquiry({service:service.id})}>Enquire <ArrowRight /></a></div>
            </article>;
          })}</div>
          <div className="technology"><h3>Technologies used in my work</h3><dl>{technologies.map(([label, stack])=><div key={label}><dt>{label}</dt><dd>{stack}</dd></div>)}</dl></div>
        </div>
      </section>
      </Suspense>
      <Suspense fallback={null}>
      <section id="pricing" className="chapter clarity">
        <div className="chapter-inner">
          <header className="chapter-heading"><p className="eyebrow">Pricing in INR</p><h2>Packages and pricing</h2><p>Review package inclusions and separate charges before requesting a written quote.</p></header>
          <fieldset className="package-filter"><legend>Filter packages</legend>{PRICING_CATEGORIES.map(item=><label key={item.id}><input type="radio" name="package-category" checked={category===item.id} onChange={()=>setCategory(item.id)}/><span>{item.label}</span></label>)}</fieldset>
          <div className="pricing-tools">
            <label className="mobile-package-filter">Package category
              <select value={category} onChange={event=>setCategory(event.target.value)}>
                {PRICING_CATEGORIES.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <p aria-live="polite">{PRICING_PACKAGES.filter(item=>category==='all'||item.categoryId===category).length} packages shown</p>
            <a className="studio-link" href="#separate-charges">Separate charges <ArrowDown /></a>
          </div>
          <div className="package-grid">{PRICING_PACKAGES.map(item=><Suspense key={item.id} fallback={null}><PackageCard item={item} hidden={category!=='all'&&item.categoryId!==category} onSelect={selectEnquiry}/></Suspense>)}</div>
          <details id="separate-charges" className="extra-costs"><summary>Separate charges and exclusions</summary><p>Package prices cover the agreed scope. Separate and third-party charges apply unless included in the written quotation. Publishing already included in the quotation is charged once.</p><dl>{SEPARATE_CHARGES_DATA.map(item=><div key={item.id}><dt>{item.title} <strong>{item.cost}</strong></dt><dd>{item.description}</dd></div>)}</dl></details>
        </div>
      </section>
      </Suspense>
      <Suspense fallback={null}>
      <section id="process" className="chapter clarity">
        <div className="chapter-inner"><header className="chapter-heading"><p className="eyebrow">Development process</p><h2>From first conversation to launch</h2></header>
          <ol className="process-line">{PROCESS_STEPS.map(step=><li key={step.number}><span className="step-marker" aria-hidden="true">{step.number}</span><h3>{step.title}</h3><p>{step.description}</p><ul>{step.deliverables.map(item=><li key={item}>{item}</li>)}</ul></li>)}</ol>
        </div>
      </section>
      </Suspense>
      <Suspense fallback={null}>
      <section id="about" className="chapter connection">
        <div className="chapter-inner founder-layout"><header className="chapter-heading"><p className="eyebrow">Founder</p><h2>Santhosh R</h2><p>Freelance Web &amp; Mobile App Developer</p></header>
          <div><p className="founder-intro">I run Local Rise Web Studio as an independent software development business. I work directly with clients to understand what they need, agree on the scope, and build software they can use and maintain.</p>
            <div id="experience">{EXPERIENCES_DATA.map(item=><details key={item.id}><summary>{item.role} · {item.company}</summary><p>{item.period}</p><p>{item.id==='nearva-exp'?'I work on Nearva’s local search, location indexing and marketplace flows.':'My freelance work includes business websites, portfolios, e-commerce, CRM foundations and workflow automation.'}</p><p className="tech-line">{item.tags.join(' · ')}</p></details>)}</div>
            <details><summary>How I work with clients</summary><ul>{WHY_US_POINTS.map(item=><li key={item.title}><strong>{item.title}</strong><p>{item.description}</p></li>)}</ul></details>
          </div>
        </div>
      </section>
      </Suspense>
      <Suspense fallback={null}><Enquiry selection={selection} onSelection={selectEnquiry}/></Suspense>
    </main>
    <footer id="waterfront-footer" className="studio-footer"><div className="chapter-inner footer-grid">
      <div><a href="#home"><img src="/brand/logo-horizontal-dark.webp" width="185" height="48" alt="Local Rise Web Studio"/></a><p>Independent software development studio</p></div>
      <nav aria-label="Footer navigation"><a href="#portfolio">Work</a><a href="#services">Services</a><a href="#pricing">Pricing</a><a href="#process">Process</a><a href="#about">Founder</a><a href="#contact">Contact</a></nav>
      <div className="footer-contact"><a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a><a href={getWhatsAppUrl()}>{WHATSAPP_PHONE_DISPLAY}</a><a className="studio-link" href="#home">Back to top <ArrowUp /></a></div>
      <p className="copyright">© 2026 Local Rise Web Studio. All rights reserved.</p>
    </div></footer>
  </div>;
}

export default App;
