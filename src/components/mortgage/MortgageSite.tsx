import React, { useEffect, useMemo, useState } from 'react';
import {
  Landmark, Home, RefreshCw, ShieldCheck, Flag, KeyRound, Briefcase, PiggyBank, Clock, FileText,
  Phone, Mail, MapPin, Star, ChevronDown, CheckCircle2, Menu, X, Calculator, ArrowRight,
} from 'lucide-react';
import { useRealEstate } from '../../context/RealEstateContext';
import { marketFor } from '../../data/localMarket';
import { FALLBACK_HERO, MORTGAGE_PHOTOS as P, MPHOTO, mortgageCopy, mortgageReviews, type IconKey } from './mortgageContent';

const ICONS: Record<IconKey, React.FC<{ className?: string }>> = {
  home: Home, refresh: RefreshCw, shield: ShieldCheck, flag: Flag, key: KeyRound, briefcase: Briefcase, piggy: PiggyBank, clock: Clock, file: FileText,
};
const GOLD = '#D4AF37';
const money = (n: number, cur: string) => `${cur}${Math.round(n).toLocaleString('en-US')}`;
const telHref = (p: string) => `tel:${p.replace(/[^0-9+]/g, '')}`;

const Img: React.FC<{ id: string; w?: number; alt: string; className?: string }> = ({ id, w = 1200, alt, className }) => (
  <img src={MPHOTO(id, w)} alt={alt} className={className} loading="lazy"
    onError={e => { const el = e.currentTarget; if (el.src !== FALLBACK_HERO) el.src = FALLBACK_HERO; }} />
);

// ------------------------------------------------------------------ calculator
function useMortgageMath(isCA: boolean) {
  const [price, setPrice] = useState(isCA ? 650000 : 450000);
  const [downPct, setDownPct] = useState(10);
  const [rate, setRate] = useState(isCA ? 4.59 : 6.49);
  const [years, setYears] = useState(isCA ? 25 : 30);

  const r = useMemo(() => {
    const down = (price * downPct) / 100;
    // Canada: minimum down = 5% of first $500k + 10% of the rest (20% at $1.5M+)
    const minDown = isCA
      ? price >= 1500000 ? price * 0.2 : Math.min(price, 500000) * 0.05 + Math.max(0, price - 500000) * 0.1
      : price * 0.03;
    const insured = downPct < 20;
    let premium = 0;
    if (isCA && insured && price < 1500000) {
      premium = downPct >= 15 ? 0.028 : downPct >= 10 ? 0.031 : 0.04;
      if (years === 30) premium += 0.002;
    }
    const base = price - down;
    const loan = base + base * premium;
    const pay = (ratePct: number) => {
      const i = isCA ? Math.pow(1 + ratePct / 200, 1 / 6) - 1 : ratePct / 1200;
      const n = years * 12;
      return i === 0 ? loan / n : (loan * i) / (1 - Math.pow(1 + i, -n));
    };
    const pi = pay(rate);
    const tax = isCA ? 0 : (price * 0.011) / 12;
    const ins = isCA ? 0 : 125;
    const pmi = !isCA && insured ? (loan * 0.005) / 12 : 0;
    const qualRate = Math.max(rate + 2, 5.25);
    return {
      down, minDown, tooLow: down < minDown - 1, premiumAmt: base * premium, loan, pi, tax, ins, pmi,
      total: pi + tax + ins + pmi, qualRate, qualPay: pay(qualRate), interest: pi * years * 12 - loan,
    };
  }, [price, downPct, rate, years, isCA]);
  return { price, setPrice, downPct, setDownPct, rate, setRate, years, setYears, r };
}

const Slider: React.FC<{ label: string; value: string; min: number; max: number; step: number; v: number; on: (n: number) => void; id: string }> =
  ({ label, value, min, max, step, v, on, id }) => (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <label htmlFor={id} className="text-sm text-slate-300">{label}</label>
        <span className="font-serif text-lg text-white">{value}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={v} onChange={e => on(Number(e.target.value))}
        className="w-full accent-[#D4AF37] cursor-pointer" />
    </div>
  );

