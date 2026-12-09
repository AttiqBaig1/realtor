import React from 'react';
import { useRealEstate } from '../../context/RealEstateContext';
import { Sparkles, Award, Globe, Shield, Users, Building, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const AboutView: React.FC = () => {
  const { setCurrentPage, openBookingModal, realtorProfile } = useRealEstate();

  const leadership = [
    {
      name: realtorProfile.agentName || realtorProfile.name,
      role: realtorProfile.title || 'Broker & Realtor',
      image: realtorProfile.avatar,
      bio: realtorProfile.bio || `Helping buyers and sellers across ${realtorProfile.city} with honest advice and strong negotiation.`
    },
    {
      name: 'Emily Carter',
      role: 'Buyer’s Agent',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
      bio: 'Finds the right home for first-time buyers, growing families and relocating clients, and books showings fast.'
    },
    {
      name: 'Daniel Brooks',
      role: 'Listing & Marketing Coordinator',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      bio: 'Runs photography, video tours, open houses and paperwork so every listing launches on time and closes cleanly.'
    }
  ];

  return (
    <div className="pt-28 pb-24 bg-[#0B0F19] text-[#F8FAFC] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        
        {/* Page Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-[#D4AF37] font-bold text-xs uppercase tracking-[0.25em]">
            <Sparkles className="w-4 h-4" />
            <span>About {realtorProfile.name}</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-serif font-bold text-white leading-tight">
            Your Local Real Estate Team in {realtorProfile.city.split(',')[0]}
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-light">
            We help families buy, sell and invest across {realtorProfile.city} with clear advice, sharp marketing and steady negotiation from first call to closing day.
          </p>
        </div>

        {/* Hero Narrative Image & Stats */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[21/9] bg-slate-950 border border-slate-800">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2000&q=80"
            alt={`${realtorProfile.name} Architecture`}
            className="w-full h-full object-cover brightness-[0.6]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between text-white gap-4">
            <div>
              <span className="text-xs uppercase text-[#D4AF37] font-bold tracking-widest block">Est. {realtorProfile.establishedYear || '2008'}</span>
              <h3 className="text-xl sm:text-2xl font-serif font-bold">{realtorProfile.experienceYears || '25+ Years'} of Unbroken Trust</h3>
            </div>
            <div className="flex gap-6 sm:gap-12">
              <div>
                <span className="text-2xl sm:text-3xl font-serif font-bold text-[#D4AF37] block">{realtorProfile.salesVolume || '$380M+'}</span>
                <span className="text-xs text-slate-300">Closed Volume</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-serif font-bold text-[#D4AF37] block">{realtorProfile.reviewCount || 150}+</span>
                <span className="text-xs text-slate-300">5-Star Reviews</span>
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-serif font-bold text-[#D4AF37] block">100%</span>
                <span className="text-xs text-slate-300">Local Focus</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pillars / Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-[#141B2D] border border-slate-800 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Straight Answers</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
              Honest pricing advice backed by real comps, even when it isn’t what you hoped to hear. You always know where your deal stands.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#141B2D] border border-slate-800 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center">
              <Building className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Local Market Knowledge</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
              Street-by-street knowledge of schools, commutes, new construction and what homes really sell for across {realtorProfile.city}.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#141B2D] border border-slate-800 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-serif font-bold text-white">Smooth Closings</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
              A trusted team of lenders, inspectors, contractors and title partners keeps every step on schedule from offer to keys.
            </p>
          </div>
        </div>

        {/* Executive Leadership */}
        <div className="space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs uppercase text-[#D4AF37] font-bold tracking-widest block mb-1">
              Meet the Team
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
              The People Behind Your Move
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {leadership.map((exec, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-[#141B2D] border border-slate-800 shadow-xl space-y-4 text-center">
                <img
                  src={exec.image}
                  alt={exec.name}
                  className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-[#D4AF37] shadow-lg"
                />
                <div>
                  <h3 className="font-serif font-bold text-lg text-white">{exec.name}</h3>
                  <span className="text-xs text-[#D4AF37] font-semibold block">{exec.role}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {exec.bio}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="p-10 sm:p-16 rounded-3xl bg-gradient-to-br from-[#141B2D] to-slate-950 border border-slate-800 text-white text-center space-y-6 shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold">
            Thinking About Buying or Selling?
          </h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto leading-relaxed">
            Book a free, no-pressure consultation. We’ll talk timing, budget and what homes like yours are selling for right now.
          </p>
          <button
            onClick={() => openBookingModal()}
            className="px-8 py-4 rounded-xl bg-[#D4AF37] text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#D4AF37]/20 hover:brightness-110 transition-all"
          >
            Initiate Private Consultation
          </button>
        </div>
      </div>
    </div>
  );
};
