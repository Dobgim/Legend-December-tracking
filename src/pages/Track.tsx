import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, FileText, Loader2, MapPin, Route, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Invoice, InvoiceActions } from '../components/Invoice';
import { PageHero } from '../components/PageHero';
import { ShipmentMap } from '../components/ShipmentMap';
import { getShipment } from '../lib/db';
import { PROGRESS_STEPS, STATUS_LABEL, STATUS_PCT, statusClasses } from '../lib/status';
import type { Shipment } from '../lib/types';

type View = { kind: 'idle' } | { kind: 'loading' } | { kind: 'notfound'; id: string } | { kind: 'found'; s: Shipment };

export default function Track() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get('id') ?? '');
  const [view, setView] = useState<View>({ kind: 'idle' });
  const [live, setLive] = useState<Shipment | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const lookup = useCallback(async (raw: string) => {
    const id = raw.trim().toUpperCase();
    if (!id) return;
    setView({ kind: 'loading' });
    const [s] = await Promise.all([getShipment(id).catch(() => null), new Promise((r) => setTimeout(r, 600))]);
    if (!s) {
      setView({ kind: 'notfound', id });
      return;
    }
    setLive(s);
    setView({ kind: 'found', s });
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250);
  }, []);

  // Auto-track from ?id= (also used by links in notification emails).
  useEffect(() => {
    const id = params.get('id');
    if (id) lookup(id);
  }, [params, lookup]);

  // Poll for live status changes every 4 seconds.
  const foundId = view.kind === 'found' ? view.s.id : null;
  useEffect(() => {
    if (!foundId) return;
    const t = setInterval(async () => {
      const fresh = await getShipment(foundId).catch(() => null);
      if (fresh) setLive(fresh);
    }, 4000);
    return () => clearInterval(t);
  }, [foundId]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const id = input.trim().toUpperCase();
    if (!id) return;
    if (params.get('id')?.toUpperCase() === id) lookup(id);
    else setParams({ id });
  }

  return (
    <>
      <PageHero
        crumb="Track Package"
        image="/images/earth-network.jpg"
        title={
          <>
            Track your <span className="text-signal-500">shipment</span>
          </>
        }
        subtitle="Live route map, delivery progress and full tracking history."
      >
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass mt-10 flex max-w-2xl flex-col gap-3 rounded-3xl p-3 sm:flex-row"
        >
          <label className="relative flex-1">
            <span className="sr-only">Tracking number</span>
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter tracking number, e.g. PC-2026-8NQ6K2"
              className="h-14 w-full rounded-2xl bg-white/5 pl-12 pr-4 font-mono text-white uppercase outline-none ring-1 ring-white/10 placeholder:font-sans placeholder:normal-case placeholder:text-ink-400 focus:ring-2 focus:ring-signal-500"
            />
          </label>
          <button type="submit" className="btn-primary h-14 !rounded-2xl !px-8">
            {view.kind === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Track <ArrowRight className="h-4 w-4" /></>}
          </button>
        </motion.form>
      </PageHero>

      <section ref={resultRef} className="scroll-mt-20 bg-sand-50 py-16 sm:py-20">
        <div className="container-x">
          <AnimatePresence mode="wait">
            {view.kind === 'idle' && <Idle key="idle" />}
            {view.kind === 'loading' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-16 text-ink-500">
                <div className="relative h-16 w-16">
                  <span className="absolute inset-0 animate-ping rounded-full bg-signal-500/30" />
                  <span className="absolute inset-3 grid place-items-center rounded-full bg-signal-500 text-white">
                    <Route className="h-5 w-5" />
                  </span>
                </div>
                <p className="mt-6 font-medium">Locating your shipment on the global network...</p>
              </motion.div>
            )}
            {view.kind === 'notfound' && (
              <motion.div
                key="nf"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mx-auto flex max-w-xl gap-4 rounded-3xl border border-red-500/20 bg-white p-6 shadow-sm"
              >
                <AlertCircle className="h-6 w-6 shrink-0 text-red-500" />
                <div>
                  <p className="font-semibold">We could not find shipment “{view.id}”.</p>
                  <p className="mt-1 text-sm text-ink-500">
                    Please verify the tracking number and try again, or{' '}
                    <Link to="/contact" className="font-semibold text-signal-600 underline-offset-4 hover:underline">
                      contact support
                    </Link>
                    .
                  </p>
                </div>
              </motion.div>
            )}
            {view.kind === 'found' && <Receipt key={view.s.id} s={live && live.id === view.s.id ? live : view.s} />}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}

