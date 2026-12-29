const BASE = import.meta.env.BASE_URL;

export type VehicleId = 'innova' | 'tempo' | 'bus1' | 'bus2';

export interface FleetVehicle {
  id: VehicleId;
  index: string;
  name: string;
  category: string;
  registration?: string;
  seats: string;
  luggage: string;
  cooling: string;
  bestFor: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  realPhoto: string;
  realPhotoCaption: string;
  whatsappLabel: string;
}

export const WHATSAPP_NUMBER = '919964072266';
export const PHONE_DISPLAY = '+91 99640 72266';
export const OPERATING_HOURS = '8:00 AM – 10:00 PM';

export const FLEET_VEHICLES: FleetVehicle[] = [
  {
    id: 'innova',
    index: '01',
    name: 'Toyota Innova Crysta',
    category: 'Private Family SUV',
    seats: '6 – 7 Seater',
    luggage: '4 Large Bags',
    cooling: 'Dual-Zone AC',
    bestFor: 'Family trips, elders & Western Ghats',
    description:
      'Our most requested hill-station and family vehicle. Smooth captain-seat comfort across winding routes to Coorg, Chikkamagaluru, Ooty, and Wayanad with experienced outstation drivers.',
    specs: [
      { label: 'Seating', value: '6 – 7 Passengers' },
      { label: 'Baggage', value: '4 Suitcases' },
      { label: 'Climate', value: 'Dual-Zone AC' },
      { label: 'Ideal Route', value: 'Ghats & Airport' },
    ],
    realPhoto: `${BASE}images/fleet/innova-crysta.webp`,
    realPhotoCaption: 'White Toyota Innova Crysta · Hill-station & family travel',
    whatsappLabel: 'Toyota Innova Crysta (6–7 Seater)',
  },
  {
    id: 'tempo',
    index: '02',
    name: 'Force Tempo Traveller',
    category: 'High-Roof Group Van',
    seats: '12 – 17 Seater',
    luggage: '8+ Bags & Carrier',
    cooling: 'Roof-Duct AC',
    bestFor: 'Friends groups, reunions & temples',
    description:
      'Generous stand-up cabin height, pushback seats, and individual overhead AC vents so mid-sized families, friends, and pilgrimage batches stay together in one comfortable vehicle.',
    specs: [
      { label: 'Seating', value: '12 – 17 Passengers' },
      { label: 'Baggage', value: 'Rear + Roof Carrier' },
      { label: 'Climate', value: 'High-Output Duct AC' },
      { label: 'Ideal Route', value: 'Temples & Weekends' },
    ],
    realPhoto: `${BASE}images/trips/temple-student-group.jpg`,
    realPhotoCaption: 'Karnataka temple & group tour departure (12–17 Seater Tempo recommended)',
    whatsappLabel: 'Force Tempo Traveller (12–17 Seater)',
  },
  {
    id: 'bus1',
    index: '03',
    name: 'Sanchari Coach · KA\u00A051\u00A0AK\u00A08473',
    category: 'Owned Tourist Coach',
    registration: 'KA 51 AK 8473',
    seats: 'Executive Group Coach',
    luggage: 'Full Underbody Bay',
    cooling: 'Central AC Coach',
    bestFor: 'School excursions, weddings & Sabarimala',
    description:
      'Owned and maintained directly by Sanchari. Easily recognised by its tall panoramic windshield, angular quad headlamps, rear boarding ladder, and vertical LED tail clusters — built for Karnataka highways and interstate pilgrimage corridors.',
    specs: [
      { label: 'Registration', value: 'KA 51 AK 8473' },
      { label: 'Ownership', value: 'Direct Owned Coach' },
      { label: 'Luggage', value: 'Side Bay Compartments' },
      { label: 'Ideal Route', value: 'Schools & Weddings' },
    ],
    realPhoto: `${BASE}images/fleet/bus-ka51ak8473-front.jpg`,
    realPhotoCaption: 'Owned tourist coach KA 51 AK 8473 on the Western Ghats road',
    whatsappLabel: 'Sanchari Coach KA 51 AK 8473',
  },
  {
    id: 'bus2',
    index: '04',
    name: 'Sanchari Luxury · KA\u00A052\u00A0C\u00A04872',
    category: 'Flagship Luxury AC Coach',
    registration: 'KA 52 C 4872',
    seats: 'Luxury Air-Suspension',
    luggage: 'Large Underbody Bay',
    cooling: 'Dual Roof-Pod AC',
    bestFor: 'Corporate offsites, VIP & long-haul tours',
    description:
      'Our flagship pearl-white luxury coach carrying the signature amber waist stripe, full dark panoramic tinted glazing, dual roof-mounted AC pods, and serene curtain-lined seating for effortless multi-day outstation journeys.',
    specs: [
      { label: 'Registration', value: 'KA 52 C 4872' },
      { label: 'Class', value: 'Luxury AC Coach' },
      { label: 'Glazing', value: 'Panoramic Tinted Glass' },
      { label: 'Ideal Route', value: 'Corporate & Multi-Day' },
    ],
    realPhoto: `${BASE}images/fleet/bus-ka52c4872-luxury.jpg`,
    realPhotoCaption: 'Flagship owned luxury coach KA 52 C 4872',
    whatsappLabel: 'Sanchari Luxury Coach KA 52 C 4872',
  },
];

