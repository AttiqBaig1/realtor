/**
 * Copy for the mortgage broker demo (USA and Canada), written on the same local-SEO
 * model as the Landing Page Engine: keyword + city in the H1, city or county in every
 * H2/H3, and the city repeated naturally through the body text.
 */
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

/** city = "Toronto", st = "ON", region = "Ontario" / "Dallas County" */
export function mortgageCopy(city: string, st: string, region: string) {
  const isCA = CA_PROVINCES.has(st);
  const common = {
    isCA,
    tagline: 'Home Loans & Refinancing',
    audience: 'Homebuyers',
    aboutH2: `Your Local ${city} Mortgage Team, On Your Side`,
    ctaH2: `Find Out What You Can Afford in ${city} Today`,
  };
  if (isCA) {
    return {
      ...common,
      license: `Licensed by ${REGULATORS[st] || 'the provincial regulator'}`,
      lenderLine: 'Banks, credit unions & monoline lenders compared',
      lenderCount: '50+',
      hook: 'Better Mortgage Rates, at No Cost to You in Most Cases',
      heroSub: `Buying, renewing or refinancing in ${city}? We compare banks, credit unions and monoline lenders across ${region}, explain your options clearly and handle the paperwork from pre-approval to closing.`,
      badges: ['Licensed Mortgage Brokers', 'Free Rate Comparison', 'Banks & Credit Unions Compared', 'Fast Pre-Approvals'],
      firstService: 'Purchase Mortgages',
      programs: [
        { icon: 'home', title: 'Purchase Mortgages', tag: 'Buying', body: `Fixed and variable mortgages for ${city} buyers, from a first condo to a forever home. We compare 50+ lenders and recommend the best fit for your budget.` },
        { icon: 'refresh', title: 'Mortgage Renewals & Switches', tag: 'Renewing', body: `Don’t just sign your bank’s renewal letter. ${city} homeowners who shop 120 days early can often switch to a better rate with no fees.` },
        { icon: 'piggy', title: 'Refinancing & Debt Consolidation', tag: 'Refinancing', body: `Use the equity in your ${city} home to pay off high-interest debt, fund renovations or invest, with one lower payment.` },
        { icon: 'key', title: 'First-Time Home Buyers', tag: 'First home', body: `FHSA, the RRSP Home Buyers’ Plan, land transfer tax rebates and the 30-year amortization for first-time buyers, explained for ${region}.` },
        { icon: 'briefcase', title: 'Self-Employed & New to Canada', tag: 'Specialty', body: `Options for business owners, contractors and newcomers in ${city} building Canadian credit, with as little as 5% down on many programs.` },
        { icon: 'clock', title: 'Mortgage Pre-Approval', tag: 'Pre-approval', body: `Shop for homes in ${city} with confidence. Get a written pre-approval and a rate hold of up to 120 days before you make an offer.` },
      ] as Program[],
      faqs: [
        { q: `Does it cost anything to use a mortgage broker in ${city}?`, a: 'For most residential mortgages, no. Brokers are usually paid by the lender when your mortgage closes. If a fee ever applies, for example on some private loans, we disclose it in writing first.' },
        { q: 'How much down payment do I need?', a: 'The minimum is 5% on the first $500,000 of the price and 10% on the portion above that, up to $1.5 million. Homes priced at $1.5 million or more need 20% down. With less than 20% down, mortgage default insurance (CMHC, Sagen or Canada Guaranty) is required.' },
        { q: 'What is the mortgage stress test?', a: 'Federally regulated lenders must check that you can still afford the mortgage at the higher of your contract rate plus 2% or 5.25%. We show you where you stand before you start house hunting.' },
        { q: `When should I start my mortgage renewal in ${region}?`, a: 'About 120 days before your term ends. That gives us time to compare lenders and secure a rate hold, instead of accepting the first renewal offer you receive.' },
        { q: 'Can you help if I’m self-employed or new to Canada?', a: 'Yes. Many lenders have programs for self-employed borrowers and newcomers, and we know which ones fit your situation.' },
      ] as Faq[],
      aboutBody: [
        `We help buyers and homeowners across ${city} and ${region} get the right mortgage, not just the first one offered. One application, many lenders compared, and advice in plain language.`,
        'From pre-approval to closing, and again at renewal, you’ll always know where your file stands and what comes next.',
      ],
      steps: [
        { t: 'Free 15-minute call', b: `Tell us about your plans in ${city}, your income and your timeline. No obligation, no credit check yet.` },
        { t: 'We shop the market', b: 'Your file goes to the lenders most likely to approve it at the best rate, with the stress test already checked.' },
        { t: 'Pre-approval & rate hold', b: 'You get a written pre-approval and a rate held for up to 120 days while you house-hunt.' },
        { t: 'Funding & beyond', b: 'We work with your lawyer and lender through closing, then check in before every renewal.' },
      ],
      bankRows: [
        ['Lenders compared', 'One bank', '50+ banks, credit unions & monolines'],
        ['Cost to you', 'Free', 'Free for most borrowers'],
        ['Renewal shopping', 'Renewal letter in the mail', 'We compare the market 120 days out'],
        ['Self-employed & newcomers', 'Often declined', 'Specialist lenders available'],
      ],
      reviews: [
        { n: 'Priya & Karan', tag: 'First-time buyers', photo: '1534528741775-53994a69daeb', t: `They found us a rate our bank wouldn’t match and walked us through the FHSA. Buying our first condo in ${city} felt simple.` },
        { n: 'Sarah R.', tag: 'Renewal switch', photo: '1580489944761-15a19d654956', t: 'Our renewal was coming up and they saved us real money by switching lenders. Zero hassle on our end.' },
        { n: 'Daniel M.', tag: 'Self-employed', photo: '1507003211169-0a1dd7228f2d', t: 'Self-employed and two banks said no. They found a lender that understood my business. Highly recommend.' },
      ],
      footer: 'Mortgage brokerage services. All mortgages are subject to lender approval (OAC).',
    };
  }
  return {
    ...common,
    license: 'NMLS-licensed mortgage broker',
    lenderLine: 'Wholesale lenders compared',
    lenderCount: '50+',
    hook: 'Compare Rates From Dozens of Lenders — Free Quote',
    heroSub: `Buying, refinancing or investing in ${city}? We shop your loan across banks and wholesale lenders, explain every option in plain English and keep you updated from pre-approval to closing day.`,
    badges: ['Licensed Mortgage Professionals', 'Free Rate Quote', 'Many Lenders Compared', 'Fast Pre-Approvals'],
    firstService: 'Home Purchase Loans',
    programs: [
      { icon: 'home', title: 'Home Purchase Loans', tag: 'Buying', body: `Conventional, jumbo and low-down-payment loans for ${city} buyers, matched to your budget and timeline across 50+ wholesale lenders.` },
      { icon: 'refresh', title: 'Refinance & Cash-Out', tag: 'Refinancing', body: `Lower your rate, shorten your term, drop PMI or tap the equity in your ${city} home for renovations or debt payoff.` },
      { icon: 'shield', title: 'FHA Loans', tag: 'Low down payment', body: `As little as 3.5% down with flexible credit guidelines, a popular choice for first-time and repeat buyers in ${region}.` },
      { icon: 'flag', title: 'VA Loans', tag: 'Veterans', body: `Zero-down home loans with no monthly mortgage insurance for eligible veterans, service members and surviving spouses in ${city}.` },
      { icon: 'key', title: 'First-Time Homebuyer Programs', tag: 'First home', body: `Down payment assistance and local grant programs available in ${region}, explained step by step.` },
      { icon: 'file', title: 'Fast Pre-Approval', tag: 'Pre-approval', body: `A strong pre-approval letter, often the same or next business day, so ${city} sellers take your offer seriously.` },
    ] as Program[],
    faqs: [
      { q: `How much does a mortgage broker cost in ${city}?`, a: 'In most cases the lender pays our compensation, and any fee you would pay is shown on your official Loan Estimate before you commit. No surprises at closing.' },
      { q: 'How much down payment do I need?', a: 'It depends on the loan: some conventional programs start at 3% down, FHA at 3.5%, and VA and USDA loans can be zero down for eligible buyers. We’ll show you what you qualify for.' },
      { q: 'How long does pre-approval take?', a: 'Often the same or next business day once we have your income, asset and credit details. You’ll get a letter you can send with your offer.' },
      { q: 'What credit score do I need?', a: 'Many programs accept scores in the 600s, and FHA can go lower. If your score needs work, we’ll tell you exactly what to improve and how long it may take.' },
      { q: `Why use a mortgage broker instead of my bank in ${city}?`, a: 'Your bank can only offer its own products. We compare rates and terms across many lenders, so you can see more options side by side before choosing.' },
    ] as Faq[],
    aboutBody: [
      `We help buyers and homeowners across ${city} and ${region} find the right loan, not just the first one offered. One conversation, many lenders compared, and a clear recommendation you can understand.`,
      'From your first question to the keys in your hand, you’ll always know where your file stands and what happens next.',
    ],
    steps: [
      { t: 'Free 15-minute call', b: `Share your goals for buying or refinancing in ${city}, your income and timeline. No credit pull to get started.` },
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
    reviews: [
      { n: 'Michael & Kate', tag: 'First-time buyers', photo: '1534528741775-53994a69daeb', t: `They compared five lenders for us and saved us more than we expected on our first home in ${city}. Explained everything without any jargon.` },
      { n: 'Sarah R.', tag: 'Home purchase', photo: '1580489944761-15a19d654956', t: 'Pre-approved in a day, and they kept us updated right through closing. Our realtor said it was the smoothest file she’d seen.' },
      { n: 'David T.', tag: 'Refinance', photo: '1507003211169-0a1dd7228f2d', t: 'Refinanced and lowered our monthly payment. Honest advice, and they never pushed us toward anything.' },
    ],
    footer: 'Equal Housing Opportunity. All loans subject to credit approval. Rates and programs subject to change.',
  };
}
