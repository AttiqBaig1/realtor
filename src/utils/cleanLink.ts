/**
 * Clean demo links: realtordemos.online/<slug>
 *
 *   /realtor-fresno                 -> generic Fresno, CA demo
 *   /luxury-realtor-houston-tx      -> keyword "Luxury Realtor", Houston, TX
 *   /vance-realty-paso-robles-ca    -> name "Vance Realty", Paso Robles, CA
 *   /fresno-prime-realty-ca?p=5594382200
 *
 * Optional short query keys: p=phone, a=agent, e=email, k=keyword, n=name,
 * s=sales volume, x=experience, w=whatsapp.
 * GitHub Pages serves 404.html (a copy of index.html) for these paths, and the
 * app reads the path on start-up.
 */
import { CITY_DATA } from '../data/cityIndex';
import type { RealtorProfile } from '../types';

export const SITE_ORIGIN = 'https://realtordemos.online';

const STATES = new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC AB BC MB NB NL NS NT NU ON PE QC SK YT'.toLowerCase().split(' '));

/** Words that describe the business type, not a business name. */
const GENERIC = new Set([
  'realtor', 'realtors', 'realty', 'real', 'estate', 'agent', 'agents', 'broker', 'brokers', 'brokerage',
  'homes', 'home', 'house', 'houses', 'property', 'properties', 'luxury', 'top', 'best', 'rated', 'star', '5',
  'five', 'professional', 'premier', 'local', 'buyers', 'buyer', 's', 'listing', 'seller', 'sellers', 'team',
  'expert', 'experts', 'specialist', 'in', 'near', 'me', 'the', 'and', 'for', 'demo', 'agency',
  'mortgage', 'mortgages', 'lender', 'lending', 'loan', 'loans', 'advisor', 'no1', 'trusted',
]);
const PLAIN_KEYWORDS = new Set(['mortgage broker', 'mortgage', 'mortgage brokers', 'realtor', 'realtors', 'realty', 'real estate', 'real estate agent', 'homes', 'demo', 'agent']);

// ------------------------------------------------------------- city index
type CityHit = { slug: string; st: string; name: string };
let _idx: Map<string, CityHit[]> | null = null;
const titleCase = (slug: string) => slug.split('-').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
const index = () => {
  if (_idx) return _idx;
  _idx = new Map();
  for (const rec of CITY_DATA.split(';')) {
    const [slug, st, disp] = rec.split(':');
    const hit = { slug, st, name: disp || titleCase(slug) };
    if (slug.startsWith('saint-')) hit.name = hit.name.replace(/^Saint /, 'St. ');
    const list = _idx.get(slug);
    if (list) list.push(hit); else _idx.set(slug, [hit]);
    // "st-louis" should find "saint-louis"
    if (slug.startsWith('saint-')) {
      const alt = 'st-' + slug.slice(6);
      const l2 = _idx.get(alt);
      if (l2) l2.push(hit); else _idx.set(alt, [hit]);
    }
  }
  return _idx;
};
const ALIASES: Record<string, string> = { nyc: 'new-york', 'new-york-city': 'new-york', sf: 'san-francisco', philly: 'philadelphia', vegas: 'las-vegas', dc: 'washington' };
const findCity = (slug: string, st?: string): CityHit | null => {
  const list = index().get(ALIASES[slug] || slug);
  if (!list) return null;
  return st ? list.find(c => c.st.toLowerCase() === st) || null : list[0];
};

export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const prettyName = (tokens: string[]) =>
  tokens.map((w, i) => {
    if (w === 'and' && i > 0) return '&';
    if (w === 'co') return 'Co.';
    if (w === 'llc' || w === 'pllc') return w.toUpperCase();
    if (w === 'inc') return 'Inc.';
    if (w === 'exp') return 'eXp';
    if (w === 're' || w === 'remax') return w === 're' ? 'RE' : 'RE/MAX';
    if (/^\d/.test(w)) return w;
    return w[0].toUpperCase() + w.slice(1);
  }).join(' ');

