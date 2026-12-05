// News articles. Newest first. To add a post, copy one block and edit it.
// `body` blocks: { p } paragraph, { h } heading, { list } bullet list, { note } highlighted box.

export type NewsCategory = 'Christmas Shipping' | 'Company News' | 'Product Update';

export type NewsBlock = { p: string } | { h: string } | { list: string[] } | { note: string };

export interface NewsArticle {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: NewsCategory;
  excerpt: string;
  image: string;
  imageAlt: string;
  readMinutes: number;
  body: NewsBlock[];
}

export const NEWS: NewsArticle[] = [
  {
    slug: 'christmas-2026-shipping-guide',
    title: 'Christmas 2026 shipping guide: book early so gifts arrive on time',
    date: '2026-12-04',
    category: 'Christmas Shipping',
    excerpt: 'December is our busiest month. Here is when we recommend booking each service so your parcels and gifts arrive before 25 December.',
    image: '/images/xmas-gifts.webp',
    imageAlt: 'Wrapped Christmas presents with red ribbons',
    readMinutes: 3,
    body: [
      { p: 'The festive season is the busiest time of year across the global shipping network. Airlines, ports and road carriers all run at full capacity, so the earlier your shipment is booked, the more options we have to get it there before Christmas.' },
      { h: 'Our recommended booking dates' },
      {
        list: [
          'Sea Freight (international): book as early as possible. Ocean shipments booked in December will usually arrive after Christmas, so choose Air Freight for gifts.',
          'Air Freight (international): book by 15 December.',
          'Land Transport (domestic and cross-border): book by 18 December.',
          'Express air (time-critical parcels): book by 20 December.',
          'Pet Relocation: contact us now. Health certificates and airline space take extra time in December.',
        ],
      },
      { note: 'These are recommendations, not guarantees. Customs checks, weather and airline capacity can add delays in December. Our team will confirm a delivery window when you book.' },
      { h: 'Tips for a smooth holiday delivery' },
      {
        list: [
          'Double-check the receiver’s full address and phone number. Most December delays come from incomplete addresses.',
          'Pack gifts in a sturdy outer box. Wrapped presents should always travel inside a shipping carton.',
          'Declare contents and values accurately for international shipments to avoid customs holds.',
          'Share your tracking ID with the receiver so they can follow the package live on the map.',
        ],
      },
      { p: 'Ready to send? Request a free quote from our contact page and our team will recommend the fastest option for your route.' },
    ],
  },
  {
    slug: 'new-website-live-tracking',
    title: 'Our new website is live, with real-time package tracking on the map',
    date: '2026-12-04',
    category: 'Company News',
    excerpt: 'We have rebuilt prestigecargologistics.com from the ground up: a faster site, a cleaner design and live tracking that follows your package across the map.',
    image: '/images/earth-network.webp',
    imageAlt: 'City lights seen from orbit at night',
    readMinutes: 2,
    body: [
      { p: 'Today we launched a completely rebuilt Prestige Cargo Logistics website. It is faster on phones and slow connections, easier to read, and designed around the thing our customers use most: tracking.' },
      { h: 'What is new' },
      {
        list: [
          'A live route map on every tracking page, showing exactly where your package is between origin and destination.',
          'Distance covered, current speed and distance remaining, updated every second.',
          'A clearer receipt you can print or download as a PDF.',
          'A refreshed services section for businesses, e-commerce sellers and individuals.',
        ],
      },
      { p: 'Your existing tracking numbers and links keep working, including links in emails sent before the update.' },
    ],
  },
  {
    slug: 'packages-move-at-real-speed',
    title: 'Packages on the live map now move at real-world speed',
    date: '2026-12-03',
    category: 'Product Update',
    excerpt: 'Air, sea and road shipments each travel at their true speed on the map, stop exactly where they are when on hold, and continue from there when they resume.',
    image: '/images/world-map.webp',
    imageAlt: 'Printed world map',
    readMinutes: 2,
    body: [
      { p: 'The package icon on your tracking map now reflects how your cargo actually travels. Once a shipment is In Transit, it moves from its origin toward its destination at the real cruising speed of its transport mode.' },
      {
        list: [
          'Air Freight and Pet Relocation: about 800 km/h.',
          'Sea Freight: about 35 km/h, the speed of a container ship.',
          'Land Transport: about 65 km/h on the road.',
        ],
      },
      { p: 'If a shipment is placed On Hold, for example during a customs inspection, the package stops exactly where it is on the route. When it resumes, it continues from that same point. Everyone who opens the tracking link sees the same position.' },
    ],
  },
  {
    slug: 'delivery-reminder-emails',
    title: 'Receivers can now get delivery reminder emails',
    date: '2026-12-02',
    category: 'Product Update',
    excerpt: 'Our team can now send the receiver a reminder before delivery, with the expected date, the address and a link to the live map.',
    image: '/images/xmas-gift-hand.webp',
    imageAlt: 'Person holding a wrapped parcel',
    readMinutes: 1,
    body: [
      { p: 'Missed deliveries are one of the biggest causes of delays in the holiday season. To help, our operations team can now send the receiver a delivery reminder email at any time.' },
      { p: 'The reminder includes the tracking ID, the route, the delivery address on file, the expected delivery date and a button to follow the package live. Shippers and receivers also continue to receive automatic emails when a shipment is created or its status changes.' },
    ],
  },
  {
    slug: 'sending-pets-home-for-the-holidays',
    title: 'Bringing pets home for the holidays',
    date: '2026-12-01',
    category: 'Christmas Shipping',
    excerpt: 'Planning to fly a pet home for Christmas? Start the paperwork now. Here is what our pet relocation team needs from you.',
    image: '/images/pet-holiday.webp',
    imageAlt: 'Small dog wearing a red Christmas jumper',
    readMinutes: 2,
    body: [
      { p: 'December is a popular time to reunite families with their pets. Airline pet space is limited over the holidays, so early planning makes all the difference.' },
      { h: 'What to prepare' },
      {
        list: [
          'An up-to-date vaccination record and a veterinary health certificate.',
          'An IATA-approved travel crate sized for your pet.',
          'Import requirements for the destination country, which our team will check with you.',
        ],
      },
      { p: 'Our specialists coordinate with vets and airlines and share live updates throughout the journey.' },
    ],
  },
  {
    slug: 'holiday-ecommerce-peak',
    title: 'How we keep e-commerce parcels moving through the holiday peak',
    date: '2026-11-28',
    category: 'Company News',
    excerpt: 'Online orders peak from Black Friday to Christmas. Here is how our fulfilment and last-mile teams prepare for the rush.',
    image: '/images/courier.webp',
    imageAlt: 'Courier on a scooter making a delivery at night',
    readMinutes: 2,
    body: [
      { p: 'From late November to Christmas, online stores ship more orders than at any other time of year. Our 3PL and delivery teams plan for the peak months in advance.' },
      {
        list: [
          'Extended warehouse shifts for pick, pack and dispatch.',
          'Extra delivery capacity on our busiest routes.',
          'Returns processing ready for January.',
          'Live tracking for every parcel, so your customers always know where their order is.',
        ],
      },
      { p: 'Selling online? Talk to our team about fulfilment for the season.' },
    ],
  },
];

export const findArticle = (slug: string) => NEWS.find((n) => n.slug === slug);

export function formatNewsDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
