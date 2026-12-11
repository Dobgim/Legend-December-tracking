import {
  Anchor,
  BadgeCheck,
  Boxes,
  Clock,
  Coins,
  Globe2,
  Headset,
  Leaf,
  Lock,
  PawPrint,
  Plane,
  Radar,
  Rocket,
  ShieldCheck,
  Truck,
  Zap,
  FileCheck2,
  type LucideIcon,
} from 'lucide-react';

export interface Service {
  slug: string;
  title: string;
  tag: string;
  short: string;
  long: string;
  points: string[];
  image: string;
  icon: LucideIcon;
}

export const SERVICES: Service[] = [
  {
    slug: 'air-freight',
    title: 'Air Freight',
    tag: 'Global Coverage',
    short: 'Time-critical shipments delivered with the speed of air, with guaranteed cargo space on partner airlines.',
    long: 'Speed is everything with time-critical cargo. Our air freight services ensure your shipments fly on the fastest routes with guaranteed cargo space on partner airlines worldwide.',
    points: [
      'Express same-day and next-day delivery options',
      'Partnerships with 50+ major international airlines',
      'Real-time flight tracking and notifications',
      'Ask our team about insurance options and applicable terms',
    ],
    image: '/images/air-freight.webp',
    icon: Plane,
  },
  {
    slug: 'sea-freight',
    title: 'Sea Freight',
    tag: 'Cost-Effective',
    short: 'Cost-effective ocean freight for high-volume cargo. Full container and LCL options available.',
    long: 'For high-volume cargo, our ocean freight services provide the most cost-effective shipping solution. Choose between Full Container Load (FCL) or Less than Container Load (LCL).',
    points: [
      'FCL and LCL consolidation services',
      'Port-to-port and door-to-door options',
      'Temperature-controlled reefer containers',
      'Hazardous material handling certified',
    ],
    image: '/images/sea-freight.webp',
    icon: Anchor,
  },
  {
    slug: 'land-transport',
    title: 'Land Transport',
    tag: 'Across Borders',
    short: 'Reliable overland delivery across all major routes. Refrigerated, flatbed, and standard options.',
    long: 'Our extensive overland network covers all major routes across North America, Europe, and Africa. From standard vans to heavy-duty flatbeds, we have the right vehicle for your cargo.',
    points: [
      'Cross-border trucking with customs support',
      'Refrigerated and temperature-controlled transport',
      'GPS-tracked fleet for live monitoring',
      'Oversized and heavy cargo specialists',
    ],
    image: '/images/land-transport.webp',
    icon: Truck,
  },
  {
    slug: 'custom-clearance',
    title: 'Custom Clearance',
    tag: 'Compliance Experts',
    short: 'Expert customs brokerage so your shipments clear borders smoothly and without delays.',
    long: 'Navigating customs can be complex. Our licensed customs brokers handle all documentation, duties, and regulations so your shipments cross borders without delays or penalties.',
    points: [
      'Import and export documentation management',
      'Duty and tax calculation and payment',
      'HS code classification expertise',
      'Compliance with international trade laws',
    ],
    image: '/images/port-aerial.webp',
    icon: FileCheck2,
  },
  {
    slug: '3pl-services',
    title: '3PL Services',
    tag: 'Full Fulfillment',
    short: 'Warehousing, pick and pack, inventory management, and fulfillment under one roof.',
    long: 'Outsource your entire logistics operation to us. From warehousing and inventory management to pick-and-pack and last-mile delivery, we act as your dedicated logistics division.',
    points: [
      'Climate-controlled warehousing facilities',
      'E-commerce fulfillment and integration',
      'Returns management and processing',
      'Inventory analytics and reporting portal',
    ],
    image: '/images/warehouse-racks.webp',
    icon: Boxes,
  },
  {
    slug: 'pet-relocation',
    title: 'Pet Relocation',
    tag: 'With Care',
    short: 'Safe, compassionate transport for your pets with IATA-compliant crates and vet coordination.',
    long: 'Moving with your furry family? Our certified pet relocation specialists ensure your pets travel safely and stress-free with IATA-compliant crates and expert vet coordination.',
    points: [
      'IATA-approved crates and carriers',
      'Veterinary health certificate assistance',
      'Live pet tracking and status updates',
      'Airport lounge care and rest stops',
    ],
    image: '/images/pet-relocation.webp',
    icon: PawPrint,
  },
];

