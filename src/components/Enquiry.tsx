import { useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { PRICING_PACKAGES, SERVICES_DATA } from '../data/content';
import { createEnquiry, enquiryEmail, STUDIO_EMAIL } from '../utils/enquiry';
import type { EnquirySelection } from '../utils/enquiry';
import { getWhatsAppUrl, WHATSAPP_PHONE_DISPLAY } from '../utils/whatsapp';

export function Enquiry({ selection, onSelection }: { selection: EnquirySelection; onSelection: (next: EnquirySelection) => void }) {
  const [requirements, setRequirements] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [preview, setPreview] = useState(false);
  const message = createEnquiry(selection, requirements, budget, timeline);
  const value = selection.packageId ? `package:${selection.packageId}` : selection.service ? `service:${selection.service}` : '';
  return <section id="contact" className="chapter connection"><div className="chapter-inner contact-layout">
    <header className="chapter-heading"><p className="eyebrow">Contact</p><h2>Tell me what you’re building</h2>
      <p>Share what you need, when you need it and what you’ve budgeted. If you’re outside India, include your time zone or preferred meeting window.</p>
      <div className="contact-links"><a href={`mailto:${STUDIO_EMAIL}`}><Mail/>{STUDIO_EMAIL}</a><a href={getWhatsAppUrl()}><ArrowUpRight/>WhatsApp {WHATSAPP_PHONE_DISPLAY}</a><a href="tel:+917418562267"><Phone/>Call +91 7418 562 267</a></div>
    </header>
    <form className="enquiry-form" onSubmit={event=>{event.preventDefault(); if(message) setPreview(true);}}>
      <label htmlFor="enquiry-service">Service or package</label>
      <select id="enquiry-service" required value={value} onChange={event=>{
        const [type,id]=event.target.value.split(':');
        onSelection(type==='package'?{packageId:id}:{service:id});
        setPreview(false);
      }}>
        <option value="">Choose an option</option>
        <optgroup label="Services">{SERVICES_DATA.map(item=><option key={item.id} value={`service:${item.id}`}>{item.title}</option>)}</optgroup>
        <optgroup label="Packages">{PRICING_PACKAGES.map(item=><option key={item.id} value={`package:${item.id}`}>{item.title}</option>)}</optgroup>
      </select>
      <label htmlFor="enquiry-requirements">Project requirements</label>
      <textarea id="enquiry-requirements" rows={4} required maxLength={500} value={requirements} onChange={event=>{
        event.target.setCustomValidity(event.target.value && !event.target.value.trim() ? 'Enter a brief description of your project.' : '');
        setRequirements(event.target.value); setPreview(false);
      }}/>
      <div className="form-pair"><div><label htmlFor="enquiry-budget">Budget <span>(optional)</span></label><select id="enquiry-budget" value={budget} onChange={event=>{setBudget(event.target.value); setPreview(false);}}><option value="">Prefer to discuss</option><option>Under ₹10,000</option><option>₹10,000–₹25,000</option><option>₹25,000–₹50,000</option><option>₹50,000+</option></select></div>
      <div><label htmlFor="enquiry-timeline">Timeline <span>(optional)</span></label><input id="enquiry-timeline" maxLength={80} value={timeline} onChange={event=>{setTimeline(event.target.value);setPreview(false);}}/></div></div>
      <button className="night-button" type="submit">Prepare enquiry <ArrowUpRight size={16}/></button>
      {preview && message && <div className="enquiry-preview" role="region" aria-label="Enquiry preview"><p role="status">Draft ready to review. Choose where to open it.</p><pre>{message}</pre><div className="link-row"><a className="studio-link" href={getWhatsAppUrl(message)} target="_blank" rel="noreferrer">Open WhatsApp draft <ArrowUpRight/></a><a className="studio-link" href={enquiryEmail(message)}>Open email draft <ArrowUpRight/></a></div></div>}
    </form>
  </div></section>;
}