// ------------------------------------------------------------- H1 styles
/** H1 choices for the dashboard. The default adds nothing to the link. */
export const H1_OPTIONS: { label: string; slug: string }[] = [
  { label: 'Top-Rated Realtor', slug: '' },
  { label: '5-Star Realtor', slug: '5-star-realtor' },
  { label: '#1 Realtor', slug: 'no1-realtor' },
  { label: 'Trusted Local Realtor', slug: 'trusted-local-realtor' },
  { label: 'Luxury Realtor', slug: 'luxury-realtor' },
  { label: 'Best Real Estate Agent', slug: 'best-real-estate-agent' },
];

/** H1 choices for a mortgage broker demo. */
export const MORTGAGE_H1_OPTIONS: { label: string; slug: string }[] = [
  { label: 'Top-Rated Mortgage Broker', slug: '' },
  { label: '5-Star Mortgage Broker', slug: '5-star-mortgage-broker' },
  { label: '#1 Mortgage Broker', slug: 'no1-mortgage-broker' },
  { label: 'Trusted Local Mortgage Broker', slug: 'trusted-local-mortgage-broker' },
  { label: 'Best Mortgage Broker', slug: 'best-mortgage-broker' },
  { label: 'Expert Mortgage Advisor', slug: 'expert-mortgage-advisor' },
];

export type SiteType = 'realtor' | 'mortgage';

/** Places outside the US/Canada city list, longest first, so a name is never read as the place. */
const COUNTRIES = [
  'turks-and-caicos-islands', 'turks-and-caicos', 'british-virgin-islands', 'us-virgin-islands', 'dominican-republic',
  'united-arab-emirates', 'united-kingdom', 'cayman-islands', 'grand-cayman', 'virgin-islands', 'new-zealand',
  'south-africa', 'puerto-rico', 'costa-rica', 'saudi-arabia', 'el-salvador', 'st-lucia', 'saint-lucia',
  'bahamas', 'bermuda', 'jamaica', 'barbados', 'aruba', 'curacao', 'belize', 'panama', 'mexico', 'guam',
  'trinidad', 'uk', 'england', 'scotland', 'ireland', 'australia', 'uae', 'dubai', 'qatar', 'pakistan',
  'india', 'philippines', 'nigeria', 'kenya', 'singapore', 'malaysia', 'spain', 'portugal', 'italy', 'france', 'germany',
];
/** Mortgage demo paths start with this token: /mb-apex-mortgage-toronto-4165550100 */
const MORTGAGE_PREFIX = 'mb';

// ------------------------------------------------------------- parse
function stateNames(): [string, string][] { return STATE_NAMES_LIST; }
/** "Florida" -> "FL", or undefined. */
export function stateCodeFor(name: string): string | undefined { const n = name.trim().toLowerCase(); return STATE_NAMES_LIST.find(([s]) => s === n)?.[1]; }
function stateFullName(code: string): string {
  const hit = STATE_NAMES_LIST.filter(([, c]) => c === code.toUpperCase()).sort((a, b) => b[0].length - a[0].length)[0];
  const full = hit ? hit[0].replace(/\b\w/g, m => m.toUpperCase()).replace(/\bOf\b/, 'of').replace(/\bAnd\b/, 'and') : code.toUpperCase();
  return full;
}
export interface CleanLinkData {
  type?: SiteType;
  name?: string; city: string; keyword?: string; phone?: string; agentName?: string;
  email?: string; whatsapp?: string; salesVolume?: string; experienceYears?: string; generic: boolean;
}

