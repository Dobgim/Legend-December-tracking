import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import { ADMIN_PATH } from './lib/config';
import { FESTIVE } from './components/festive/season';

const loadAbout = () => import('./pages/About');
const loadServices = () => import('./pages/Services');
const loadContact = () => import('./pages/Contact');
const loadTrack = () => import('./pages/Track');
const loadAdmin = () => import('./pages/Admin');
const loadNews = () => import('./pages/News');
const loadAccount = () => import('./pages/Account');

const About = lazy(loadAbout);
const Services = lazy(loadServices);
const Contact = lazy(loadContact);
const Track = lazy(loadTrack);
const Admin = lazy(loadAdmin);
const News = lazy(loadNews);
const Account = lazy(loadAccount);
const NewsArticle = lazy(() => loadNews().then((m) => ({ default: m.NewsArticlePage })));

/** After the first page has shown, quietly fetch the other pages so links open instantly. */
function PreloadPages() {
  useEffect(() => {
    const run = () => {
      for (const load of [loadTrack, loadAbout, loadServices, loadContact, loadNews]) load().catch(() => {});
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 2000 });
    else setTimeout(run, 1200);
  }, []);
  return null;
}

const TITLES: Record<string, string> = {
  '/': 'Prestige Cargo Logistics – Your Trusted Global Cargo Partner',
  '/about': 'About Us – Prestige Cargo Logistics',
  '/services': 'Our Services – Prestige Cargo Logistics',
  '/contact': 'Contact Us – Prestige Cargo Logistics',
  '/track': 'Track Your Shipment – Prestige Cargo Logistics',
  '/account': 'Customer Account – Prestige Cargo Logistics',
  '/news': 'News & Updates – Prestige Cargo Logistics',
  [ADMIN_PATH]: 'Admin Portal – Prestige Cargo Logistics',
};

function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? (pathname.startsWith('/news/') ? TITLES['/news'] : TITLES['/']);
  }, [pathname]);
  return null;
}

/** Keeps the live chat bubble off the admin page as you move around the site. */
function ChatVisibility() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.smartsupp?.(pathname === ADMIN_PATH ? 'chat:hide' : 'chat:show');
  }, [pathname]);
  return null;
}

function FaviconSync() {
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) icon.href = FESTIVE ? '/favicon-with-hat.svg' : '/favicon.png';
  }, []);
  return null;
}

/** Keeps old .html links (and links in emails already sent) working. */
function Legacy({ to }: { to: string }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

function NotFound() {
  return (
    <section className="relative isolate grid min-h-[80vh] place-items-center overflow-hidden bg-ink-950 px-5 pt-24 text-center">
      <img src="/images/containers.webp" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20" />
      <div>
        <p className="font-display text-8xl font-bold text-signal-500">404</p>
        <h1 className="mt-4 text-3xl font-bold text-white">This shipment went off-route</h1>
        <p className="mt-3 text-ink-300">The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary mt-8">
          Back to home
        </Link>
      </div>
    </section>
  );
}

const Fallback = () => <div className="min-h-screen bg-ink-950" />;

export function App() {
  return (
    <BrowserRouter>
      <TitleSync />
      <FaviconSync />
      <PreloadPages />
      <ChatVisibility />
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="services" element={<Services />} />
            <Route path="contact" element={<Contact />} />
            <Route path="track" element={<Track />} />
            <Route path="account" element={<Account />} />
            <Route path="news" element={<News />} />
            <Route path="news/:slug" element={<NewsArticle />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path={ADMIN_PATH.slice(1)} element={<Admin />} />

          <Route path="index.html" element={<Legacy to="/" />} />
          <Route path="about.html" element={<Legacy to="/about" />} />
          <Route path="services.html" element={<Legacy to="/services" />} />
          <Route path="contact.html" element={<Legacy to="/contact" />} />
          <Route path="track.html" element={<Legacy to="/track" />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