export interface DestinationEntry {
  name: string;
  state: string;
  corridor: string;
  distanceNote: string;
  image: string;
  tag: string;
}

export const DESTINATIONS: DestinationEntry[] = [
  {
    name: 'Coorg & Talakaveri',
    state: 'Karnataka',
    corridor: 'NH 275 via Mysuru',
    distanceNote: '250 – 270 km from Bengaluru',
    image: `${BASE}images/destinations/coorg.jpg`,
    tag: 'Hill Estates',
  },
  {
    name: 'Chikkamagaluru',
    state: 'Karnataka',
    corridor: 'NH 75 via Hassan',
    distanceNote: '245 km from Bengaluru',
    image: `${BASE}images/destinations/chikkamagaluru.jpg`,
    tag: 'Western Ghats',
  },
  {
    name: 'Mysuru & Srirangapatna',
    state: 'Karnataka',
    corridor: 'Bengaluru–Mysuru Expressway',
    distanceNote: '145 km from Bengaluru',
    image: `${BASE}images/destinations/mysore.jpg`,
    tag: 'Heritage',
  },
  {
    name: 'Hampi Ruins',
    state: 'Karnataka',
    corridor: 'NH 48 & NH 50',
    distanceNote: '340 km from Bengaluru',
    image: `${BASE}images/destinations/hampi.jpg`,
    tag: 'World Heritage',
  },
  {
    name: 'Dharmasthala & Kukke',
    state: 'Karnataka',
    corridor: 'Shiradi Ghat Corridor',
    distanceNote: '300 km from Bengaluru',
    image: `${BASE}images/destinations/dharmasthala.jpg`,
    tag: 'Pilgrimage',
  },
  {
    name: 'Murudeshwar & Gokarna',
    state: 'Karnataka',
    corridor: 'Coastal Highway',
    distanceNote: '490 km from Bengaluru',
    image: `${BASE}images/destinations/murudeshwar.jpg`,
    tag: 'Coastal',
  },
  {
    name: 'Ooty & Coonoor',
    state: 'Tamil Nadu',
    corridor: 'Bandipur – Masinagudi',
    distanceNote: '275 km from Bengaluru',
    image: `${BASE}images/destinations/ooty.jpg`,
    tag: 'Nilgiris',
  },
  {
    name: 'Wayanad',
    state: 'Kerala',
    corridor: 'NH 275 via Nagarhole',
    distanceNote: '280 km from Bengaluru',
    image: `${BASE}images/destinations/wayanad.jpg`,
    tag: 'Forest Hills',
  },
  {
    name: 'Tirupati Balaji',
    state: 'Andhra Pradesh',
    corridor: 'NH 75 via Chittoor',
    distanceNote: '250 km from Bengaluru',
    image: `${BASE}images/destinations/tirupati.jpg`,
    tag: 'Pilgrimage',
  },
  {
    name: 'Shirdi Sai Baba',
    state: 'Maharashtra',
    corridor: 'Long-Haul Interstate',
    distanceNote: '900+ km round-trip plan',
    image: `${BASE}images/destinations/shirdi.jpg`,
    tag: 'Pilgrimage',
  },
  {
    name: 'Sabarimala',
    state: 'Kerala',
    corridor: 'Mandala & Makaravilakku',
    distanceNote: 'Group coach batches',
    image: `${BASE}images/destinations/sabarimala.jpg`,
    tag: 'Pilgrimage',
  },
  {
    name: 'Goa',
    state: 'Goa',
    corridor: 'NH 48 via Hubballi',
    distanceNote: '560 km from Bengaluru',
    image: `${BASE}images/destinations/goa.jpg`,
    tag: 'Coastal',
  },
];

