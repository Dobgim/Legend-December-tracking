import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Info } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { CATEGORY_STYLE, NewsCard } from '../components/NewsCard';
import { PageHero } from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/motion';
import { findArticle, formatNewsDate, NEWS, type NewsCategory } from '../data/news';

const FILTERS: ('All' | NewsCategory)[] = ['All', 'Christmas Shipping', 'Company News', 'Product Update'];

export default function News() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const list = filter === 'All' ? NEWS : NEWS.filter((n) => n.category === filter);
  const [first, ...rest] = list;

  return (
    <>
      <PageHero
        crumb="News"
        image="/images/xmas-flatlay.webp"
        title={
          <>
            News &amp; <span className="text-signal-500">updates</span>
          </>
        }
        subtitle="Christmas shipping advice, company news and the latest improvements to our website and tracking."
      />

      <section className="bg-sand-50 py-16 sm:py-20">
        <div className="container-x">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition ${filter === f ? 'text-white' : 'bg-white text-ink-700 ring-1 ring-sand-200 hover:ring-ink-300'}`}
              >
                {filter === f && <motion.span layoutId="news-filter" className="absolute inset-0 -z-0 rounded-full bg-ink-900" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                <span className="relative">{f}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={filter} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              {first && (
                <div className="mt-10">
                  <NewsCard a={first} featured />
                </div>
              )}
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <NewsCard key={a.slug} a={a} />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}

export function NewsArticlePage() {
  const { slug = '' } = useParams();
  const a = findArticle(slug);

  if (!a) {
    return (
      <section className="grid min-h-[70vh] place-items-center bg-sand-50 px-5 pt-28 text-center">
        <div>
          <h1 className="text-3xl font-bold">Article not found</h1>
          <Link to="/news" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" /> Back to news
          </Link>
        </div>
      </section>
    );
  }

  const more = NEWS.filter((n) => n.slug !== a.slug).slice(0, 3);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950 pb-40 pt-36">
        <motion.img
          src={a.image}
          alt=""
          aria-hidden
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6 }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-ink-950/85 via-ink-950/80 to-ink-950" />
        <div className="container-x max-w-4xl">
          <Link to="/news" className="inline-flex items-center gap-1.5 text-sm text-ink-300 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All news
          </Link>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className={`mt-6 inline-block rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_STYLE[a.category]}`}>{a.category}</span>
            <h1 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-5xl">{a.title}</h1>
            <div className="mt-5 flex items-center gap-5 text-sm text-ink-300">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4" /> {formatNewsDate(a.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> {a.readMinutes} min read
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-sand-50 pb-20">
        <div className="container-x max-w-4xl">
          <motion.img
            src={a.image}
            alt={a.imageAlt}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="-mt-28 aspect-[16/9] w-full rounded-[2rem] object-cover shadow-2xl"
          />
          <article className="mx-auto mt-12 max-w-2xl text-[17px] leading-relaxed text-ink-700">
            {a.body.map((b, i) => (
              <Reveal key={i} y={14}>
                {'p' in b && <p className="mt-5">{b.p}</p>}
                {'h' in b && <h2 className="mt-10 text-2xl font-bold text-ink-900">{b.h}</h2>}
                {'list' in b && (
                  <ul className="mt-5 space-y-3">
                    {b.list.map((li) => (
                      <li key={li} className="flex gap-3">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-500" />
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {'note' in b && (
                  <p className="mt-6 flex gap-3 rounded-2xl border border-signal-500/30 bg-signal-500/5 p-5 text-base text-ink-700">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-signal-500" /> {b.note}
                  </p>
                )}
              </Reveal>
            ))}
            <div className="mt-12 flex flex-wrap gap-3 border-t border-sand-200 pt-8">
              <Link to="/contact" className="btn-primary">
                Get a free quote <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="btn border border-ink-200 bg-white text-ink-900 hover:border-ink-900">
                Track a package
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-sand-100 py-20">
        <div className="container-x">
          <h2 className="text-2xl font-bold sm:text-3xl">More news</h2>
          <Stagger className="mt-8 grid gap-6 md:grid-cols-3">
            {more.map((m) => (
              <StaggerItem key={m.slug}>
                <NewsCard a={m} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
