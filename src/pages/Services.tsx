import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router';
import { PageHero } from '../components/PageHero';
import { SectionHeading } from '../components/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/motion';
import { PROCESS, SERVICES } from '../data/content';
import { CtaBanner } from './Home';

export default function Services() {
  return (
    <>
      <PageHero
        crumb="Services"
        image="/images/sea-freight.webp"
        title={
          <>
            Logistics built for <span className="text-signal-500">every cargo.</span>
          </>
        }
        subtitle="Comprehensive logistics solutions tailored to every shipping need worldwide."
      >
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10 flex flex-wrap gap-2">
          {SERVICES.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-ink-100 backdrop-blur transition hover:border-signal-500 hover:text-white">
              <s.icon className="h-4 w-4 text-signal-400" /> {s.title}
            </a>
          ))}
        </motion.div>
      </PageHero>

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x space-y-24 sm:space-y-32">
          {SERVICES.map((s, n) => {
            const flip = n % 2 === 1;
            return (
              <article id={s.slug} key={s.slug} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <motion.div
                  initial={{ opacity: 0, x: flip ? 60 : -60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className={`group relative ${flip ? 'lg:order-2' : ''}`}
                >
                  <div className="overflow-hidden rounded-[2rem]">
                    <img src={s.image} alt={s.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-1000 group-hover:scale-105" />
                  </div>
                  <span className="absolute -top-5 left-6 grid h-16 w-16 place-items-center rounded-2xl bg-signal-500 text-white shadow-xl shadow-signal-500/30">
                    <s.icon className="h-7 w-7" />
                  </span>
                  <span className="absolute bottom-5 right-5 rounded-full bg-ink-950/70 px-4 py-1.5 font-display text-sm font-semibold text-white backdrop-blur">
                    0{n + 1}
                  </span>
                </motion.div>

                <Reveal delay={0.1}>
                  <span className="eyebrow">{s.tag}</span>
                  <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{s.title}</h2>
                  <p className="mt-4 leading-relaxed text-ink-500">{s.long}</p>
                  <ul className="mt-6 space-y-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex gap-3 text-ink-700">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint-500" /> {p}
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact" className="btn-dark mt-8">
                    Get a quote <ArrowRight className="h-4 w-4" />
                  </Link>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-ink-950 py-24 sm:py-32">
        <img src="/images/port-aerial.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-15" />
        <div className="container-x">
          <SectionHeading dark eyebrow="Our process" title="How it works" text="Simple, transparent, and fast. Shipping with Prestige Cargo Logistics is a seamless 4-step process." />
          <Stagger className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-0 right-0 top-8 hidden h-px bg-linear-to-r from-transparent via-signal-500/50 to-transparent lg:block" />
            {PROCESS.map((p, n) => (
              <StaggerItem key={p.title} className="relative">
                <span className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl bg-signal-500 font-display text-2xl font-bold text-white shadow-lg shadow-signal-500/30">
                  {n + 1}
                </span>
                <h3 className="mt-6 text-xl font-semibold text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-300">{p.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
