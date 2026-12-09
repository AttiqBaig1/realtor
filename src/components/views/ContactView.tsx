import React from 'react';
import { ContactSection } from '../home/ContactSection';
import { Sparkles, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useRealEstate } from '../../context/RealEstateContext';

export const ContactView: React.FC = () => {
  const { realtorProfile: rp } = useRealEstate();
  const city = rp.city.split(',')[0];
  return (
    <div className="pt-28 pb-24 bg-[#0B0F19] text-[#F8FAFC] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-[#D4AF37] font-bold text-xs uppercase tracking-[0.25em]">
            <Sparkles className="w-4 h-4" />
            <span>Talk to {rp.agentName}</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white leading-tight">
            Let’s Talk About Your Move
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-light">
            Buying, selling or just curious what your home is worth in {city}? Call, text or send a message and you’ll hear back the same day.
          </p>
        </div>

        {/* Office, phone, email and hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: MapPin, t: 'Office', body: rp.address, href: `https://maps.google.com/?q=${encodeURIComponent(rp.address)}` },
            { icon: Phone, t: 'Call or text', body: rp.phone, href: `tel:${rp.phone.replace(/[^0-9+]/g, '')}` },
            { icon: Mail, t: 'Email', body: rp.email, href: `mailto:${rp.email}` },
            { icon: Clock, t: 'Hours', body: 'Mon–Sat 8am–7pm · Sun by appointment', href: '' },
          ].map(c => (
            <a key={c.t} href={c.href || undefined} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer"
              className="p-6 rounded-3xl bg-[#141B2D] border border-slate-800 shadow-xl space-y-3 hover:border-[#D4AF37]/50 transition-colors block">
              <div className="flex items-center gap-2 text-[#D4AF37]">
                <c.icon className="w-5 h-5" />
                <h3 className="font-serif font-bold text-base text-white">{c.t}</h3>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed break-words">{c.body}</p>
            </a>
          ))}
        </div>

        {/* Reusable Contact Section with Map & Inquiry Form */}
        <ContactSection />
      </div>
    </div>
  );
};
