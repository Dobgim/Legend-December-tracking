import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, PackageSearch, Quote, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { RouteLines } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { CountUp, Reveal, Stagger, StaggerItem } from '../components/motion';
import { FEATURES, SERVICES, STATS, TESTIMONIALS, WHY } from '../data/content';
import { HolidaySection } from '../components/festive/HolidaySection';
import { FESTIVE } from '../components/festive/season';
import { NewsCard } from '../components/NewsCard';
import { Solutions } from '../components/Solutions';
import { NEWS } from '../data/news';

const HERO_SLIDES = [
  { src: '/images/port-aerial.webp', label: 'Port operations' },
  { src: '/images/sea-freight.webp', label: 'Ocean freight' },
  { src: '/images/air-freight.webp', label: 'Air cargo' },
  { src: '/images/land-transport.webp', label: 'Road haulage' },
];

function HeroCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % HERO_SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <AnimatePresence initial={false}>
        <motion.img
          key={HERO_SLIDES[i].src}
          src={HERO_SLIDES[i].src}
          alt={HERO_SLIDES[i].label}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.4 }, scale: { duration: 8, ease: 'linear' } }}
        />
      </AnimatePresence>
      <div className="absolute bottom-8 right-5 z-10 hidden items-center gap-2 sm:right-8 md:flex">
        {HERO_SLIDES.map((s, n) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Show ${s.label}`}
            className="h-1.5 overflow-hidden rounded-full bg-white/20 transition-all"
            style={{ width: n === i ? 48 : 18 }}
          >
            {n === i && <motion.span className="block h-full bg-signal-500" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 6.5, ease: 'linear' }} />}
          </button>
        ))}
      </div>
    </>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // Parallax only on wide screens: on phones the tracking card sits lower in the hero and must stay readable.
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const y = useTransform(scrollYProgress, [0, 1], wide ? [0, 140] : [0, 0]);
  const fade = useTransform(scrollYProgress, [0, 0.8], wide ? [1, 0] : [1, 1]);

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink-950 pb-16 pt-32">
      <HeroCarousel />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-ink-950/95 via-ink-950/65 to-ink-950/10" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-ink-950 via-transparent to-ink-950/40" />
      <div className="grid-bg absolute inset-0 -z-10 opacity-30" />
      <RouteLines />

      <motion.div style={{ y, opacity: fade }} className="container-x">
        <div className="max-w-3xl">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-ink-100 backdrop-blur"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${FESTIVE ? 'animate-twinkle bg-berry-400' : 'bg-mint-400'}`} />
            {FESTIVE ? "Season's greetings — holiday shipping is open" : 'Worldwide delivery network'}
          </motion.span>

          <h1 className="mt-6 text-5xl font-bold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
            {['Moving', 'the', 'world,'].map((w, n) => (
              <motion.span
                key={w}
                className="mr-[0.25em] inline-block"
                initial={{ opacity: 0, y: 40, rotateX: -50 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 1 + n * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            ))}
            <br />
            <motion.span
              className="inline-block bg-linear-to-r from-signal-400 via-signal-500 to-mint-400 bg-clip-text text-transparent"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.35, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              one shipment at a time.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.7 }}
            className="mt-6 max-w-xl text-lg text-ink-200"
          >
            Delivering excellence across 180+ countries. Real-time tracking, certified professionals, and eco-friendly logistics — all under one roof.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.65, duration: 0.7 }}
            className="mt-9 flex flex-wrap gap-3"
          >
            <Link to="/track" className="btn-primary">
              <PackageSearch className="h-4 w-4" /> Track your package
            </Link>
            <Link to="/services" className="btn-ghost">
              Our services <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="mt-14 grid max-w-xl grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-3xl font-bold text-white">
                  <CountUp value={s.value} suffix={s.suffix} decimals={s.decimals} />
                </dt>
                <dd className="mt-1 text-xs text-ink-300">{s.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

      </motion.div>
    </section>
  );
}

