import { ArrowUpRight, CalendarDays, Clock } from 'lucide-react';
import { Link } from 'react-router';
import { formatNewsDate, type NewsArticle } from '../data/news';

export const CATEGORY_STYLE: Record<string, string> = {
  'Christmas Shipping': 'bg-berry-500 text-white',
  'Company News': 'bg-ink-900 text-white',
  'Product Update': 'bg-signal-500 text-white',
};

export function NewsCard({ a, featured = false }: { a: NewsArticle; featured?: boolean }) {
  return (
    <Link
      to={`/news/${a.slug}`}
      className={`group flex h-full overflow-hidden rounded-3xl border border-sand-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-ink-900/10 ${
        featured ? 'flex-col lg:flex-row' : 'flex-col'
      }`}
    >
      <div className={`relative overflow-hidden ${featured ? 'h-64 lg:h-auto lg:w-1/2' : 'h-52'}`}>
        <img src={a.image} alt={a.imageAlt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_STYLE[a.category]}`}>
          {a.category}
        </span>
      </div>
      <div className={`flex flex-1 flex-col p-6 ${featured ? 'lg:p-10' : ''}`}>
        <div className="flex items-center gap-4 text-xs text-ink-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" /> {formatNewsDate(a.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {a.readMinutes} min read
          </span>
        </div>
        <h3 className={`mt-3 font-bold leading-snug text-ink-900 transition group-hover:text-signal-600 ${featured ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{a.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">{a.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold text-ink-900">
          Read more <ArrowUpRight className="h-4 w-4 text-signal-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