/** Turns a path slug (+ optional query) into realtor data, or null for "/" and asset paths. */
export function parseCleanLink(pathname: string, search = ''): CleanLinkData | null {
  const seg = decodeURIComponent(pathname).split('/').filter(Boolean).pop() || '';
  if (!seg || /\.[a-z0-9]{2,5}$/i.test(seg)) return null;
  let tokens = slugify(seg).split('-').filter(Boolean);
  if (!tokens.length) return null;

  // mortgage broker demo: /mb-... or a plain /mortgage-broker-toronto
  let type: SiteType = 'realtor';
  if (tokens[0] === MORTGAGE_PREFIX && tokens.length > 1) { type = 'mortgage'; tokens = tokens.slice(1); }
  else if (tokens[0] === 'mortgage' && tokens.length > 1) type = 'mortgage';

  // H1 style at the start: /5-star-realtor-vance-realty-paso-robles-8052389900
  let h1: string | undefined;
  for (const o of type === 'mortgage' ? MORTGAGE_H1_OPTIONS : H1_OPTIONS) {
    if (!o.slug) continue;
    const pre = o.slug.split('-');
    if (tokens.length > pre.length && pre.every((t, i) => tokens[i] === t)) { h1 = o.label; tokens = tokens.slice(pre.length); break; }
  }

  // trailing phone number: /central-valley-prime-realty-fresno-5594382200
  let pathPhone: string | undefined;
  if (tokens.length > 1 && /^1?\d{10}$/.test(tokens[tokens.length - 1])) pathPhone = tokens.pop();

  // trailing state / province code, or full name ("...-florida", "...-new-york")
  let st: string | undefined;
  if (tokens.length > 1 && STATES.has(tokens[tokens.length - 1])) st = tokens.pop();
  else {
    for (const [n, c] of stateNames()) {
      const nt = n.split(' ');
      if (tokens.length > nt.length && nt.every((t, i) => tokens[tokens.length - nt.length + i] === t) && !findCity(nt.join('-'))) {
        tokens = tokens.slice(0, -nt.length); st = c.toLowerCase(); break;
      }
    }
  }

  // longest city match at the end, then at the start
  let city: CityHit | null = null;
  let rest = tokens;
  let cityAtStart = false;
  for (let n = Math.min(4, tokens.length); n >= 1 && !city; n--) {
    const hit = findCity(tokens.slice(-n).join('-'), st);
    if (hit) { city = hit; rest = tokens.slice(0, -n); }
  }
  if (!city) {
    for (let n = Math.min(4, tokens.length); n >= 1 && !city; n--) {
      const hit = findCity(tokens.slice(0, n).join('-'), st);
      if (hit) { city = hit; rest = tokens.slice(n); cityAtStart = true; }
    }
  }
  // a lone generic word is never a city ("/realtor" alone)
  if (city && rest.length === 0 && GENERIC.has(tokens[0]) && tokens.length === 1) city = null;

  let cityName: string;
  if (city) {
    cityName = `${city.name}, ${city.st}`;
  } else if (st) {
    // no known city but a state is given ("/johnny-florida"): the place is the
    // state, and the words before it are the business name, never the city
    cityName = stateFullName(st);
  } else {
    // place outside our US/Canada list. Links from the dashboard mark it with "in":
    // /yoana-bonilla-in-cayman-islands. Older links: a known country at the end.
    const inAt = tokens.lastIndexOf('in');
    let place: string[] | null = null;
    if (inAt > 0 && inAt < tokens.length - 1) { place = tokens.slice(inAt + 1); rest = tokens.slice(0, inAt); }
    if (!place) {
      for (const c of COUNTRIES) {
        const ct = c.split('-');
        if (tokens.length > ct.length && ct.every((t, i) => tokens[tokens.length - ct.length + i] === t)) {
          place = tokens.slice(-ct.length); rest = tokens.slice(0, -ct.length); break;
        }
      }
    }
    if (!place) {
      // otherwise: words after the generic ones are the place
      const firstPlace = tokens.findIndex(t => !GENERIC.has(t));
      if (firstPlace < 0) return null;
      rest = tokens.slice(0, firstPlace);
      place = tokens.slice(firstPlace);
    }
    cityName = titleCase(place.join('-')) + (st ? `, ${st.toUpperCase()}` : '');
  }

  const generic = rest.every(t => GENERIC.has(t));
  const out: CleanLinkData = { type, city: cityName, generic };
  if (rest.length) {
    if (generic) {
      while (rest.length > 1 && ['in', 'near', 'for', 'the'].includes(rest[rest.length - 1])) rest = rest.slice(0, -1);
      const kw = rest.join(' ');
      if (!PLAIN_KEYWORDS.has(kw)) out.keyword = titleCase(rest.join('-')).replace(/\bReal Estate\b/, 'Real Estate');
    } else {
      // the city is part of the business name when the slug starts with it
      out.name = prettyName(cityAtStart && city ? [...city.slug.split('-'), ...rest] : rest);
    }
  }

  const q = new URLSearchParams(search);
  const get = (k: string) => (q.get(k) || '').trim() || undefined;
  if (get('n')) out.name = get('n');
  if (h1) out.keyword = h1;
  if (get('k')) out.keyword = get('k');
  out.phone = get('p') || pathPhone;
  out.agentName = get('a');
  out.email = get('e');
  out.whatsapp = get('w');
  out.salesVolume = get('s');
  out.experienceYears = get('x');
  return out;
}

