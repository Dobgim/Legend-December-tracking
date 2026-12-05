import { motion } from 'framer-motion';
import { ArrowRight, Gift as GiftIcon, PackageSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Reveal } from '../motion';

function nextChristmas(now = new Date()) {
  const y = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(y, 11, 25, 0, 0, 0);
}

function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, nextChristmas(new Date(now)).getTime() - now);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    isToday: diff === 0 || new Date(now).getDate() === 25,
  };
}

/** Christmas section shown on the home page during the festive season. */
export function HolidaySection() {
  const c = useCountdown();
  const units = [
    { v: c.days, l: 'Days' },
    { v: c.hours, l: 'Hours' },
    { v: c.minutes, l: 'Minutes' },
    { v: c.seconds, l: 'Seconds' },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-holly-800 py-24 sm:py-28">
      <img src="/images/hero-air-cargo.webp" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover opacity-20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-ink-950/90 via-holly-800/85 to-berry-500/40" />
      {/* Ribbon across the corner */}
      <div className="absolute -right-24 top-10 -z-10 h-10 w-96 rotate-45 bg-berry-500/80 shadow-lg" />
      <div className="absolute -right-24 top-10 -z-10 h-2 w-96 translate-y-4 rotate-45 bg-gold-400/80" />

      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
              <GiftIcon className="h-4 w-4" /> Season&apos;s greetings
            </span>
            <h2 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl">
              Delivering Christmas <span className="text-gold-300">to every corner</span> of the world
            </h2>
            <p className="mt-5 max-w-xl text-lg text-ink-100/90">
              Gifts, parcels and holiday cargo — tracked live, every mile of the way. Book early to make sure your shipment arrives before the big day.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-berry-400">{c.isToday ? 'Merry Christmas!' : 'Countdown to Christmas'}</p>
            <div className="mt-4 grid max-w-lg grid-cols-4 gap-3">
              {units.map((u) => (
                <div key={u.l} className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center backdrop-blur sm:p-4">
                  <motion.p
                    key={u.v}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="font-display text-3xl font-bold tabular-nums text-white sm:text-4xl"
                  >
                    {String(u.v).padStart(2, '0')}
                  </motion.p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-ink-200">{u.l}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/contact" className="btn bg-berry-500 text-white shadow-[0_10px_30px_-10px_rgba(215,38,61,0.8)] hover:-translate-y-0.5 hover:bg-berry-400">
                Book holiday shipping <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="btn-ghost">
                <PackageSearch className="h-4 w-4" /> Track a gift
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="relative mx-auto w-full max-w-md pb-10 pl-6 sm:pl-10">
          <motion.div
            initial={{ opacity: 0, y: 40, rotate: 3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 2 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-[2rem] border-8 border-white/90 shadow-2xl shadow-black/40"
          >
            <img src="/images/xmas-tree.webp" alt="Decorated Christmas tree with red and gold ornaments" className="aspect-[3/4] w-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-ink-950/50 to-transparent" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-holly-800">Merry Christmas</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -40, rotate: -10 }}
            whileInView={{ opacity: 1, x: 0, rotate: -6 }}
            viewport={{ once: true }}
            transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="animate-float absolute -left-2 bottom-0 w-44 overflow-hidden rounded-2xl border-[6px] border-white shadow-2xl sm:w-56"
          >
            <img src="/images/xmas-gifts.webp" alt="Christmas gifts wrapped in red and white paper" className="aspect-[4/3] w-full object-cover" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 160, damping: 14 }}
            className="absolute -right-3 top-8 h-28 w-28 overflow-hidden rounded-full border-[5px] border-gold-400 shadow-xl sm:h-32 sm:w-32"
          >
            <img src="/images/xmas-ornaments.webp" alt="Glowing Christmas tree ornaments" className="h-full w-full object-cover" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
