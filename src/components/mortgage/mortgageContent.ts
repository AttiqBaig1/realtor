/** Country-aware copy for the mortgage broker demo (USA and Canada). */
import { CA_PROVINCES } from '../../data/localMarket';

export const MPHOTO = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const MORTGAGE_PHOTOS = {
  hero: '1720065609938-ec0e33ffd9ad',
  advisor: '1758518726741-6451f7f71348',
  couple: '1758523671413-cd178a883d6a',
  house: '1699147322526-c4ed95d3ec71',
  keys: '1722487631997-cf1e0f92c2c4',
  house2: '1714974528757-f63c72154a1b',
};
export const FALLBACK_HERO = MPHOTO('1600596542815-ffad4c1539a9');

export type IconKey = 'home' | 'refresh' | 'shield' | 'flag' | 'key' | 'briefcase' | 'piggy' | 'clock' | 'file';

export interface Program { icon: IconKey; title: string; body: string; tag: string }
export interface Faq { q: string; a: string }

const REGULATORS: Record<string, string> = {
  ON: 'FSRA (Ontario)', BC: 'BCFSA (British Columbia)', AB: 'RECA (Alberta)', QC: 'AMF (Québec)',
  SK: 'FCAA (Saskatchewan)', MB: 'Manitoba Financial Services Agency', NS: 'Nova Scotia Securities Commission',
  NB: 'FCNB (New Brunswick)', NL: 'Digital Government & Service NL', PE: 'PEI Consumer, Corporate & Insurance Services',
};