const fmtPhone = (p: string) => {
  const d = p.replace(/\D/g, '');
  if (d.length === 10) return `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length === 11 && d[0] === '1') return `+1 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  return p;
};

/** Merges clean-link data into a full profile. */
export function profileFromCleanLink(d: CleanLinkData, base: RealtorProfile): RealtorProfile {
  const cityShort = d.city.split(',')[0].trim();
  if (d.type === 'mortgage') {
    const mName = d.name || `${cityShort} Mortgage Group`;
    const mPhone = d.phone ? fmtPhone(d.phone) : base.phone;
    return {
      ...base,
      siteType: 'mortgage',
      name: mName,
      agentName: d.agentName || mName,
      city: d.city,
      address: `Financial District, ${d.city}`,
      phone: mPhone,
      email: d.email || `hello@${mName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      whatsapp: (d.whatsapp || (d.phone ? mPhone : base.whatsapp)).replace(/[^0-9+]/g, ''),
      primaryKeyword: d.keyword && !PLAIN_KEYWORDS.has(d.keyword.toLowerCase()) ? d.keyword : 'Top-Rated Mortgage Broker',
      salesVolume: d.salesVolume || '$420M+',
      experienceYears: d.experienceYears || '15+ Years',
      title: 'Licensed Mortgage Broker',
      bio: `${d.agentName || mName} shops dozens of lenders to find ${cityShort} homebuyers and homeowners the right mortgage at the best available rate.`,
      isCustomDemo: true,
    };
  }
  const name = d.name || `${cityShort} Premier Realty`;
  const phone = d.phone ? fmtPhone(d.phone) : base.phone;
  return {
    ...base,
    name,
    agentName: d.agentName || name,
    city: d.city,
    address: `Prime Business District, ${d.city}`,
    phone,
    email: d.email || `info@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
    whatsapp: (d.whatsapp || (d.phone ? phone : base.whatsapp)).replace(/[^0-9+]/g, ''),
    primaryKeyword: d.keyword || base.primaryKeyword,
    salesVolume: d.salesVolume || base.salesVolume,
    experienceYears: d.experienceYears || base.experienceYears,
    title: `${d.keyword || 'Real Estate Advisor'} · ${cityShort}`,
    bio: `${d.agentName || name} helps buyers and sellers across ${cityShort} with honest pricing advice, strong marketing and a smooth closing.`,
    isCustomDemo: true,
  };
}

// ------------------------------------------------------------- build
export interface CleanLinkInput {
  name?: string; city?: string; address?: string; phone?: string; keyword?: string;
  agentName?: string; email?: string; whatsapp?: string; salesVolume?: string; experienceYears?: string;
}

/** Full state / province names -> codes, longest first ("West Virginia" before "Virginia"). */
const STATE_NAMES_LIST: [string, string][] = [["newfoundland and labrador", "NL"], ["northwest territories", "NT"], ["district of columbia", "DC"], ["prince edward island", "PE"], ["british columbia", "BC"], ["north carolina", "NC"], ["south carolina", "SC"], ["massachusetts", "MA"], ["new hampshire", "NH"], ["west virginia", "WV"], ["new brunswick", "NB"], ["north dakota", "ND"], ["pennsylvania", "PA"], ["rhode island", "RI"], ["south dakota", "SD"], ["newfoundland", "NL"], ["saskatchewan", "SK"], ["connecticut", "CT"], ["mississippi", "MS"], ["nova scotia", "NS"], ["california", "CA"], ["new jersey", "NJ"], ["new mexico", "NM"], ["washington", "WA"], ["louisiana", "LA"], ["minnesota", "MN"], ["tennessee", "TN"], ["wisconsin", "WI"], ["arkansas", "AR"], ["colorado", "CO"], ["delaware", "DE"], ["illinois", "IL"], ["kentucky", "KY"], ["maryland", "MD"], ["michigan", "MI"], ["missouri", "MO"], ["nebraska", "NE"], ["new york", "NY"], ["oklahoma", "OK"], ["virginia", "VA"], ["manitoba", "MB"], ["alabama", "AL"], ["arizona", "AZ"], ["florida", "FL"], ["georgia", "GA"], ["indiana", "IN"], ["montana", "MT"], ["vermont", "VT"], ["wyoming", "WY"], ["alberta", "AB"], ["nunavut", "NU"], ["ontario", "ON"], ["alaska", "AK"], ["hawaii", "HI"], ["kansas", "KS"], ["nevada", "NV"], ["oregon", "OR"], ["quebec", "QC"], ["idaho", "ID"], ["maine", "ME"], ["texas", "TX"], ["yukon", "YT"], ["iowa", "IA"], ["ohio", "OH"], ["utah", "UT"]];
/** "Palm Bay, Florida 32905" -> "Palm Bay, FL 32905"; also drops a trailing ", USA" / ", Canada". */
const codeStates = (t: string) => {
  let out = t.replace(/,?\s*(USA|U\.S\.A\.|United States|Canada)\s*$/i, '').trim();
  for (const [n, c] of STATE_NAMES_LIST) {
    const re = new RegExp(`(^|[\\s,])${n.replace(/ /g, '\\s+')}(?=\\s*(\\d|[A-Z]\\d[A-Z]|$))`, 'i');
    if (re.test(out)) { out = out.replace(re, `$1${c}`); break; }
  }
  return out;
};

/** "Fresno, CA" from a city field or a full address (street ignored). */
export function cityFromText(city?: string, address?: string): { city: string; st?: string } {
  city = city ? codeStates(city) : city; address = address ? codeStates(address) : address;
  const parts = [city, address].filter(Boolean).join(', ').split(',').map(s => s.trim()).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i--) {
    const m = parts[i].match(/^([A-Za-z]{2})(\s+[A-Z0-9][A-Z0-9 -]{2,8})?$/);
    if (m && STATES.has(m[1].toLowerCase()) && i > 0) {
      const c = parts[i - 1].replace(/^\d+\s.*?\s(?=[A-Z][a-z]+$)/, '');
      if (!/\d/.test(c)) return { city: c, st: m[1].toUpperCase() };
    }
  }
  // "Fresno" or "Fresno CA" or "Paso Robles"
  const lone = (city || parts[parts.length - 1] || '').trim();
  const m2 = lone.match(/^(.*?)[\s,]+([A-Za-z]{2})$/);
  if (m2 && STATES.has(m2[2].toLowerCase())) return { city: m2[1], st: m2[2].toUpperCase() };
  const hit = findCity(slugify(lone));
  return hit ? { city: hit.name, st: hit.st } : { city: lone };
}

