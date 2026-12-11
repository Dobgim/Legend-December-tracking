import { AnimatePresence, motion } from 'framer-motion';
import { Menu, PackageSearch, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { StringLights } from './festive/Decorations';
import { FESTIVE } from './festive/season';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact' },
];

export function Logo({ light = true }: { light?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="relative">
        <img src="/logo.png" alt="Prestige Cargo Logistics" className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/10 transition group-hover:scale-105" />
        {FESTIVE && <img src="/images/santa-hat.svg" alt="" aria-hidden="true" className="animate-sway pointer-events-none absolute -left-3 -top-4 h-7 w-9 origin-bottom-right" />}
      </span>
      <span className="leading-none">
        <span className={`block font-display text-[17px] font-bold tracking-[0.14em] ${light ? 'text-white' : 'text-ink-900'}`}>PRESTIGE</span>
        <span className="block font-display mt-1 text-[11px] font-semibold tracking-[0.12em] text-signal-500">CARGO LOGISTICS</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'border-b border-white/10 bg-ink-950/85 py-3 backdrop-blur-xl' : 'py-5'
      }`}
    >
      <div className="container-x flex items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'text-white' : 'text-ink-200 hover:text-white'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-white/10" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                  )}
                  {l.label}
                </>
              )}
            </NavLink>
          ))}
          <Link to="/track" className="btn-primary ml-3 !py-2.5">
            <PackageSearch className="h-4 w-4" /> Track Package
          </Link>
          <Link to="/account" className="ml-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-signal-400 hover:text-signal-400">
            Sign up
          </Link>
        </nav>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
          className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-white/5 text-white lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {FESTIVE && <StringLights className="absolute inset-x-0 -bottom-6" />}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-ink-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-x flex flex-col gap-1 py-4">
              {[...LINKS, { to: '/track', label: 'Track Package' }, { to: '/account', label: 'Sign up / Sign in' }].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-3 text-base font-medium ${isActive ? 'bg-signal-500 text-white' : 'text-ink-100 hover:bg-white/5'}`
                    }
                  >
                    {l.label}
                  </NavLink>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