export const TRIP_TYPES = [
  'Family Trips',
  'Friends Getaways',
  'School & College Trips',
  'Corporate Offsites',
  'Temple & Pilgrimage Tours',
  'Senior Citizen Tours',
  'Wedding & Event Transport',
  'Airport Group Transfers',
];

export const ARRANGEMENTS = [
  {
    title: 'Dedicated Transport',
    note: 'Included by default',
    description: 'Doorstep pickup from Bengaluru and Mysuru with experienced drivers accustomed to Western Ghats roads and multi-day outstation schedules.',
  },
  {
    title: 'Accommodation',
    note: 'Arranged on request',
    description: 'Stays coordinated along your chosen route — from family hotels and heritage lodges to coffee-estate homestays.',
  },
  {
    title: 'Sightseeing & Route Pacing',
    note: 'Tailored itinerary',
    description: 'Practical day-by-day driving times built around temple darshan timings, sunrise viewpoints, and meal stops.',
  },
  {
    title: 'Meals, Tickets & Guides',
    note: 'Optional add-ons',
    description: 'Quoted transparently before confirmation based on group size and selected activities — never forced into every trip.',
  },
];

export const FAQS = [
  {
    q: 'How do I get a quote for my trip?',
    a: 'Share your pickup location, destination(s), travel date, and number of travellers. Our desk calculates the round-trip route and sends a clear quote with vehicle recommendation — tolls, parking, and any optional stays or meals are discussed upfront before confirmation.',
  },
  {
    q: 'Which vehicles do you actually own and operate?',
    a: 'We operate our own tourist coach (KA 51 AK 8473) and flagship luxury AC coach (KA 52 C 4872), alongside Toyota Innova Crysta SUVs and Force Tempo Travellers — matching each group to the right seating capacity without awkward compromises.',
  },
  {
    q: 'Are trips round-trip from Bengaluru?',
    a: 'Yes, journeys are planned as round trips by default with doorstep pickup across Bengaluru (including Kempegowda International Airport) and Mysuru. Interstate trips across Kerala, Tamil Nadu, Andhra Pradesh, Goa, and Maharashtra are also arranged.',
  },
  {
    q: 'Can you handle senior citizens, school batches, and temple tours?',
    a: 'Yes — senior pilgrimage groups, school and college excursions, and temple circuits (Tirupati, Dharmasthala, Kukke Subramanya, Shirdi, Sabarimala) are a core part of our work since 2014, paced calmly with patient, experienced drivers.',
  },
];

export const GALLERY_REAL = [
  {
    src: `${BASE}images/fleet/bus-ka51ak8473-front.jpg`,
    label: 'Western Ghats Route',
    title: 'KA 51 AK 8473 on Hill Corridor',
  },
  {
    src: `${BASE}images/fleet/bus-ka51ak8473-airport.jpg`,
    label: 'Airport Dispatch',
    title: 'Bengaluru Airport · Bus Bay 3',
  },
  {
    src: `${BASE}images/fleet/bus-ka51ak8473-boarding.jpg`,
    label: 'Group Boarding',
    title: 'Doorstep & Hotel Pickups',
  },
  {
    src: `${BASE}images/fleet/bus-ka52c4872-luxury.jpg`,
    label: 'Flagship Luxury',
    title: 'KA 52 C 4872 AC Coach',
  },
  {
    src: `${BASE}images/trips/senior-pilgrimage-group.jpg`,
    label: 'Senior Pilgrimage',
    title: 'All-India Heritage Group Tour',
  },
  {
    src: `${BASE}images/trips/temple-student-group.jpg`,
    label: 'Student & Temple',
    title: 'Karnataka Temple Excursion',
  },
];

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