export const FEATURES: { icon: LucideIcon; label: string }[] = [
  { icon: Clock, label: '24/7 Emergency Availability' },
  { icon: ShieldCheck, label: 'Certified Professionals' },
  { icon: Zap, label: 'Fast Response Time' },
  { icon: Coins, label: 'Customized Pricing' },
  { icon: Leaf, label: 'Eco-Friendly Solutions' },
  { icon: Globe2, label: '180+ Countries Served' },
  { icon: Radar, label: 'Real-Time Tracking' },
  { icon: Lock, label: 'Insurance enquiries handled by our team' },
];

export const WHY: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Globe2, title: 'Global Network', text: 'Strategic hubs on every major continent and partners in 180+ countries for seamless last-mile delivery.' },
  { icon: Radar, title: 'Live Tracking', text: 'Follow your shipment on a live map with precise status updates sent straight to your inbox.' },
  { icon: Lock, title: 'Insurance Guidance', text: 'Ask our team about coverage options, eligibility, and applicable policy terms for your cargo.' },
  { icon: Rocket, title: 'Express Delivery', text: 'Priority handling and dedicated couriers when your cargo simply has to arrive on time.' },
  { icon: Headset, title: '24/7 Support', text: 'A multilingual support team available around the clock for every question and update.' },
  { icon: BadgeCheck, title: 'Insurance Enquiries', text: 'Our team can provide information about insurance options and the terms that apply to your shipment.' },
];

export const STATS = [
  { value: 50, suffix: 'K+', label: 'Packages Delivered' },
  { value: 180, suffix: '+', label: 'Countries Served' },
  { value: 15, suffix: '+', label: 'Years Experience' },
  { value: 99.8, suffix: '%', label: 'Delivery Success', decimals: 1 },
];

export const TESTIMONIALS = [
  { name: 'James Whitmore', loc: 'New York, USA', stars: 5, text: 'Prestige Cargo Logistics handled our fragile artwork shipment across continents flawlessly. Real-time updates and white-glove service. Truly impressive!' },
  { name: 'Sophie Laurent', loc: 'Paris, France', stars: 5, text: "My dog arrived safe and sound in London. The vet coordination and care shown by Prestige Cargo Logistics' pet team was outstanding. Highly recommend!" },
  { name: 'Ahmed Al-Rashidi', loc: 'Dubai, UAE', stars: 5, text: 'We use Prestige Cargo Logistics for all our e-commerce fulfillment. Their 3PL service has cut our shipping costs by 30% while improving delivery times.' },
  { name: 'Priya Mehta', loc: 'Mumbai, India', stars: 5, text: 'The customs clearance team is exceptionally knowledgeable. Zero delays on our pharmaceutical imports — critical for our operations.' },
  { name: 'Michael Chen', loc: 'Shanghai, China', stars: 4, text: 'Excellent sea freight rates and reliable scheduling. Our container shipments from China arrive consistently on time every month.' },
  { name: 'Kariuki Nganga', loc: 'Nairobi, Kenya', stars: 5, text: 'Fast, professional and transparent. The live tracking feature gives our clients confidence and our team peace of mind during transit.' },
];

export const PROCESS = [
  { title: 'Request a Quote', text: 'Fill out our online form or chat with us live. Share your cargo details and we will provide a competitive quote within 2 hours.' },
  { title: 'Book Your Shipment', text: 'Confirm your booking and we coordinate pickup or drop-off, documentation, and cargo preparation.' },
  { title: 'Track in Real-Time', text: 'Use your unique tracking ID to monitor every movement of your cargo with live map updates and notifications.' },
  { title: 'Delivered Safe', text: 'Your cargo arrives at its destination on time, in perfect condition. Confirm delivery and share your feedback.' },
];
