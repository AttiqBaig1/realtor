/**
 * Local market content for a demo: listings, areas and reviews built from the
 * realtor's own city (US or Canada), so a demo never shows Dubai or London.
 */
import { CITY_DATA } from './cityIndex';
import { stateCodeFor } from '../utils/cleanLink';
import type { Property, RealtorProfile, Testimonial } from '../types';

export const CA_PROVINCES = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT']);

const U = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export interface Market {
  city: string; st: string; isCA: boolean; country: 'United States' | 'Canada';
  /** neighborhoods of the home city */
  nearby: string[]; cur: string;
  /** place outside the US/Canada */
  intl?: boolean;
}

const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

export function marketFor(p: Pick<RealtorProfile, 'city'>): Market {
  const [rawCity, rawSt = ''] = (p.city || 'Paso Robles, CA').split(',').map(s => s.trim());
  let st = (rawSt.match(/^[A-Za-z]{2}\b/)?.[0] || '').toUpperCase();
  // a whole state / province ("Florida"): its biggest cities are the areas
  const stateOnly = !st ? stateCodeFor(rawCity) : undefined;
  if (stateOnly) st = stateOnly;
  const isCA = CA_PROVINCES.has(st);
  const c = rawCity || 'Your City';
  // neighborhoods of the home city (the city index has no coordinates, so no "nearby towns")
  let nearby = [`North ${c}`, `Downtown ${c}`, `West ${c}`, `South ${c}`, `East ${c}`];
  if (stateOnly) {
    nearby = CITY_DATA.split(';').map(r => r.split(':')).filter(([, s]) => s === stateOnly).slice(0, 5)
      .map(([slug, , disp]) => disp || slug.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' '));
  }
  // outside the US/Canada (no state, e.g. "Cayman Islands"): the place is the country
  const intl = !st && !!rawCity;
  if (intl) nearby = ['Downtown', 'Waterfront', 'Seaside', 'Hillside', 'Town Centre'];
  return { city: rawCity || 'Your City', st, isCA, intl, country: intl ? (rawSt || rawCity) : isCA ? 'Canada' : 'United States', nearby, cur: isCA ? 'CA$' : '$' };
}

/** Areas for the "areas we serve" grid: the home city first, then the largest nearby cities. */
export function localAreas(p: RealtorProfile) {
  const m = marketFor(p);
  const imgs = ['1600596542815-ffad4c1539a9', '1570129477492-45c003edd2be', '1564013799919-ab600027ffc6', '1605276374104-dee2a0ed3cd6', '1568605114967-8130f3a36994', '1576941089067-2de3c901e126', '1512917774080-9991f1c4c750', '1600585154340-be6161a56a0c'];
  const names = m.intl ? m.nearby.slice(0, 4).map(n => `${n} ${m.city}`) : [m.city, ...m.nearby].slice(0, 4);
  return names.map((name, i) => ({
    name, image: U(imgs[i % imgs.length], 700),
    count: i === 0 ? 40 + (hash(name) % 60) : 8 + (hash(name) % 30),
    country: m.st ? `${m.st}, ${m.isCA ? 'Canada' : 'USA'}` : m.country,
  }));
}

// ---------------------------------------------------------------- listings
const STREETS = ['Oak Hollow Dr', 'Maple Ridge Ln', 'Willow Creek Rd', 'Cedar Park Ave', 'Lakeview Ter', 'Sunset Ridge Ct', 'Birchwood Way', 'Highland Ave', 'Meadowbrook Dr', 'Stonegate Blvd'];

interface Tpl {
  title: string; short: string; desc: string; price: number; type: Property['propertyType'];
  bd: number; ba: number; area: number; year: number; status: Property['status']; park: number;
  imgs: string[]; amen: string[]; featured?: boolean; nearbyCity?: boolean;
}

