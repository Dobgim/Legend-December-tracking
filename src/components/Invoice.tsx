import { Download, Loader2, Printer } from 'lucide-react';
import QRCode from 'qrcode';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { CONTACT, SITE_DOMAIN } from '../lib/config';
import { STATUS_LABEL } from '../lib/status';
import type { Shipment } from '../lib/types';

export const trackingLink = (id: string) => `${SITE_DOMAIN}/track?id=${encodeURIComponent(id)}`;

const STATUS_HEX: Record<string, [string, string]> = {
  PENDING: ['#fef3c7', '#b45309'],
  'PICKED UP': ['#ede9fe', '#6d28d9'],
  'IN TRANSIT': ['#e0f2fe', '#0369a1'],
  'OUT FOR DELIVERY': ['#ffedd5', '#c2410c'],
  DELIVERED: ['#dcfce7', '#15803d'],
  'ON HOLD': ['#fee2e2', '#b91c1c'],
};

function fmtDate(v: string) {
  if (!v) return '--';
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00` : v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

const money = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);

function useQr(text: string) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(text, { width: 360, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#070b14', light: '#ffffff' } })
      .then(setSrc)
      .catch(() => setSrc(''));
  }, [text]);
  return src;
}

/** Printable / downloadable shipment invoice. Uses plain hex colours so it renders identically in print and PDF. */
export const Invoice = forwardRef<HTMLDivElement, { s: Shipment }>(function Invoice({ s }, ref) {
  const qr = useQr(trackingLink(s.id));
  const [bg, fg] = STATUS_HEX[s.status] ?? STATUS_HEX.PENDING;
  const invoiceNo = `INV-${s.id}`;
  const paid = s.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = Math.max(0, s.invoiceTotal - paid);

  const party = (title: string, name: string, phone: string, email: string, address: string) => (
    <div className="rounded-xl border border-[#e4e8ef] p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#e5520a]">{title}</p>
      <p className="mt-2 text-lg font-bold text-[#0c1322]">{name || 'Not provided'}</p>
      <dl className="mt-3 space-y-2 text-sm">
        {[
          ['Phone', phone],
          ['Email', email],
          ['Address', address],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[72px_1fr] gap-2">
            <dt className="text-[#6b7893]">{k}</dt>
            <dd className="break-words font-medium text-[#1c2740]">{v || '--'}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  const details: [string, string][] = [
    ['Service', s.service],
    ['Origin', s.origin],
    ['Destination', s.destination],
    ['Weight', s.weight ? (/[a-z]/i.test(s.weight) ? s.weight : `${s.weight} kg`) : ''],
    ['Piece type', s.pieceType],
    ['Ship date', fmtDate(s.shipDate)],
    ['Expected delivery', [fmtDate(s.eta), s.deliveryTime].filter((x) => x && x !== '--').join(' at ')],
    ['Status', STATUS_LABEL[s.status] ?? s.status],
  ];

  return (
    <div ref={ref} id="invoice" className="mx-auto w-full max-w-[900px] overflow-hidden rounded-2xl bg-white text-[#0c1322] shadow-xl ring-1 ring-[#e7e0d2]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-6 bg-[#070b14] px-6 py-7 sm:px-10">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Prestige Cargo Logistics" className="h-14 w-14 rounded-xl bg-white" />
          <div>
            <p className="font-display text-xl font-bold text-white">PRESTIGE CARGO LOGISTICS</p>
            <p className="text-xs uppercase tracking-[0.25em] text-[#ff8a3d]">Global Logistics</p>
            <p className="mt-2 text-xs text-[#98a3b8]">{CONTACT.address}</p>
            <p className="text-xs text-[#98a3b8]">
              {CONTACT.phone} · {CONTACT.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-right">
            <p className="font-display text-2xl font-bold text-white">INVOICE</p>
            <p className="mt-1 text-xs text-[#98a3b8]">Invoice no.</p>
            <p className="font-mono text-sm font-semibold text-white">{invoiceNo}</p>
            <p className="mt-1 text-xs text-[#98a3b8]">Issued {fmtDate(s.shipDate || new Date().toISOString().slice(0, 10))}</p>
          </div>
          {/* Company stamp, top right */}
          <div className="grid h-28 w-28 shrink-0 -rotate-6 place-items-center rounded-full bg-white p-1.5 shadow-lg ring-2 ring-[#b94b50]/30">
            <img src="/stamp.png" alt="Prestige Cargo Logistics company stamp" className="h-full w-full object-contain" />
          </div>
        </div>
      </div>

      {/* Tracking strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e8ef] bg-[#faf8f4] px-6 py-4 sm:px-10">
        <p className="text-sm text-[#45536f]">
          Tracking ID <span className="ml-2 font-mono text-base font-bold text-[#0c1322]">{s.id}</span>
        </p>
        <span className="rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide" style={{ background: bg, color: fg }}>
          {STATUS_LABEL[s.status] ?? s.status}
        </span>
      </div>

      <div className="space-y-8 px-6 py-8 sm:px-10">
        {/* Parties */}
        <div className="grid gap-5 md:grid-cols-2">
          {party('Bill to / customer', s.shipperName, s.shipperPhone, s.shipperEmail, s.shipperAddress)}
          {party('Receiver (to)', s.receiverName, s.receiverPhone, s.receiverEmail, s.receiverAddress)}
        </div>

        {/* Shipment details */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#45536f]">Shipment details</h3>
          <div className="mt-3 overflow-hidden rounded-xl border border-[#e4e8ef]">
            <table className="w-full text-sm">
              <tbody>
                {details.map(([k, v], i) => (
                  <tr key={k} className={i % 2 ? 'bg-[#faf8f4]' : 'bg-white'}>
                    <th className="w-44 px-4 py-3 text-left font-semibold text-[#6b7893]">{k}</th>
                    <td className="px-4 py-3 font-medium text-[#0c1322]">{v || '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charges and payment history */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#45536f]">Charges &amp; payments</h3>
          <div className="mt-3 overflow-hidden rounded-xl border border-[#e4e8ef]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0c1322] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 text-right font-semibold">Amount (USD)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[#e4e8ef]">
                  <td className="px-4 py-3 text-[#1c2740]">{s.service || 'Shipment services'} — {s.origin || '--'} to {s.destination || '--'}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#0c1322]">{money(s.invoiceTotal)}</td>
                </tr>
                <tr className="border-t border-[#e4e8ef] bg-[#faf8f4]">
                  <th className="px-4 py-3 text-left font-semibold text-[#45536f]">Invoice total</th>
                  <td className="px-4 py-3 text-right font-bold text-[#0c1322]">{money(s.invoiceTotal)}</td>
                </tr>
                <tr className="border-t border-[#e4e8ef]">
                  <th className="px-4 py-3 text-left font-semibold text-[#45536f]">Total paid</th>
                  <td className="px-4 py-3 text-right font-semibold text-[#15803d]">{money(paid)}</td>
                </tr>
                <tr className="border-t border-[#e4e8ef] bg-[#faf8f4]">
                  <th className="px-4 py-3 text-left font-semibold text-[#45536f]">Balance due</th>
                  <td className="px-4 py-3 text-right text-base font-bold text-[#0c1322]">{money(balance)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <h4 className="mt-5 text-xs font-bold uppercase tracking-[0.15em] text-[#45536f]">Payment history</h4>
          {s.payments.length ? (
            <div className="mt-2 overflow-hidden rounded-xl border border-[#e4e8ef]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#faf8f4] text-xs uppercase tracking-wider text-[#45536f]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Method / reference</th>
                    <th className="px-4 py-3 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {s.payments.map((payment) => (
                    <tr key={payment.id} className="border-t border-[#e4e8ef]">
                      <td className="px-4 py-3 text-[#45536f]">{fmtDate(payment.date)}</td>
                      <td className="px-4 py-3 text-[#1c2740]">{[payment.method, payment.note].filter(Boolean).join(' · ') || '--'}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#15803d]">{money(payment.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-2 text-sm italic text-[#98a3b8]">No payments have been recorded.</p>
          )}
        </div>

        {s.description && (
          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#45536f]">Package description</h3>
            <p className="mt-3 rounded-xl border border-[#e4e8ef] bg-[#faf8f4] p-4 text-sm leading-relaxed text-[#1c2740]">{s.description}</p>
          </div>
        )}

        {/* History */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-[#45536f]">Tracking history</h3>
          {s.events.length ? (
            <div className="mt-3 overflow-hidden rounded-xl border border-[#e4e8ef]">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0c1322] text-xs uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date / time</th>
                    <th className="px-4 py-3 font-semibold">Event</th>
                    <th className="px-4 py-3 font-semibold">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {s.events.map((e, i) => (
                    <tr key={i} className={`border-t border-[#e4e8ef] ${i === 0 ? 'bg-[#fff4ec]' : ''}`}>
                      <td className="px-4 py-3 text-[#45536f]">{e.time}</td>
                      <td className="px-4 py-3 font-semibold text-[#0c1322]">{e.title}</td>
                      <td className="px-4 py-3 text-[#45536f]">{e.loc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-3 text-sm italic text-[#98a3b8]">No tracking events recorded yet.</p>
          )}
        </div>

        {/* Footer: details and signatures on the left, QR code bottom right */}
        <div className="grid gap-6 border-t border-dashed border-[#c7cedb] pt-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="text-xs leading-relaxed text-[#6b7893]">
            <p className="font-semibold text-[#1c2740]">Track this shipment live</p>
            <p className="mt-1 break-all">{trackingLink(s.id)}</p>
            <p className="mt-3">
              This document confirms the shipment details registered with Prestige Cargo Logistics. Please keep it for your records and quote the tracking ID in any correspondence.
            </p>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-6">
              <div>
                <div className="h-10 border-b border-[#98a3b8]" />
                <p className="mt-1">Sender signature</p>
              </div>
              <div>
                <div className="h-10 border-b border-[#98a3b8]" />
                <p className="mt-1">Receiver signature</p>
              </div>
            </div>
          </div>
          <div className="justify-self-end rounded-xl border border-[#e4e8ef] bg-white p-3 text-center shadow-sm">
            {qr ? <img src={qr} alt={`QR code to track shipment ${s.id}`} className="h-32 w-32" /> : <div className="h-32 w-32" />}
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#45536f]">Scan to track</p>
          </div>
        </div>
      </div>
      <div className="h-2 bg-[#ff6a13]" />
    </div>
  );
});

