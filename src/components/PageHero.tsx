import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { FESTIVE } from './festive/season';

/** Shared banner for inner pages: photo background with slow zoom and route lines. */
export function PageHero({
  title,
  subtitle,
  image,
  crumb,
  children,
}: {
  title: ReactNode;
  subtitle: string;
  image: string;
  crumb: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink-950 pb-20 pt-36 sm:pb-28 sm:pt-44">
      <motion.img
        src={image}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={{ duration: 8, ease: 'easeOut' }}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-ink-950/80 via-ink-950/75 to-ink-950" />
      <div className="grid-bg absolute inset-0 -z-10 opacity-40" />
      <RouteLines />

      {FESTIVE && (
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 6 }}
          animate={{ opacity: 1, y: 0, rotate: 3 }}
          transition={{ delay: 0.5, duration: 0.9 }}
          className="pointer-events-none absolute bottom-10 right-[5%] hidden w-52 overflow-hidden rounded-3xl border-[6px] border-white/90 shadow-2xl lg:block xl:w-60"
        >
          <img src="/images/xmas-gift-hand.webp" alt="" aria-hidden className="aspect-[4/5] w-full object-cover" />
          <span className="absolute bottom-3 left-3 rounded-full bg-berry-500 px-3 py-1 text-xs font-semibold text-white">Happy holidays</span>
        </motion.div>
      )}

      <div className="container-x relative">
        <motion.nav
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-1.5 text-sm text-ink-300"
        >
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-signal-400">{crumb}</span>
        </motion.nav>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-3xl text-4xl font-bold leading-[1.05] text-white sm:text-6xl"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-5 max-w-xl text-lg text-ink-200"
        >
          {subtitle}
        </motion.p>
        {children}
      </div>
    </section>
  );
}

/** Animated dashed shipping routes drawn across a section. */
export function RouteLines({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`}
      viewBox="0 0 1200 600"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="routeGrad" x1="0" x2="1">
          <stop offset="0%" stopColor="#ff6a13" stopOpacity="0" />
          <stop offset="50%" stopColor="#ff6a13" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[
        'M-50 480 C 250 320, 520 520, 820 300 S 1150 140, 1260 180',
        'M-50 200 C 200 120, 420 300, 700 220 S 1040 40, 1260 90',
      ].map((d, i) => (
        <g key={d}>
          <path d={d} fill="none" stroke="url(#routeGrad)" strokeWidth="1.5" strokeDasharray="6 14" className="animate-dash" />
          <circle r="4" fill={i ? '#2dd4bf' : '#ff6a13'}>
            <animateMotion dur={`${10 + i * 4}s`} repeatCount="indefinite" path={d} />
          </circle>
        </g>
      ))}
    </svg>
  );
}
