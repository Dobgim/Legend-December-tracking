import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router';
import { CONTACT } from '../lib/config';
import { SERVICES } from '../data/content';
import { Logo } from './Navbar';
import { FESTIVE } from './festive/season';

const QUICK = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Our Services' },
  { to: '/track', label: 'Track Package' },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact Us' },
];

export function Footer() {
  return (
    <footer className="no-print relative overflow-hidden bg-ink-950 text-ink-300">
      <img src="/images/world-map.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-[0.06] grayscale" />
      <div className="container-x relative grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed">
            Your trusted partner for worldwide cargo transportation. Delivering excellence across every mile, every border, every time.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-white">Quick Links</h4>
          <ul className="mt-5 space-y-3 text-sm">
            {QUICK.map((q) => (
              <li key={q.to}>
                <Link to={q.to} className="group inline-flex items-center gap-1 transition hover:text-signal-400">
                  {q.label}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-white">Services</h4>
          <ul className="mt-5 space-y-3 text-sm">
            {SERVICES.map((s) => (
              <li key={s.slug}>
                <Link to={`/services#${s.slug}`} className="transition hover:text-signal-400">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-white">Contact</h4>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-signal-500" /> {CONTACT.address}
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-signal-500" />
              <a href={CONTACT.phoneHref} className="hover:text-white">
                {CONTACT.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-signal-500" />
              <a href={`mailto:${CONTACT.email}`} className="break-all hover:text-white">
                {CONTACT.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-signal-500" /> {CONTACT.hours}
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} <span className="text-white">Prestige Cargo Logistics</span>. All rights reserved.
          </p>
          <p>{FESTIVE ? 'Merry Christmas and a happy, well-delivered New Year.' : 'Reliable global shipping, tracked every mile.'}</p>
        </div>
      </div>
    </footer>
  );
}
