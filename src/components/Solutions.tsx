import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Reveal } from './motion';

const SOLUTIONS = [
  {
    title: 'Services For Businesses',
    text: 'End-to-end logistics for companies managing regular shipments, bulk transportation and complex supply chains.',
    cta: 'View business solutions',
    to: '/services',
    image: '/images/fulfilment-bins.webp',
    alt: 'Warehouse aisle with organised storage bins',
    focus: 'center',
    chips: ['Freight & Transportation', 'Warehousing & Fulfillment', 'Supply Chain Management', 'Customs Clearance', 'Dedicated Logistics Support'],
  },
  {
    title: 'Services For E-Commerce',
    text: 'Fast, reliable delivery and fulfilment designed to support online stores and growing e-commerce operations.',
    cta: 'Explore e-commerce logistics',
    to: '/services#3pl-services',
    image: '/images/shop-checkout.webp',
    alt: 'Shop owner serving a customer at the checkout',
    focus: '20% center',
    chips: ['Parcel Delivery & Distribution', 'Order Fulfillment', 'Returns Management', 'Live Tracking For Your Customers'],
  },
  {
    title: 'Services For Individuals',
    text: 'Sending a gift, moving abroad or bringing a pet home? We make personal shipping simple, safe and fully tracked.',
    cta: 'Send a parcel',
    to: '/contact',
    image: '/images/xmas-gift-hand.webp',
    alt: 'Person holding a wrapped parcel',
    focus: 'center',
    chips: ['Gifts & Holiday Parcels', 'Personal Effects', 'Pet Relocation', 'Door-to-Door Delivery'],
  },
];

/** Angled call-to-action button with a round arrow badge. */
function AngledButton({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-3 bg-signal-500 py-3 pl-3 pr-7 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(255,106,19,0.9)] transition hover:bg-signal-600 [clip-path:polygon(0_10%,94%_0,100%_50%,97%_100%,3%_92%)]"
    >
      <span className="grid h-7 w-7 place-items-center rounded-full bg-ink-900 transition group-hover:translate-x-1">
        <ArrowRight className="h-3.5 w-3.5" />
      </span>
      {children}
    </Link>
  );
}

export function Solutions() {
  return (
    <section className="overflow-hidden bg-white py-24 sm:py-32">
      <div className="container-x">
        <Reveal className="max-w-xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-signal-500" />
            Who we serve
          </span>
          <h2 className="mt-4 text-4xl font-bold leading-[1.08] text-ink-900 sm:text-5xl">
            Logistics services built <span className="text-signal-500">for every business.</span>
          </h2>
          <p className="mt-4 text-ink-500">Flexible logistics solutions designed for businesses of all sizes, from growing brands to global operations.</p>
        </Reveal>

        <div className="mt-16 space-y-16 sm:space-y-24">
          {SOLUTIONS.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <div key={s.title} className="relative lg:px-8">
                <div className={`relative grid items-center gap-8 rounded-3xl border border-ink-100 bg-sand-50/60 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:py-12`}>
                  <motion.div
                    initial={{ opacity: 0, x: flip ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className={flip ? 'lg:order-2' : ''}
                  >
                    <h3 className="text-2xl font-bold text-ink-900 sm:text-3xl">{s.title}</h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-500 sm:text-base">{s.text}</p>
                    <div className="mt-7">
                      <AngledButton to={s.to}>{s.cta}</AngledButton>
                    </div>
                    <p className="mt-10 text-sm font-semibold text-ink-900">Services included:</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.chips.map((c, n) => (
                        <motion.span
                          key={c}
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + n * 0.06 }}
                          className="rounded-lg border border-ink-100 bg-white px-3.5 py-2 text-xs font-medium text-ink-700 transition hover:border-signal-500 hover:text-signal-600 sm:text-sm"
                        >
                          {c}
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 40, scale: 0.96 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className={`group relative overflow-hidden rounded-2xl shadow-2xl shadow-ink-900/20 lg:-my-24 ${flip ? 'lg:order-1' : ''}`}
                  >
                    <img src={s.image} alt={s.alt} loading="lazy" style={{ objectPosition: s.focus }} className="aspect-[4/3] w-full object-cover transition duration-1000 group-hover:scale-105 lg:aspect-[5/6]" />
                    <div className="absolute inset-y-0 right-0 w-1.5 bg-signal-500" />
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