/** Builds the short path + query for a realtor. Keeps only what is needed. */
export function buildCleanLink(inp: CleanLinkInput, origin = SITE_ORIGIN, phoneInPath = false): string {
  const { city, st } = cityFromText(inp.city, inp.address);
  const citySlug = slugify(city);
  const nameSlug = slugify(inp.name || '');
  let slug: string;
  if (!nameSlug) slug = `realtor-${citySlug}`;
  else if (nameSlug.startsWith(citySlug + '-')) slug = nameSlug;            // "Fresno Prime Realty"
  else slug = `${nameSlug}-${citySlug}`;
  // add the state only when the city is ambiguous or unknown
  if (st) {
    const first = findCity(citySlug);
    if (!first || first.st !== st) slug += `-${st.toLowerCase()}`;
  }

  const q = new URLSearchParams();
  // keep the exact name when the slug cannot reproduce it
  const parsed = parseCleanLink('/' + slug);
  if (inp.name && parsed && (parsed.name || '').toLowerCase() !== inp.name.trim().toLowerCase()) {
    const loose = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (loose(parsed.name || '') !== loose(inp.name)) q.set('n', inp.name.trim());
  }
  if (inp.phone) {
    const d0 = inp.phone.replace(/\D/g, '');
    const d = d0.length === 11 && d0[0] === '1' ? d0.slice(1) : d0;
    if (phoneInPath && d.length === 10) slug += `-${d}`; else q.set('p', d);
  }
  if (inp.keyword && !/^top-rated 5-star professional realtor$/i.test(inp.keyword.trim())) q.set('k', inp.keyword.trim());
  if (inp.agentName && inp.agentName.trim() !== (inp.name || '').trim()) q.set('a', inp.agentName.trim());
  if (inp.email) q.set('e', inp.email.trim());
  if (inp.whatsapp && inp.whatsapp.replace(/\D/g, '') !== (inp.phone || '').replace(/\D/g, '')) q.set('w', inp.whatsapp.replace(/[^\d+]/g, ''));
  if (inp.salesVolume) q.set('s', inp.salesVolume.trim());
  if (inp.experienceYears) q.set('x', inp.experienceYears.trim());
  const qs = q.toString();
  return `${origin.replace(/\/$/, '')}/${slug}${qs ? '?' + qs : ''}`;
}