export function mortgageCopy(st: string) {
  const isCA = CA_PROVINCES.has(st);
  if (isCA) {
    return {
      isCA,
      license: `Licensed by ${REGULATORS[st] || 'the provincial regulator'}`,
      lenderLine: 'Big banks, credit unions & monoline lenders',
      lenderCount: '40+',
      hook: 'Compare dozens of lenders in one application, including the ones your bank won’t tell you about.',
      programs: [
        { icon: 'home', title: 'Purchase Mortgages', tag: 'Buying', body: 'Fixed or variable, insured or conventional. We compare offers from 40+ lenders and line up the best fit for your budget and timeline.' },
        { icon: 'refresh', title: 'Renewals & Switches', tag: 'Renewing', body: 'Don’t just sign your bank’s renewal letter. Start shopping 120 days before maturity and switch lenders if a better rate is out there.' },
        { icon: 'piggy', title: 'Refinance & Debt Consolidation', tag: 'Refinancing', body: 'Roll high-interest credit cards and loans into your mortgage, or access equity for renovations, investments or a cottage.' },
        { icon: 'key', title: 'First-Time Home Buyers', tag: 'First home', body: 'We’ll show you how to use your FHSA and the RRSP Home Buyers’ Plan, plus the 30-year amortization for first-time buyers on insured mortgages.' },
        { icon: 'briefcase', title: 'Self-Employed & New to Canada', tag: 'Specialty', body: 'Stated-income and alternative-lender options for business owners, plus newcomer programs with as little as 5% down.' },
        { icon: 'clock', title: 'Pre-Approval & Rate Hold', tag: 'Pre-approval', body: 'Know your budget before you make an offer and hold today’s rate for up to 120 days while you shop.' },
      ] as Program[],
      faqs: [
        { q: 'Does it cost anything to use a mortgage broker?', a: 'For most borrowers, no. The lender pays the broker when the mortgage funds. If a fee ever applies (for example, some private or alternative lending), it is disclosed up front in writing before you sign anything.' },
        { q: 'How much do I need for a down payment?', a: 'For homes up to $1.5 million you need 5% of the first $500,000 and 10% of the portion between $500,000 and $1.5 million. Above $1.5 million, the minimum is 20%. With less than 20% down, the mortgage must be insured (CMHC, Sagen or Canada Guaranty).' },
        { q: 'What is the mortgage stress test?', a: 'To qualify, you must show you could afford payments at the higher of your contract rate plus 2% or 5.25%. We run this for you up front so there are no surprises when you make an offer.' },
        { q: 'When should I start shopping my renewal?', a: 'About 120 days before your term ends. Most lenders will hold a rate for that long, which gives you time to compare and switch if a better offer is available.' },
        { q: 'Will a pre-approval affect my credit score?', a: 'A single credit check has a small, short-lived effect. Because a broker pulls your credit once and shares it with many lenders, you avoid multiple inquiries from applying at several banks yourself.' },
      ] as Faq[],
      steps: [
        { t: 'Free 15-minute call', b: 'Tell us about your plans, income and timeline. No obligation, no credit check yet.' },
        { t: 'We shop the market', b: 'Your file goes to the lenders most likely to approve it at the best rate, with the stress test already checked.' },
        { t: 'Pre-approval & rate hold', b: 'You get a written pre-approval and a rate held for up to 120 days while you house-hunt.' },
        { t: 'Funding & beyond', b: 'We work with your lawyer and lender through closing, then check in before every renewal.' },
      ],
      bankRows: [
        ['Lenders compared', 'One bank', '40+ banks, credit unions & monolines'],
        ['Cost to you', 'Free', 'Free for most borrowers'],
        ['Renewal shopping', 'Renewal letter in the mail', 'We compare the market 120 days out'],
        ['Self-employed & newcomers', 'Often declined', 'Specialist lenders available'],
      ],
    };
  }
  return {
    isCA,
    license: 'NMLS-licensed mortgage broker',
    lenderLine: 'Wholesale lenders nationwide',
    lenderCount: '50+',
    hook: 'One application, dozens of wholesale lenders. Better rates and lower fees than walking into a single bank.',
    programs: [
      { icon: 'home', title: 'Conventional Home Loans', tag: 'Buying', body: 'Fixed and adjustable-rate mortgages with as little as 3% down for qualified buyers, priced across 50+ wholesale lenders.' },
      { icon: 'shield', title: 'FHA Loans', tag: 'Low down payment', body: 'Government-backed loans with 3.5% down and flexible credit guidelines, a great fit for first-time buyers.' },
      { icon: 'flag', title: 'VA Loans', tag: 'Veterans', body: 'Zero down payment and no monthly mortgage insurance for eligible veterans, service members and surviving spouses.' },
      { icon: 'refresh', title: 'Refinance & Cash-Out', tag: 'Refinancing', body: 'Lower your rate, shorten your term, drop mortgage insurance or tap your home equity for renovations or debt payoff.' },
      { icon: 'key', title: 'First-Time Buyer Programs', tag: 'First home', body: 'We match you with down payment assistance, grants and low-down-payment programs available in your state.' },
      { icon: 'briefcase', title: 'Jumbo & Self-Employed', tag: 'Specialty', body: 'Jumbo loans for higher-priced homes, plus bank-statement and DSCR loans for business owners and investors.' },
    ] as Program[],
    faqs: [
      { q: 'Does using a mortgage broker cost more?', a: 'Usually not. Brokers get wholesale pricing, and compensation is disclosed on your Loan Estimate. Many clients pay less overall than they would at a retail bank because we compare dozens of lenders at once.' },
      { q: 'How much do I need for a down payment?', a: 'It depends on the loan. Conventional loans start at 3% down, FHA at 3.5%, and VA and USDA loans can be 0% down for eligible buyers. Down payment assistance programs can cover part of it too.' },
      { q: 'Will getting pre-approved hurt my credit?', a: 'A pre-approval includes one credit check. Mortgage inquiries made within a short shopping window are generally counted as a single inquiry, so comparing lenders through a broker has minimal impact.' },
      { q: 'How long does it take to close?', a: 'Most purchases close in 21 to 30 days from a signed contract. We keep the file moving and send you updates at every milestone so nothing holds up your closing date.' },
      { q: 'When does refinancing make sense?', a: 'When you can lower your rate enough to recover closing costs within a reasonable time, remove mortgage insurance, shorten your term or take cash out for a clear purpose. We’ll run the break-even numbers for you.' },
    ] as Faq[],
    steps: [
      { t: 'Free 15-minute call', b: 'Share your goals, income and timeline. No obligation and no credit pull to get started.' },
      { t: 'We shop 50+ lenders', b: 'Your scenario is priced across our wholesale lenders to find the lowest rate and fees you qualify for.' },
      { t: 'Pre-approval letter', b: 'Shop for homes with a strong pre-approval that sellers and listing agents take seriously.' },
      { t: 'Close on time', b: 'We coordinate appraisal, underwriting and title so you get to the closing table on schedule.' },
    ],
    bankRows: [
      ['Lenders compared', 'One bank', '50+ wholesale lenders'],
      ['Pricing', 'Retail rates', 'Wholesale rates'],
      ['Loan options', 'In-house products only', 'Conventional, FHA, VA, jumbo & more'],
      ['Tough files', 'Often declined', 'Self-employed & credit-challenged options'],
    ],
  };
}

export function mortgageReviews(city: string, nearby: string[], agent: string, isCA: boolean) {
  const first = agent.split(' ')[0];
  return [
    { n: 'Sarah & James L.', where: city, tag: 'First-time buyers', photo: '1534528741775-53994a69daeb',
      t: isCA ? `${first} explained the FHSA and the Home Buyers’ Plan in plain English and found us a rate lower than our own bank offered. We closed on our first condo with zero stress.`
               : `${first} got us into an FHA loan with 3.5% down and walked us through every page. Our rate came in lower than two banks had quoted us.` },
    { n: 'Michael Torres', where: nearby[0] || city, tag: isCA ? 'Renewal switch' : 'Refinance', photo: '1507003211169-0a1dd7228f2d',
      t: isCA ? `My bank’s renewal offer was almost half a point higher. ${first} switched me to a new lender with no fees and handled all the paperwork.`
               : `Refinanced and dropped my PMI. ${first} ran the break-even numbers first, and I’m saving over $380 a month.` },
    { n: 'Anita Patel', where: nearby[2] || city, tag: 'Self-employed', photo: '1580489944761-15a19d654956',
      t: `Two banks turned me down because I’m self-employed. ${first} found a lender that understood my business income and I closed in under a month.` },
  ];
}