function Idle() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-6 md:grid-cols-3">
      {[
        { img: '/images/port-aerial.jpg', t: 'Find your tracking ID', d: 'It is on your shipping receipt and in your confirmation email.' },
        { img: '/images/land-transport.jpg', t: 'Follow it live', d: 'See your package move along its route at real-world speed.' },
        { img: '/images/warehouse-racks.jpg', t: 'Keep your invoice', d: 'Print or download your invoice with a QR code.' },
      ].map((c, n) => (
        <motion.div
          key={c.t}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: n * 0.1 }}
          className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-200"
        >
          <div className="h-40 overflow-hidden">
            <img src={c.img} alt="" aria-hidden className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
          </div>
          <div className="p-6">
            <span className="font-display text-sm font-semibold text-signal-500">0{n + 1}</span>
            <h3 className="mt-1 text-lg font-semibold">{c.t}</h3>
            <p className="mt-1 text-sm text-ink-500">{c.d}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

function Receipt({ s }: { s: Shipment }) {
  const status = s.status;
  const invoiceRef = useRef<HTMLDivElement>(null);
  const pct = STATUS_PCT[status] ?? 0;
  const stepIdx = PROGRESS_STEPS.indexOf(status as (typeof PROGRESS_STEPS)[number]);
  const onHold = status === 'ON HOLD';

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="space-y-8">
      {/* Summary */}
      <div className="overflow-hidden rounded-[2rem] bg-white shadow-xl ring-1 ring-sand-200">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Tracking ID</p>
            <p className="font-mono text-2xl font-bold text-ink-900">{s.id}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-500">
              <MapPin className="h-4 w-4 text-signal-500" /> {s.origin || '--'} <ArrowRight className="h-3.5 w-3.5" /> {s.destination || '--'}
            </p>
          </div>
          <motion.span
            key={status}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide ring-1 ${statusClasses(status)}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" /> {STATUS_LABEL[status] ?? status}
          </motion.span>
        </div>
        <div className="border-t border-ink-100 px-6 py-6 sm:px-10">
          <div className="h-2.5 overflow-hidden rounded-full bg-ink-100">
            <motion.div
              className={`h-full rounded-full bg-linear-to-r ${onHold ? 'from-signal-500 via-amber-400 to-red-500' : 'from-signal-500 to-mint-400'}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1 text-center text-[10px] leading-tight sm:text-xs">
            {PROGRESS_STEPS.map((st, i) => (
              <span
                key={st}
                className={
                  onHold && i === stepIdx
                    ? 'flex items-center justify-center gap-1 font-bold text-red-600'
                    : i <= stepIdx && !(st === 'ON HOLD' && !onHold)
                      ? 'font-semibold text-ink-900'
                      : 'text-ink-300'
                }
              >
                {onHold && i === stepIdx && <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-red-500" />}
                {STATUS_LABEL[st]}
              </span>
            ))}
          </div>
          {onHold && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-center text-xs text-red-700 sm:text-sm">
              This shipment is temporarily on hold. It will continue from where it stopped. Contact us if you have any questions.
            </p>
          )}
        </div>
      </div>

      {/* Map */}
      {s.origin && s.destination && (
        <div>
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-700">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal-500" />
            </span>
            Live shipment route
          </p>
          <ShipmentMap shipment={s} />
        </div>
      )}

      {/* Invoice, directly below the map */}
      <div>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-signal-600">
              <FileText className="h-4 w-4" /> Shipment invoice
            </p>
            <p className="mt-1 text-sm text-ink-500">Shipment details, invoice total, payments received and the remaining balance.</p>
          </div>
          <InvoiceActions s={s} target={invoiceRef} />
        </div>
        <Invoice ref={invoiceRef} s={s} />
      </div>
    </motion.div>
  );
}
