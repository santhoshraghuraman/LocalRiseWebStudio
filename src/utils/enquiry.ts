import { PRICING_PACKAGES, SERVICES_DATA } from '../data/content';

export const STUDIO_EMAIL = 'localrise.webstudio@gmail.com';
export type EnquirySelection = { service?: string; packageId?: string };

export function createEnquiry(selection: EnquirySelection, requirements: string, budget: string, timeline: string) {
  const details = requirements.trim();
  if (!details || details.length > 500) return null;
  const service = SERVICES_DATA.find(item => item.id === selection.service);
  const selected = PRICING_PACKAGES.find(item => item.id === selection.packageId);
  if (!service && !selected) return null;
  const lines = ['Hi Local Rise Web Studio, I’d like to discuss a project.',
    selected ? `Package: ${selected.title} (${selected.isStartingPrice ? 'starting at ' : 'fixed package '}${selected.price})` : `Service: ${service!.title}`,
    `Requirements: ${details}`];
  if (budget) lines.push(`Budget: ${budget}`);
  if (timeline.trim()) lines.push(`Timeline: ${timeline.trim()}`);
  return lines.join('\n');
}

export function enquiryEmail(message: string) {
  return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent('Project enquiry — Local Rise Web Studio')}&body=${encodeURIComponent(message.replace(/\n/g, '\r\n'))}`;
}