const TPL: Tpl[] = [
  {
    title: 'Modern Farmhouse with Chef’s Kitchen', type: 'House', price: 1249000, bd: 5, ba: 4, area: 4120, year: 2022, status: 'Ready', park: 3, featured: true,
    short: 'Board-and-batten farmhouse on a quiet cul-de-sac with a vaulted great room, quartz chef’s kitchen and a covered patio.',
    desc: 'Built in 2022, this five-bedroom farmhouse pairs warm white oak floors with a bright open plan. The kitchen has a 10-foot island, a walk-in pantry and pro-style appliances. The main-floor primary suite opens to the backyard, and upstairs a bonus room works as a media room or office. Fenced yard, three-car garage and top-rated schools close by.',
    imgs: ['1600596542815-ffad4c1539a9', '1600585154340-be6161a56a0c', '1600607687939-ce8a6c25118c', '1600566753376-12c8ab7fb75b', '1512917774080-9991f1c4c750'],
    amen: ['Open Floor Plan', 'Chef’s Kitchen', 'Main-Floor Primary Suite', 'Home Office', 'Covered Patio', '3-Car Garage', 'Smart Thermostat', 'Fenced Yard'],
  },
  {
    title: 'Renovated Craftsman Close to Downtown', type: 'House', price: 689000, bd: 3, ba: 2, area: 1980, year: 1948, status: 'Ready', park: 2, featured: true,
    short: 'Classic front porch, original built-ins and a fully updated kitchen and baths, a short walk to cafés and parks.',
    desc: 'This 1948 craftsman keeps its character, with the deep front porch, built-in bookcases and wood windows, while the kitchen, baths, roof and HVAC were all updated in the last three years. A detached studio in the back works for a home office or guests. Walk to downtown shops, restaurants and the farmers market.',
    imgs: ['1570129477492-45c003edd2be', '1600585154526-990dced4db0d', '1600607687920-4e2a09cf159d', '1600566753376-12c8ab7fb75b', '1600573472550-8090b5e0745e'],
    amen: ['Updated Kitchen', 'Original Built-Ins', 'Front Porch', 'Backyard Studio', 'New Roof', 'Central Air', 'Walk to Downtown'],
  },
  {
    title: 'Downtown Corner Condo with City Views', type: 'Condo', price: 459000, bd: 2, ba: 2, area: 1240, year: 2019, status: 'Ready', park: 1, featured: true,
    short: 'Corner unit with floor-to-ceiling windows, a private balcony and a gym, rooftop deck and secure parking in the building.',
    desc: 'A bright corner condo on a high floor with views in two directions. Both bedrooms have their own bathroom, and the open kitchen has stone counters and a breakfast bar. The building offers a fitness center, a rooftop deck with grills, package lockers and one secure parking space. Low HOA fees for the area.',
    imgs: ['1600607687939-ce8a6c25118c', '1600585154340-be6161a56a0c', '1600596542815-ffad4c1539a9', '1512917774080-9991f1c4c750', '1580587771525-78b9dba3b914'],
    amen: ['City Views', 'Private Balcony', 'Fitness Center', 'Rooftop Deck', 'Secure Parking', 'In-Unit Laundry', 'Pet Friendly'],
  },
  {
    title: 'Lakefront Contemporary with Private Dock', type: 'Estate', price: 1875000, bd: 4, ba: 5, area: 4850, year: 2018, status: 'Exclusive', park: 3, featured: true,
    short: 'Walls of glass facing the water, a private dock, an infinity-edge pool and a lower-level walkout with a guest suite.',
    desc: 'Set on a gently sloping lot with 120 feet of shoreline, this contemporary home is built around the view. The main level has a two-story living room, a kitchen with a scullery and a wraparound deck. The lower level walks out to the pool and dock and includes a guest suite, a gym and a wet bar.',
    imgs: ['1613977257363-707ba9348227', '1613490493576-7fde63acd811', '1512915922686-57c11dde9b6b', '1600585154526-990dced4db0d', '1580587771525-78b9dba3b914'],
    amen: ['Waterfront', 'Private Dock', 'Swimming Pool', 'Walkout Lower Level', 'Guest Suite', 'Home Gym', 'Wine Storage', 'EV Charger'],
  },
  {
    title: 'End-Unit Townhome Steps from the Park', type: 'Townhouse', price: 529000, bd: 3, ba: 3, area: 1860, year: 2016, status: 'Ready', park: 2, nearbyCity: true,
    short: 'Low-maintenance end unit with extra windows, an attached two-car garage and a trail entrance across the street.',
    desc: 'This end-unit townhome gets more light than most, with windows on three sides. The main floor is open from kitchen to living room, and all three bedrooms are upstairs, including a primary suite with a walk-in closet. The HOA covers lawn care and snow removal. Trails, a playground and a dog park are across the street.',
    imgs: ['1600585154340-be6161a56a0c', '1600596542815-ffad4c1539a9', '1600607687920-4e2a09cf159d', '1542314831-068cd1dbfeeb', '1600573472550-8090b5e0745e'],
    amen: ['End Unit', '2-Car Garage', 'Walk-In Closet', 'Lawn Care Included', 'Near Trails', 'Low HOA'],
  },
  {
    title: 'New-Construction Two-Story, Move In This Spring', type: 'House', price: 849000, bd: 4, ba: 3, area: 3200, year: 2026, status: 'Under Construction', park: 2, nearbyCity: true,
    short: 'Energy-efficient new build with a builder warranty, a flex room and a large kitchen island. Buyers can still pick finishes.',
    desc: 'Still early enough to choose your own cabinets, flooring and fixtures. The plan includes a first-floor flex room, an open kitchen and family room, four bedrooms upstairs and a laundry room on the bedroom level. High-efficiency HVAC, solar-ready roof and a 10-year structural warranty from the builder.',
    imgs: ['1512917774080-9991f1c4c750', '1613977257363-707ba9348227', '1600585154340-be6161a56a0c', '1580587771525-78b9dba3b914', '1600596542815-ffad4c1539a9'],
    amen: ['New Construction', 'Builder Warranty', 'Energy Efficient', 'Flex Room', 'Choose Your Finishes', 'Solar Ready'],
  },
  {
    title: 'Gated Estate on Two Acres', type: 'Estate', price: 2450000, bd: 6, ba: 7, area: 6900, year: 2014, status: 'Exclusive', park: 4,
    short: 'Private gated estate with a resort-style pool, an outdoor kitchen, a guest house and room for a sport court.',
    desc: 'Behind a private gate on two landscaped acres, this six-bedroom estate is built for hosting. The main house has formal and casual living spaces, a theater room and a wine room. Outside are a resort-style pool and spa, a covered outdoor kitchen and a one-bedroom guest house. Four-car garage with an EV charger.',
    imgs: ['1542314831-068cd1dbfeeb', '1600585154340-be6161a56a0c', '1600596542815-ffad4c1539a9', '1600607687920-4e2a09cf159d', '1512917774080-9991f1c4c750'],
    amen: ['Gated Entry', 'Pool & Spa', 'Outdoor Kitchen', 'Guest House', 'Theater Room', 'Wine Room', '4-Car Garage', 'EV Charger'],
  },
  {
    title: 'Single-Story Ranch with Pool and RV Parking', type: 'House', price: 735000, bd: 4, ba: 3, area: 2640, year: 2004, status: 'Ready', park: 3, nearbyCity: true,
    short: 'Everything on one level, a sparkling pool, a big lot with RV parking and a remodeled kitchen.',
    desc: 'A one-story layout with a split floor plan, so the primary suite sits apart from the other bedrooms. The remodeled kitchen opens to the family room and the backyard, where a pool, a shade pergola and fruit trees fill the large lot. Side gate with room for an RV or boat. Owned solar keeps power bills low.',
    imgs: ['1613490493576-7fde63acd811', '1613977257363-707ba9348227', '1512915922686-57c11dde9b6b', '1600585154526-990dced4db0d', '1580587771525-78b9dba3b914'],
    amen: ['Single Story', 'Swimming Pool', 'RV Parking', 'Owned Solar', 'Remodeled Kitchen', 'Large Lot'],
  },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function buildLocalListings(p: RealtorProfile): Property[] {
  const m = marketFor(p);
  const h = hash(m.city + m.st);
  // Canadian list prices run a bit higher in CAD
  const mult = m.isCA ? 1.3 : 1;
  const round = (n: number) => Math.round((n * mult) / 5000) * 5000 - 1000;
  let n = 0;
  return TPL.map((t, i) => {
    const city = m.intl ? m.nearby[i % m.nearby.length] : stateCodeFor(m.city) ? m.nearby[i % m.nearby.length] || m.city : t.nearbyCity && m.nearby[n] ? m.nearby[n++] : m.city;
    const num = 100 + ((h >> (i % 16)) % 8800);
    const street = STREETS[(h + i * 3) % STREETS.length];
    const title = t.title;
    return {
      id: `prop-${i + 1}`,
      title,
      slug: slug(`${title}-${city}`),
      shortDescription: t.short,
      description: t.desc,
      price: round(t.price),
      purpose: 'Sale',
      propertyType: t.type,
      location: {
        address: `${num} ${street}`, city, state: m.st, country: m.country,
        zipCode: m.isCA || m.intl ? '' : String(10000 + (h % 89999)).padStart(5, '0'),
        coordinates: { lat: 0, lng: 0 },
      },
      bedrooms: t.bd, bathrooms: t.ba, balcony: t.type === 'Condo' ? 1 : 0, parking: t.park,
      area: t.area, areaUnit: 'sq ft', yearBuilt: t.year, status: t.status,
      amenities: t.amen,
      images: t.imgs.map(id => U(id)),
      thumbnail: U(t.imgs[0]),
      floorPlan: U('1600585152220-90363fe7e115', 1200),
      seoTitle: `${title} | ${city}, ${m.st}`,
      seoDescription: t.short,
      seoKeywords: [`${city} homes for sale`, `${t.type} in ${city}`, `${m.city} realtor`],
      featured: !!t.featured,
      isPublished: true,
      views: 300 + ((h >> i) % 2400),
      rating: 5,
      agent: {
        name: p.agentName || p.name, title: p.title || 'Listing Agent', phone: p.phone, email: p.email,
        avatar: p.avatar, experience: p.experienceYears || '', languages: m.isCA && m.st === 'QC' ? ['English', 'French'] : ['English'],
      },
      nearbyPlaces: [
        { name: `${city} Elementary & High School`, category: 'School', distance: '0.8 miles', time: '4 min drive' },
        { name: `${city} Medical Center`, category: 'Hospital', distance: '2.4 miles', time: '7 min drive' },
        { name: 'Grocery & Shopping Center', category: 'Mall', distance: '1.1 miles', time: '4 min drive' },
        { name: 'Regional Airport', category: 'Airport', distance: '14 miles', time: '22 min drive' },
      ],
      createdAt: '2026-11-0' + ((i % 9) + 1),
    } as Property;
  });
}

// ---------------------------------------------------------------- reviews
const stateNameOf = (m: Market) => (stateCodeFor(m.city) ? m.city : '');

export function buildLocalTestimonials(p: RealtorProfile): Testimonial[] {
  const m = marketFor(p);
  const agent = (p.agentName || p.name).split(' ')[0];
  const other = m.nearby[0] || m.city;
  const loc = (c: string) => (m.intl ? (c === m.city ? c : `${c}, ${m.city}`) : m.st && !c.includes(',') && c !== stateNameOf(m) ? `${c}, ${m.st}` : c);
  return [
    {
      id: 't-1', clientName: 'Jessica & Ryan M.', role: 'First-time buyers', location: loc(m.city),
      photo: U('1534528741775-53994a69daeb', 600), rating: 5, featured: true, date: '2026-10-14',
      review: `We were nervous first-time buyers and ${agent} walked us through every step. We lost two bids before we found our place, and each time we got honest advice on what to offer. We closed under asking with the inspection repairs covered.`,
      propertyBought: `3-bed home in ${m.city}`,
    },
    {
      id: 't-2', clientName: 'David Thompson', role: 'Sold his family home', location: loc(other),
      photo: U('1507003211169-0a1dd7228f2d', 600), rating: 5, featured: true, date: '2026-09-02',
      review: `${agent} priced our house right from day one. Professional photos, a video tour and two open houses brought in four offers the first weekend. We sold above list in nine days.`,
      propertyBought: 'Sold above asking',
    },
    {
      id: 't-3', clientName: 'Priya Shah', role: 'Relocated for work', location: loc(m.city),
      photo: U('1580489944761-15a19d654956', 600), rating: 5, featured: true, date: '2026-07-21',
      review: `I was moving from out of ${m.isCA ? 'province' : 'state'} and could only visit once. ${agent} did video walkthroughs, checked the neighborhoods for me and had everything lined up for a two-day trip. I got the keys on schedule.`,
      propertyBought: `Townhome near ${m.city}`,
    },
    {
      id: 't-4', clientName: 'Mark & Linda K.', role: 'Downsized after retirement', location: loc(m.nearby[1] || m.city),
      photo: U('1500648767791-00dcc994a43e', 600), rating: 5, featured: true, date: '2026-05-30',
      review: `We sold our home of 25 years and bought a single-story place in the same month. ${agent} coordinated both closings so we only moved once. Patient, organized and always reachable.`,
      propertyBought: 'Sold & bought same month',
    },
  ];
}