// ------------------------------------------------------------------ page
export const MortgageSite: React.FC = () => {
  const { realtorProfile: rp, addLead, showToast } = useRealEstate();
  const m = marketFor(rp);
  const c = mortgageCopy(m.st);
  const cityShort = m.city;
  const cityFull = rp.city;
  const reviews = mortgageReviews(cityShort, m.nearby, rp.agentName || rp.name, c.isCA);
  const calc = useMortgageMath(c.isCA);
  const [menu, setMenu] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [lead, setLead] = useState({ name: '', phone: '', email: '', goal: c.isCA ? 'Buying a home' : 'Buying a home', timeline: 'Next 3 months' });
  const [sent, setSent] = useState(false);
  const goals = c.isCA ? ['Buying a home', 'Renewing my mortgage', 'Refinancing', 'First-time buyer', 'Self-employed / new to Canada']
                       : ['Buying a home', 'Refinancing', 'Cash-out refinance', 'First-time buyer', 'VA loan', 'Self-employed'];

  useEffect(() => {
    document.title = `${rp.primaryKeyword} in ${cityFull} | ${rp.name}`;
    document.documentElement.classList.add('dark');
  }, [rp.primaryKeyword, cityFull, rp.name]);

  const go = (id: string) => { setMenu(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead.name.trim() || !lead.phone.trim()) { showToast('Please add your name and phone number.', 'error'); return; }
    addLead({ type: 'contact', name: lead.name, email: lead.email, phone: lead.phone, message: `[Mortgage] ${lead.goal} · ${lead.timeline}` });
    setSent(true);
    showToast(`Thanks ${lead.name.split(' ')[0]}! ${rp.agentName.split(' ')[0]} will call you shortly.`);
  };

  const nav = [['programs', 'Loan options'], ['calculator', 'Calculator'], ['process', 'How it works'], ['reviews', 'Reviews'], ['faq', 'FAQ']];
  const { r } = calc;
  const cur = m.cur;

  const leadForm = (compact?: boolean) => sent ? (
    <div className="text-center py-8 space-y-3">
      <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
      <h3 className="font-serif text-2xl text-white">Request received</h3>
      <p className="text-slate-300 text-sm">{rp.agentName} will call you at {lead.phone}, usually within one business hour.</p>
    </div>
  ) : (
    <form onSubmit={submit} className="space-y-3">
      <div className={compact ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-3'}>
        <input aria-label="Full name" placeholder="Full name" value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })} className="mf-in" />
        <input aria-label="Phone" placeholder="Phone" inputMode="tel" value={lead.phone} onChange={e => setLead({ ...lead, phone: e.target.value })} className="mf-in" />
        {!compact && <input aria-label="Email" placeholder="Email (optional)" type="email" value={lead.email} onChange={e => setLead({ ...lead, email: e.target.value })} className="mf-in sm:col-span-2" />}
        <select aria-label="What do you need?" value={lead.goal} onChange={e => setLead({ ...lead, goal: e.target.value })} className="mf-in">
          {goals.map(g => <option key={g}>{g}</option>)}
        </select>
        {!compact && (
          <select aria-label="Timeline" value={lead.timeline} onChange={e => setLead({ ...lead, timeline: e.target.value })} className="mf-in">
            {['As soon as possible', 'Next 3 months', '3–6 months', 'Just researching'].map(g => <option key={g}>{g}</option>)}
          </select>
        )}
      </div>
      <button type="submit" className="w-full py-3.5 rounded-xl font-semibold text-slate-950 bg-[#D4AF37] hover:bg-[#e3c158] transition-colors flex items-center justify-center gap-2">
        {c.isCA ? 'Get my pre-approval' : 'Get pre-approved'} <ArrowRight className="w-4 h-4" />
      </button>
      <p className="text-[11px] text-slate-500 text-center">No obligation. Starting a conversation does not affect your credit score.</p>
    </form>
  );

  return (
    <div className="min-h-screen bg-[#0B0F19] text-[#F8FAFC] font-sans selection:bg-[#D4AF37] selection:text-slate-950">
      <style>{`.mf-in{width:100%;padding:.8rem 1rem;border-radius:.75rem;background:#0B0F19;border:1px solid #1e293b;color:#fff;font-size:.9rem}
        .mf-in:focus{outline:none;border-color:${GOLD}} .mf-in::placeholder{color:#64748b}
        a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid ${GOLD};outline-offset:2px}`}</style>

      {/* ---------------- header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#0B0F19]/85 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-3 min-w-0 text-left">
            <span className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 grid place-items-center shrink-0"><Landmark className="w-5 h-5 text-[#D4AF37]" /></span>
            <span className="min-w-0">
              <span className="block font-serif font-bold text-white text-base sm:text-lg truncate">{rp.name}</span>
              <span className="block text-[11px] text-[#D4AF37] truncate">Mortgage Broker · {cityFull}</span>
            </span>
          </button>
          <nav className="hidden lg:flex items-center gap-7 text-sm text-slate-300">
            {nav.map(([id, l]) => <button key={id} onClick={() => go(id)} className="hover:text-white transition-colors">{l}</button>)}
          </nav>
          <div className="flex items-center gap-2">
            <a href={telHref(rp.phone)} className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-slate-950 text-sm font-semibold hover:bg-[#e3c158]">
              <Phone className="w-4 h-4" /> {rp.phone}
            </a>
            <button className="lg:hidden p-2 text-slate-200" aria-label="Menu" onClick={() => setMenu(v => !v)}>{menu ? <X /> : <Menu />}</button>
          </div>
        </div>
        {menu && (
          <div className="lg:hidden border-t border-slate-800 bg-[#0B0F19] px-4 py-3 flex flex-col">
            {nav.map(([id, l]) => <button key={id} onClick={() => go(id)} className="text-left py-2.5 text-slate-200">{l}</button>)}
          </div>
        )}
      </header>

      {/* ---------------- hero */}
      <section className="relative min-h-[100svh] flex items-center pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0">
          <Img id={P.hero} w={2000} alt={`Home financed through ${rp.name}`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/70 to-[#0B0F19]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> {c.license}
            </div>
            <h1 id="main-local-seo-h1" className="font-serif font-bold text-white text-4xl sm:text-5xl lg:text-6xl leading-[1.1] tracking-tight">
              {rp.primaryKeyword} in <span className="gold-gradient-text">{cityFull}</span>
            </h1>
            <p className="text-slate-300 text-lg max-w-xl leading-relaxed">{c.hook}</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => go('apply')} className="px-6 py-3.5 rounded-xl bg-[#D4AF37] text-slate-950 font-semibold hover:bg-[#e3c158] flex items-center gap-2">
                Get pre-approved <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={() => go('calculator')} className="px-6 py-3.5 rounded-xl border border-slate-600 text-white font-semibold hover:border-[#D4AF37] flex items-center gap-2">
                <Calculator className="w-4 h-4" /> Estimate my payment
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-sm text-slate-300">
              <span className="flex items-center gap-1.5"><span className="flex text-[#D4AF37]">{[0, 1, 2, 3, 4].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}</span> {rp.rating?.toFixed(1) || '5.0'} from {rp.reviewCount || 150}+ reviews</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-[#D4AF37]" /> {rp.address}</span>
            </div>
          </div>
          <div id="apply-hero" className="lg:col-span-5">
            <div className="rounded-3xl bg-[#141B2D]/95 backdrop-blur border border-slate-700/70 p-6 sm:p-7 shadow-2xl">
              <h2 className="font-serif text-2xl text-white">See what you qualify for</h2>
              <p className="text-sm text-slate-400 mt-1 mb-5">Takes 30 seconds. {rp.agentName.split(' ')[0]} calls you back with real options.</p>
              {leadForm(true)}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- trust numbers */}
      <section className="border-y border-slate-800 bg-[#0F1524]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[[c.lenderCount, c.lenderLine], [rp.salesVolume || '$420M+', 'In mortgages funded'], [rp.experienceYears || '15+ Years', `Helping ${cityShort} borrowers`], ['24 hrs', 'Typical pre-approval turnaround']].map(([n, l]) => (
            <div key={l}><div className="font-serif text-3xl text-[#D4AF37]">{n}</div><div className="text-sm text-slate-400 mt-1">{l}</div></div>
          ))}
        </div>
      </section>

      {/* ---------------- programs */}
      <section id="programs" className="py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight">Mortgage options for every move</h2>
            <p className="text-slate-400 mt-3">Whether you’re buying your first home in {cityShort} or {c.isCA ? 'renewing' : 'refinancing'} the one you have, we find the lender that fits.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.programs.map(p => {
              const I = ICONS[p.icon];
              return (
                <div key={p.title} className="p-7 rounded-3xl bg-[#141B2D] border border-slate-800 hover:border-[#D4AF37]/40 transition-colors">
                  <div className="flex items-center justify-between mb-5">
                    <span className="w-12 h-12 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] grid place-items-center"><I className="w-6 h-6" /></span>
                    <span className="text-xs text-slate-400 border border-slate-700 rounded-full px-2.5 py-1">{p.tag}</span>
                  </div>
                  <h3 className="font-serif text-xl text-white">{p.title}</h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{p.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- calculator */}
      <section id="calculator" className="py-24 bg-[#0F1524] border-y border-slate-800 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight">What would my payment be?</h2>
            <p className="text-slate-400 mt-3 mb-8">{c.isCA ? 'Canadian mortgage math: semi-annual compounding, minimum down payment rules and CMHC insurance included.' : 'Principal, interest, estimated property tax, homeowners insurance and PMI in one number.'}</p>
            <div className="space-y-6 rounded-3xl bg-[#141B2D] border border-slate-800 p-6 sm:p-8">
              <Slider id="c-price" label="Home price" value={money(calc.price, cur)} min={100000} max={2500000} step={5000} v={calc.price} on={calc.setPrice} />
              <Slider id="c-down" label={`Down payment (${calc.downPct}%)`} value={money(r.down, cur)} min={c.isCA ? 5 : 0} max={50} step={1} v={calc.downPct} on={calc.setDownPct} />
              <Slider id="c-rate" label="Interest rate" value={`${calc.rate.toFixed(2)}%`} min={2} max={10} step={0.05} v={calc.rate} on={calc.setRate} />
              <div>
                <div className="text-sm text-slate-300 mb-2">{c.isCA ? 'Amortization' : 'Loan term'}</div>
                <div className="flex gap-2" role="radiogroup" aria-label="Loan length">
                  {(c.isCA ? [20, 25, 30] : [15, 20, 30]).map(y => (
                    <button key={y} role="radio" aria-checked={calc.years === y} onClick={() => calc.setYears(y)}
                      className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${calc.years === y ? 'bg-[#D4AF37] text-slate-950 border-[#D4AF37]' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`}>{y} years</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="lg:sticky lg:top-28 rounded-3xl bg-gradient-to-br from-[#141B2D] to-[#0B0F19] border border-[#D4AF37]/30 p-6 sm:p-8 shadow-2xl">
            <div className="text-sm text-slate-400">Estimated monthly payment</div>
            <div className="font-serif text-5xl sm:text-6xl text-white mt-1" aria-live="polite">{money(r.total, cur)}</div>
            {r.tooLow && (
              <div className="mt-4 text-sm rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 p-3">
                Minimum down payment for this price is {money(r.minDown, cur)}. Raise the down payment to see a valid estimate.
              </div>
            )}
            <dl className="mt-6 space-y-3 text-sm">
              {[
                ['Principal & interest', r.pi],
                ...(c.isCA ? [] : [['Property tax (est.)', r.tax], ['Home insurance (est.)', r.ins]] as [string, number][]),
                ...(r.pmi ? [['PMI (est.)', r.pmi]] as [string, number][] : []),
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-slate-800 pb-3"><dt className="text-slate-400">{k}</dt><dd className="text-white">{money(v as number, cur)}</dd></div>
              ))}
              <div className="flex justify-between border-b border-slate-800 pb-3"><dt className="text-slate-400">Loan amount</dt><dd className="text-white">{money(r.loan, cur)}</dd></div>
              {c.isCA && r.premiumAmt > 0 && <div className="flex justify-between border-b border-slate-800 pb-3"><dt className="text-slate-400">CMHC insurance (added to loan)</dt><dd className="text-white">{money(r.premiumAmt, cur)}</dd></div>}
              {c.isCA
                ? <div className="flex justify-between pb-1"><dt className="text-slate-400">Stress test payment at {r.qualRate.toFixed(2)}%</dt><dd className="text-white">{money(r.qualPay, cur)}</dd></div>
                : <div className="flex justify-between pb-1"><dt className="text-slate-400">Total interest over {calc.years} years</dt><dd className="text-white">{money(r.interest, cur)}</dd></div>}
            </dl>
            <button onClick={() => go('apply')} className="mt-7 w-full py-3.5 rounded-xl bg-[#D4AF37] text-slate-950 font-semibold hover:bg-[#e3c158]">Lock in a real rate quote</button>
            <p className="text-[11px] text-slate-500 mt-3">Estimate only. Your actual rate and payment depend on credit, income, property and lender approval.</p>
          </div>
        </div>
      </section>

      {/* ---------------- process */}
      <section id="process" className="py-24 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 relative">
            <Img id={P.couple} alt="Clients signing their mortgage documents" className="w-full aspect-[4/5] object-cover rounded-3xl border border-slate-800" />
            <div className="absolute -bottom-6 -right-2 sm:-right-6 bg-[#141B2D] border border-slate-700 rounded-2xl p-4 shadow-2xl max-w-[220px]">
              <div className="font-serif text-2xl text-[#D4AF37]">{c.isCA ? '120 days' : '21–30 days'}</div>
              <div className="text-xs text-slate-400">{c.isCA ? 'Rate hold while you shop' : 'Typical time to close'}</div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight">From first call to keys in hand</h2>
            <ol className="mt-10 space-y-8">
              {c.steps.map((s, i) => (
                <li key={s.t} className="flex gap-5">
                  <span className="w-11 h-11 shrink-0 rounded-full border border-[#D4AF37]/50 text-[#D4AF37] font-serif text-lg grid place-items-center">{i + 1}</span>
                  <div><h3 className="text-lg font-semibold text-white">{s.t}</h3><p className="text-slate-400 text-sm mt-1 leading-relaxed">{s.b}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------------- broker vs bank */}
      <section className="py-24 bg-[#0F1524] border-y border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl text-center">Your bank vs. {rp.name}</h2>
          <div className="mt-10 overflow-x-auto rounded-3xl border border-slate-800">
            <table className="w-full text-sm">
              <thead><tr className="bg-[#141B2D] text-left"><th className="p-4 text-slate-400 font-medium"></th><th className="p-4 text-slate-400 font-medium">Going to your bank</th><th className="p-4 text-[#D4AF37] font-semibold">Working with us</th></tr></thead>
              <tbody>{c.bankRows.map(([k, a, b]) => (
                <tr key={k} className="border-t border-slate-800"><td className="p-4 text-white font-medium">{k}</td><td className="p-4 text-slate-400">{a}</td><td className="p-4 text-white"><span className="inline-flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />{b}</span></td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------------- about */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5 order-2 lg:order-1">
            <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight">A local broker who works for you, not the bank</h2>
            <p className="text-slate-300 leading-relaxed">{rp.bio}</p>
            <ul className="space-y-3 pt-2">
              {[c.license, `Serving ${cityShort} and surrounding communities`, 'Evening and weekend appointments, by phone, video or in person', 'Clear, written cost breakdown before you commit'].map(t => (
                <li key={t} className="flex gap-3 text-slate-200 text-sm"><CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0" />{t}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-3">
              <a href={telHref(rp.phone)} className="px-5 py-3 rounded-xl bg-[#D4AF37] text-slate-950 font-semibold flex items-center gap-2"><Phone className="w-4 h-4" /> Call {rp.agentName.split(' ')[0]}</a>
              <a href={`mailto:${rp.email}`} className="px-5 py-3 rounded-xl border border-slate-600 text-white font-semibold flex items-center gap-2"><Mail className="w-4 h-4" /> Email</a>
            </div>
          </div>
          <div className="order-1 lg:order-2 grid grid-cols-2 gap-4">
            <Img id={P.advisor} w={900} alt={`${rp.agentName} meeting with clients`} className="col-span-2 w-full aspect-[16/10] object-cover rounded-3xl border border-slate-800" />
            <Img id={P.house} w={700} alt={`Home in ${cityShort}`} className="w-full aspect-square object-cover rounded-3xl border border-slate-800" />
            <Img id={P.keys} w={700} alt="New homeowners with their keys" className="w-full aspect-square object-cover rounded-3xl border border-slate-800" />
          </div>
        </div>
      </section>

      {/* ---------------- reviews */}
      <section id="reviews" className="py-24 bg-[#0F1524] border-y border-slate-800 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl">What {cityShort} borrowers say</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {reviews.map(v => (
              <figure key={v.n} className="p-7 rounded-3xl bg-[#141B2D] border border-slate-800 flex flex-col">
                <div className="flex text-[#D4AF37] mb-4">{[0, 1, 2, 3, 4].map(i => <Star key={i} className="w-4 h-4 fill-current" />)}</div>
                <blockquote className="text-slate-200 leading-relaxed flex-1">“{v.t}”</blockquote>
                <figcaption className="flex items-center gap-3 mt-6 pt-5 border-t border-slate-800">
                  <Img id={v.photo} w={120} alt={v.n} className="w-11 h-11 rounded-full object-cover" />
                  <div><div className="text-white font-semibold text-sm">{v.n}</div><div className="text-xs text-slate-400">{v.tag} · {v.where}</div></div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- faq */}
      <section id="faq" className="py-24 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl text-center">Mortgage questions, answered</h2>
          <div className="mt-10 divide-y divide-slate-800 border-y border-slate-800">
            {c.faqs.map((f, i) => (
              <div key={f.q}>
                <button className="w-full flex items-center justify-between gap-4 py-5 text-left" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span className="text-white font-semibold">{f.q}</span>
                  <ChevronDown className={`w-5 h-5 text-[#D4AF37] shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="pb-5 text-slate-400 leading-relaxed text-sm">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- apply */}
      <section id="apply" className="relative py-24 scroll-mt-20 overflow-hidden">
        <div className="absolute inset-0">
          <Img id={P.house2} w={2000} alt="" className="w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F19] via-[#0B0F19]/80 to-[#0B0F19]" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="font-serif font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight">Ready to talk numbers?</h2>
            <p className="text-slate-300 text-lg">Tell us a little about your plans and {rp.agentName.split(' ')[0]} will come back with real rates from real lenders.</p>
            <div className="space-y-4 text-slate-200">
              <a href={telHref(rp.phone)} className="flex items-center gap-3 hover:text-[#D4AF37]"><Phone className="w-5 h-5 text-[#D4AF37]" /> {rp.phone}</a>
              <a href={`mailto:${rp.email}`} className="flex items-center gap-3 hover:text-[#D4AF37] break-all"><Mail className="w-5 h-5 text-[#D4AF37]" /> {rp.email}</a>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(rp.address)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-[#D4AF37]"><MapPin className="w-5 h-5 text-[#D4AF37]" /> {rp.address}</a>
              <div className="flex items-center gap-3"><Clock className="w-5 h-5 text-[#D4AF37]" /> Mon–Fri 8am–8pm · Sat 9am–4pm</div>
            </div>
          </div>
          <div className="rounded-3xl bg-[#141B2D] border border-slate-700 p-6 sm:p-8 shadow-2xl">
            <h3 className="font-serif text-2xl text-white mb-5">Start your pre-approval</h3>
            {leadForm()}
          </div>
        </div>
      </section>

      {/* ---------------- footer */}
      <footer className="border-t border-slate-800 bg-[#080B14] pb-24 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 grid md:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 text-white font-serif text-lg"><Landmark className="w-5 h-5 text-[#D4AF37]" /> {rp.name}</div>
            <p className="text-slate-400 mt-3 leading-relaxed">{rp.primaryKeyword} in {cityFull}. {c.license}.</p>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Loan options</div>
            <ul className="space-y-2 text-slate-400">{c.programs.slice(0, 5).map(p => <li key={p.title}>{p.title}</li>)}</ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Areas served</div>
            <ul className="space-y-2 text-slate-400">{[cityShort, ...m.nearby.slice(0, 4)].map(n => <li key={n}>{n}</li>)}</ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-slate-800 text-xs text-slate-500 leading-relaxed">
          © {new Date().getFullYear()} {rp.name}. {c.isCA ? 'Mortgage brokerage services. All mortgages are subject to lender approval (OAC).' : 'Equal Housing Opportunity. All loans subject to credit approval. Rates and programs subject to change.'}
        </div>
      </footer>

      {/* mobile call bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-2 gap-2 p-3 bg-[#0B0F19]/95 backdrop-blur border-t border-slate-800">
        <a href={telHref(rp.phone)} className="py-3 rounded-xl border border-slate-600 text-white text-sm font-semibold flex items-center justify-center gap-2"><Phone className="w-4 h-4" /> Call</a>
        <button onClick={() => go('apply')} className="py-3 rounded-xl bg-[#D4AF37] text-slate-950 text-sm font-semibold">Get pre-approved</button>
      </div>
    </div>
  );
};

export default MortgageSite;
