import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Gem, HeartHandshake, Lightbulb, Scale, ShieldCheck, Sprout } from 'lucide-react';
import { Link } from 'react-router';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { CountUp, Reveal, Stagger, StaggerItem } from '../components/motion';
import { CtaBanner } from './Home';

const CREDENTIALS = [
  'ISO 9001 Certified',
  'IATA Approved Partner',
  '24/7 Customer Support',
  'Real-Time GPS Tracking',
  'Insurance enquiries handled by our team',
  'Eco-Friendly Fleet',
];

const NUMBERS = [
  { v: 50, s: 'K+', l: 'Packages delivered annually' },
  { v: 180, s: '+', l: 'Countries connected' },
  { v: 99.8, s: '%', l: 'On-time delivery rate', d: 1 },
  { v: 3500, s: '+', l: 'Business clients' },
  { v: 15, s: '+', l: 'Years experience' },
  { v: 120, s: '+', l: 'Expert team members' },
];

const VALUES = [
  { icon: Scale, t: 'Integrity', d: 'We operate with complete transparency and honesty in every transaction, every update, and every promise made.' },
  { icon: Gem, t: 'Excellence', d: 'We set and exceed the highest standards in cargo handling and customer service.' },
  { icon: Sprout, t: 'Sustainability', d: 'We protect the planet for future generations through responsible, eco-conscious logistics.' },
  { icon: Lightbulb, t: 'Innovation', d: 'We constantly invest in technology and processes to deliver smarter, faster, more efficient shipping.' },
  { icon: HeartHandshake, t: 'Care', d: 'Whether a business shipment or a beloved pet, we treat every cargo as if it were our own.' },
];

const TEAM = [
  { i: 'RK', n: 'Robert Kingston', r: 'Chief Executive Officer' },
  { i: 'AM', n: 'Amara Mitchell', r: 'Head of Operations' },
  { i: 'JP', n: 'James Pereira', r: 'Global Logistics Director' },
  { i: 'SL', n: 'Sofia Larsen', r: 'Customer Experience Lead' },
];

export default function About() {
  return (
    <>
      <PageHero
        crumb="About Us"
        image="/images/hero-port.webp"
        title={
          <>
            More than logistics — <span className="text-signal-500">a commitment.</span>
          </>
        }
        subtitle="Delivering excellence across every mile since 2009."
      />

      <section className="bg-sand-50 py-24 sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img src="/images/hero-warehouse.webp" alt="Warehouse operations" className="mt-12 aspect-[3/4] w-full rounded-3xl object-cover" />
              <img src="/images/hero-air-cargo.webp" alt="Air cargo loading" className="aspect-[3/4] w-full rounded-3xl object-cover" />
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="absolute -bottom-6 left-1/2 grid h-32 w-32 -translate-x-1/2 place-items-center rounded-full bg-signal-500 text-center text-white shadow-2xl shadow-signal-500/40 ring-8 ring-sand-50"
            >
              <span>
                <span className="block font-display text-3xl font-bold">15+</span>
                <span className="text-xs">Years of trust</span>
              </span>
            </motion.div>
          </Reveal>

          <div>
            <SectionHeading
              align="left"
              eyebrow="Our story"
              title={
                <>
                  Founded on a passion for <span className="text-signal-500">global connectivity</span>
                </>
              }
            />
            <Reveal delay={0.1}>
              <p className="mt-6 leading-relaxed text-ink-500">
                Founded in 2009, Prestige Cargo Logistics began with a simple yet powerful vision: to make worldwide shipping accessible, reliable, and transparent for everyone. From our humble beginning as a small courier
                service in New York, we have grown into a globally recognized logistics brand serving clients across 180+ countries.
              </p>
              <p className="mt-4 leading-relaxed text-ink-500">
                Every shipment — whether a small parcel or a full container — is treated with the same level of precision and dedication that our founding values demand.
              </p>
            </Reveal>
            <Stagger className="mt-8 grid gap-3 sm:grid-cols-2">
              {CREDENTIALS.map((c) => (
                <StaggerItem key={c}>
                  <span className="flex items-center gap-2 text-sm font-medium text-ink-700">
                    <BadgeCheck className="h-5 w-5 text-signal-500" /> {c}
                  </span>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-ink-950 py-24">
        <img src="/images/world-map.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-10 grayscale" />
        <div className="container-x">
          <SectionHeading dark eyebrow="Our track record" title="Numbers that speak for themselves" />
          <Stagger className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-3">
            {NUMBERS.map((n) => (
              <StaggerItem key={n.l} className="bg-ink-950/90 p-8 text-center sm:p-10">
                <p className="font-display text-4xl font-bold text-white sm:text-5xl">
                  <CountUp value={n.v} suffix={n.s} decimals={n.d ?? 0} />
                </p>
                <p className="mt-2 text-sm text-ink-300">{n.l}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x">
          <div className="grid gap-8 rounded-3xl border border-sand-200 bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-signal-500/10 text-signal-600">
                <ShieldCheck className="h-7 w-7" />
              </span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-signal-600">Insurance Department</p>
              <h2 className="mt-2 text-3xl font-bold">Coverage guidance for your cargo</h2>
            </div>
            <div>
              <p className="leading-relaxed text-ink-500">
                Contact our team to discuss whether insurance may be available for your shipment and to request the applicable policy terms and price. Coverage, eligibility, exclusions, and premiums depend on the shipment and must be confirmed in writing before purchase.
              </p>
              <p className="mt-4 leading-relaxed text-ink-500">
                Need to check a restricted item or destination? Shipping rules vary by route and can change, so ask our team for current, verified guidance before sending cargo.
              </p>
              <p className="mt-3 text-sm text-ink-400">Insurance cannot be purchased or paid for on this website yet.</p>
              <Link to="/contact" className="btn-primary mt-6">
                Contact the department <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand-50 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Core values"
            title="The principles that drive us"
            text="Everything we do is guided by these fundamental values that ensure the best experience for every client."
          />
          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {VALUES.map((v) => (
              <StaggerItem key={v.t}>
                <div className="group h-full rounded-3xl border border-sand-200 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:bg-ink-900">
                  <v.icon className="h-8 w-8 text-signal-500 transition group-hover:scale-110" />
                  <h3 className="mt-5 text-lg font-semibold transition group-hover:text-white">{v.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500 transition group-hover:text-ink-300">{v.d}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-sand-100 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Meet the team"
            title="The people behind Prestige Cargo Logistics"
            text="Our expert global team works tirelessly to ensure every shipment reaches its destination safely."
          />
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((m, n) => (
              <StaggerItem key={m.n}>
                <div className="group overflow-hidden rounded-3xl bg-white text-center shadow-sm transition hover:shadow-xl">
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={['/images/port-aerial.webp', '/images/warehouse-racks.webp', '/images/sea-freight.webp', '/images/air-freight.webp'][n]}
                      alt=""
                      aria-hidden
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-ink-950/40" />
                  </div>
                  <div className="-mt-10 px-6 pb-7">
                    <span className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-ink-900 font-display text-xl font-bold text-signal-400 ring-4 ring-white">
                      {m.i}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold">{m.n}</h3>
                    <p className="text-sm text-signal-600">{m.r}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