function FeatureMarquee() {
  const items = [...FEATURES, ...FEATURES];
  return (
    <div className="overflow-hidden border-y border-white/10 bg-signal-500 py-4">
      <div className="animate-marquee flex w-max gap-12 hover:[animation-play-state:paused]">
        {items.map((f, n) => (
          <span key={n} className="flex items-center gap-3 whitespace-nowrap text-sm font-semibold uppercase tracking-wider text-white">
            <f.icon className="h-4 w-4" /> {f.label}
            <span className="ml-9 h-1.5 w-1.5 rounded-full bg-white/50" />
          </span>
        ))}
      </div>
    </div>
  );
}

function WhyUs() {
  return (
    <section className="bg-sand-50 py-24 sm:py-32">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative overflow-hidden rounded-[2rem]">
            <img src="/images/hero-warehouse.webp" alt="Prestige Cargo Logistics fulfilment warehouse" className="aspect-[4/5] w-full object-cover transition duration-[1.5s] hover:scale-105" />
            <div className="absolute inset-0 bg-linear-to-t from-ink-950/60 to-transparent" />
          </div>
          <motion.div
            className="animate-float absolute -bottom-8 -right-4 w-56 overflow-hidden rounded-2xl border-4 border-sand-50 shadow-2xl sm:-right-8 sm:w-64"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            <img src="/images/hero-air-cargo.webp" alt="Cargo aircraft being loaded at night" className="aspect-[4/3] w-full object-cover" />
          </motion.div>
          <div className="absolute left-5 top-5 rounded-2xl bg-white/95 px-5 py-4 shadow-xl backdrop-blur">
            <p className="font-display text-3xl font-bold text-ink-900">
              <CountUp value={99.8} suffix="%" decimals={1} />
            </p>
            <p className="text-xs text-ink-500">On-time delivery rate</p>
          </div>
        </Reveal>

        <div>
          <SectionHeading
            align="left"
            eyebrow="Why Prestige Cargo Logistics"
            title={
              <>
                Reliability you can <span className="text-signal-500">count on</span>
              </>
            }
            text="We go beyond delivery — we deliver peace of mind with every shipment."
          />
          <Stagger className="mt-10 grid gap-5 sm:grid-cols-2">
            {WHY.map((w) => (
              <StaggerItem key={w.title}>
                <div className="group h-full rounded-2xl border border-sand-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-signal-500/40 hover:shadow-xl hover:shadow-signal-500/10">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-900 text-signal-400 transition group-hover:rotate-6 group-hover:bg-signal-500 group-hover:text-white">
                    <w.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{w.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{w.text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

function ServicesShowcase() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-24 sm:py-32">
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            dark
            align="left"
            eyebrow="What we offer"
            title={
              <>
                Logistics solutions <span className="text-signal-500">for every need</span>
              </>
            }
          />
          <Reveal>
            <Link to="/services" className="btn-ghost">
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s) => (
            <StaggerItem key={s.slug}>
              <Link
                to={`/services#${s.slug}`}
                className="group relative block h-[380px] overflow-hidden rounded-3xl ring-1 ring-white/10"
              >
                <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-linear-to-t from-ink-950 via-ink-950/60 to-ink-950/10 transition duration-500 group-hover:via-ink-950/70" />
                <div className="relative flex h-full flex-col justify-end p-7">
                  <span className="mb-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white backdrop-blur transition group-hover:bg-signal-500">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-signal-400">{s.tag}</span>
                  <h3 className="mt-2 text-2xl font-bold text-white">{s.title}</h3>
                  <p className="mt-2 max-h-0 overflow-hidden text-sm text-ink-200 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">
                    {s.short}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white">
                    Learn more <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function TrackingBand() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  return (
    <section ref={ref} className="relative isolate overflow-hidden py-28 sm:py-36">
      <motion.img style={{ y }} src="/images/earth-network.webp" alt="City lights seen from orbit" className="absolute inset-0 -z-20 h-[125%] w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-ink-950/70" />
      <RouteLines />
      <div className="container-x grid items-center gap-12 lg:grid-cols-2">
        <SectionHeading
          dark
          align="left"
          eyebrow="Real-time visibility"
          title={
            <>
              Watch your cargo move <span className="text-mint-400">across the map</span>
            </>
          }
          text="Every shipment gets a live route map, a full event timeline and a downloadable receipt. Shippers and receivers are emailed the moment anything changes."
        />
        <Reveal delay={0.2}>
          <div className="glass rounded-3xl p-6">
            {[
              { t: 'Shipment Received', l: 'Brooklyn Drop-off, New York', c: 'bg-mint-400' },
              { t: 'Customs Cleared', l: 'JFK Logistics Center', c: 'bg-mint-400' },
              { t: 'In Transit to Next Facility', l: 'En route to London Hub', c: 'bg-signal-500' },
            ].map((e, n) => (
              <motion.div
                key={e.t}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + n * 0.2 }}
                className="flex gap-4 py-3"
              >
                <div className="flex flex-col items-center">
                  <span className={`relative h-3 w-3 rounded-full ${e.c}`}>
                    {n === 2 && <span className="absolute inset-0 animate-ping rounded-full bg-signal-500" />}
                  </span>
                  {n < 2 && <span className="mt-1 w-px flex-1 bg-white/15" />}
                </div>
                <div>
                  <p className="font-semibold text-white">{e.t}</p>
                  <p className="text-sm text-ink-300">{e.l}</p>
                </div>
              </motion.div>
            ))}
            <Link to="/track" className="btn-primary mt-4 w-full">
              Track a shipment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [...TESTIMONIALS, ...TESTIMONIALS];
  return (
    <section className="overflow-hidden bg-sand-100 py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Client reviews"
          title={
            <>
              What people <span className="text-signal-500">think about us</span>
            </>
          }
        />
      </div>
      <div className="relative mt-14 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee flex w-max gap-6 [animation-duration:60s] hover:[animation-play-state:paused]">
          {items.map((t, n) => (
            <figure key={n} className="w-[340px] shrink-0 rounded-3xl border border-sand-200 bg-white p-7 shadow-sm sm:w-[400px]">
              <Quote className="h-8 w-8 text-signal-500/30" />
              <div className="mt-3 flex gap-0.5">
                {Array.from({ length: 5 }, (_, k) => (
                  <Star key={k} className={`h-4 w-4 ${k < t.stars ? 'fill-signal-500 text-signal-500' : 'text-ink-200'}`} />
                ))}
              </div>
              <blockquote className="mt-4 text-[15px] leading-relaxed text-ink-700">“{t.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-ink-900 font-display font-bold text-signal-400">
                  {t.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </span>
                <span>
                  <span className="block font-semibold text-ink-900">{t.name}</span>
                  <span className="text-sm text-ink-400">{t.loc}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function LatestNews() {
  return (
    <section className="bg-sand-50 py-24 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="News & updates"
            title={
              <>
                Latest from <span className="text-signal-500">Prestige Cargo Logistics</span>
              </>
            }
            text="Christmas shipping advice, company news and new tracking features."
          />
          <Reveal>
            <Link to="/news" className="btn-dark">
              All news <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
        <Stagger className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {NEWS.slice(0, 3).map((a) => (
            <StaggerItem key={a.slug} className="h-full">
              <NewsCard a={a} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CtaBanner() {
  return (
    <section className="bg-sand-50 py-20">
      <div className="container-x">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] px-8 py-16 sm:px-16 sm:py-20">
            <img src="/images/containers.webp" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-linear-to-r from-signal-600/95 via-signal-500/90 to-signal-500/40" />
            <div className="max-w-xl">
              <h2 className="text-3xl font-bold text-white sm:text-5xl">Ready to ship with confidence?</h2>
              <p className="mt-4 text-lg text-white/90">Join over 50,000 satisfied customers who trust Prestige Cargo Logistics for their global shipping needs.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/contact" className="btn-dark">
                  Get a free quote <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/track" className="btn border border-white/40 text-white hover:bg-white/10">
                  Track a package
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <FeatureMarquee />
      {FESTIVE && <HolidaySection />}
      <WhyUs />
      <Solutions />
      <ServicesShowcase />
      <TrackingBand />
      <Testimonials />
      <LatestNews />
      <CtaBanner />
    </>
  );
}