/** Print and PDF buttons for the invoice. */
export function InvoiceActions({ s, target }: { s: Shipment; target: React.RefObject<HTMLDivElement | null> }) {
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement | null>(null);

  // Print only the invoice: copy it with the site's stylesheets into a hidden frame.
  function print() {
    const el = target.current;
    if (!el) return;
    frame.current?.remove();
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    Object.assign(iframe.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
    document.body.appendChild(iframe);
    frame.current = iframe;
    const doc = iframe.contentDocument!;
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((n) => n.outerHTML)
      .join('');
    doc.open();
    doc.write(`<!doctype html><html><head><title>Invoice ${s.id}</title><base href="${location.origin}/">${styles}
      <style>@page{size:A4;margin:10mm}html,body{background:#fff}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      #invoice{box-shadow:none!important;border-radius:0!important;max-width:none!important}</style></head>
      <body>${el.outerHTML}</body></html>`);
    doc.close();
    const go = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    };
    const imgs = Array.from(doc.images);
    Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => ((im.onload = r), (im.onerror = r))))))
      .then(() => (doc.fonts ? doc.fonts.ready : undefined))
      .then(() => setTimeout(go, 300));
  }

  async function download() {
    const el = target.current;
    if (!el) return;
    setBusy(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
      // Always render at a fixed A4-friendly width, so phones get the same PDF as desktops.
      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 1200,
        onclone: (doc) => {
          const c = doc.getElementById('invoice');
          if (c) Object.assign(c.style, { width: '860px', maxWidth: '860px', borderRadius: '0', boxShadow: 'none' });
        },
      });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const w = pw - margin * 2;
      const pageHpx = ((ph - margin * 2) * canvas.width) / w;
      let y = 0;
      let first = true;
      while (y < canvas.height) {
        const slice = document.createElement('canvas');
        slice.width = canvas.width;
        slice.height = Math.min(pageHpx, canvas.height - y);
        slice.getContext('2d')!.drawImage(canvas, 0, y, canvas.width, slice.height, 0, 0, canvas.width, slice.height);
        if (!first) pdf.addPage();
        pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, w, (slice.height * w) / canvas.width);
        first = false;
        y += pageHpx;
      }
      pdf.save(`PrestigeCargoLogistics_Invoice_${s.id}.pdf`);
    } catch (err) {
      console.error(err);
      alert('PDF generation failed. Please use Print instead.');
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={print} className="btn border border-ink-200 bg-white text-ink-900 hover:border-ink-900">
        <Printer className="h-4 w-4" /> Print invoice
      </button>
      <button type="button" onClick={download} disabled={busy} className="btn-primary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        {busy ? 'Generating PDF...' : 'Download PDF'}
      </button>
    </div>
  );
}