/** The simple dashboard link: [h1-style-]name-city[-st]-phone. No query string. */
export function buildSimpleLink(inp: { name: string; address: string; phone?: string; h1?: string; type?: SiteType }, origin = SITE_ORIGIN): string {
  const { city, st } = cityFromText(undefined, inp.address);
  const citySlug = slugify(city);
  const nameSlug = slugify(inp.name || '');
  // a place we don't know (outside US/Canada) gets "in" so the name is never read as the place
  const known = !!st || !!findCity(citySlug);
  const join = known ? '-' : '-in-';
  let slug = !nameSlug ? `realtor${join}${citySlug}` : nameSlug.startsWith(citySlug + '-') ? nameSlug : `${nameSlug}${join}${citySlug}`;
  if (st) { const first = findCity(citySlug); if (!first || first.st !== st) slug += `-${st.toLowerCase()}`; }
  const d0 = (inp.phone || '').replace(/\D/g, '');
  const d = d0.length === 11 && d0[0] === '1' ? d0.slice(1) : d0;
  if (d.length === 10) slug += `-${d}`;
  const mortgage = inp.type === 'mortgage';
  const pre = (mortgage ? MORTGAGE_H1_OPTIONS : H1_OPTIONS).find(o => o.label === inp.h1)?.slug;
  if (pre) slug = `${pre}-${slug}`;
  if (mortgage) slug = `${MORTGAGE_PREFIX}-${slug}`;
  return `${origin.replace(/\/$/, '')}/${slug}`;
}

/** City for the H1 preview: "Fresno, CA". */
export const cityLabel = (address: string) => { const c = cityFromText(undefined, address); return c.st ? `${c.city}, ${c.st}` : c.city; };

/** Turns free text like "realtor fresno" or "luxury realtor houston tx" into a link. */
export const quickLink = (text: string, origin = SITE_ORIGIN) => {
  const slug = slugify(text);
  return slug ? `${origin.replace(/\/$/, '')}/${slug}` : '';
};

/** Origin to put in generated links: the custom domain unless running locally. */
export const linkOrigin = () => {
  if (typeof window === 'undefined') return SITE_ORIGIN;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' ? window.location.origin : SITE_ORIGIN;
};
