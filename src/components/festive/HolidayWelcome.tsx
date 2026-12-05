import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

const SEEN_KEY = 'pcf_holiday_welcome_seen';

/** Christmas welcome popup, shown once per browser session on the first page a visitor opens. */
export function HolidayWelcome() {
  const [open, setOpen] = useState(false);
  const [id, setId] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    // Receivers arriving from a tracking link should go straight to their shipment.
    if (pathname.startsWith('/track')) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      /* storage blocked: still show once */
    }
    const t = setTimeout(() => setOpen(true), 1600); // after the intro loader
    return () => clearTimeout(t);
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function close() {
    setOpen(false);
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function track(e: FormEvent) {
    e.preventDefault();
    const v = id.trim().toUpperCase();
    if (!v) return;
    close();
    navigate(`/track?id=${encodeURIComponent(v)}`);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="no-print fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-ink-950/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="holiday-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="relative w-full max-w-lg overflow-hidden rounded-[2rem] bg-white shadow-2xl"
          >
            {/* Photo header */}
            <div className="relative h-52 overflow-hidden bg-ink-950 sm:h-60">
              <motion.img
                src="/images/xmas-tree-lit.webp"
                alt="Family decorating a lit Christmas tree"
                className="h-full w-full object-cover"
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 6, ease: 'easeOut' }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
              <div className="absolute bottom-4 left-5 flex items-center gap-2.5">
                <img src="/logo.png" alt="" aria-hidden className="h-10 w-10 rounded-xl bg-white" />
                <div>
                  <p className="font-display text-sm font-bold leading-tight text-white">PRESTIGE CARGO LOGISTICS</p>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-signal-400">Season's greetings</p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink-900 shadow-lg transition hover:rotate-90 hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
              {/* Snowy edge */}
              <svg viewBox="0 0 500 30" preserveAspectRatio="none" className="absolute -bottom-px left-0 h-6 w-full text-white" aria-hidden>
                <path d="M0 30 V18 Q60 4 125 14 T250 12 T375 16 T500 8 V30 Z" fill="currentColor" />
              </svg>
            </div>

            <div className="px-6 pb-7 pt-4 sm:px-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-berry-500/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-berry-500">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-holly-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-holly-500" />
                </span>
                Christmas shipping season
              </span>

              <h2 id="holiday-title" className="mt-4 text-2xl font-bold leading-tight text-ink-900 sm:text-3xl">
                Home for Christmas, <span className="text-signal-500">safe, fast and tracked.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-500 sm:text-base">
                December is our busiest month. Ship with Prestige Cargo Logistics and follow every gift live on the map, from pickup to the doorstep, so it arrives before the big day.
              </p>

              <form onSubmit={track} className="mt-5 flex gap-2 rounded-2xl bg-sand-50 p-2 ring-1 ring-sand-200 focus-within:ring-2 focus-within:ring-signal-500">
                <label className="flex-1">
                  <span className="sr-only">Tracking number</span>
                  <input
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="Tracking number"
                    className="h-12 w-full bg-transparent px-3 font-mono uppercase text-ink-900 outline-none placeholder:font-sans placeholder:normal-case placeholder:text-ink-400"
                  />
                </label>
                <button type="submit" className="btn-primary h-12 shrink-0 !rounded-xl !px-5">
                  Track now
                </button>
              </form>

              <ul className="mt-5 grid gap-2.5 text-sm font-medium text-ink-700 sm:grid-cols-2">
                {['Live map tracking', 'Email updates at every step', 'Printable invoice with QR code', 'Book early for on-time delivery'].map((t, i) => (
                  <motion.li
                    key={t}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    className="flex items-center gap-2"
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-holly-500 text-white">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {t}
                  </motion.li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-5">
                <Link to="/contact" onClick={close} className="group inline-flex items-center gap-1.5 text-sm font-bold text-ink-900 hover:text-signal-600">
                  Book a holiday shipment <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                <button type="button" onClick={close} className="text-sm text-ink-400 underline underline-offset-4 hover:text-ink-700">
                  Continue to website
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
