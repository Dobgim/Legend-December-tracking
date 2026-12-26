import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BellRing,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe2,
  Info,
  KeyRound,
  Loader2,
  Mail,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Pencil,
  Plus,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { changeAdminPassword, deleteShipment, generateTrackingId, getAdminShipment, getAllShipments, hasAdminSession, loginAdmin, logoutAdmin, saveShipment } from '../lib/db';
import { getEmailStatus, notifyShipmentCreated, sendTestEmail, notifyShipmentUpdated, sendReceiverReminder, type EmailResult, type FieldChange } from '../lib/email';
import { nextMovement } from '../lib/movement';
import { STATUS_LABEL, statusClasses } from '../lib/status';
import { StringLights } from '../components/festive/Decorations';
import { FESTIVE } from '../components/festive/season';
import { emptyShipment, STATUSES, type InvoicePayment, type Shipment, type TrackingEvent } from '../lib/types';

// ---------------- Toasts ----------------
type ToastKind = 'success' | 'error' | 'info' | 'warning';
interface Toast {
  id: number;
  kind: ToastKind;
  msg: string;
}
const TOAST_ICON = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
const TOAST_COLOR = { success: 'text-green-400', error: 'text-red-400', info: 'text-sky-400', warning: 'text-amber-400' };

function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: ToastKind, msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000);
  }, []);
  const view = (
    <div className="fixed right-4 top-4 z-[200] flex w-[min(92vw,380px)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = TOAST_ICON[t.kind];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className="flex gap-3 rounded-2xl border border-white/10 bg-ink-800 p-4 text-sm text-ink-100 shadow-2xl"
            >
              <Icon className={`h-5 w-5 shrink-0 ${TOAST_COLOR[t.kind]}`} />
              <span className="break-words">{t.msg}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
  return { push, view };
}

// ---------------- Page ----------------
export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const toasts = useToasts();

  useEffect(() => {
    hasAdminSession()
      .then(setAuthed)
      .catch((err) => {
        toasts.push('error', `Could not verify admin access: ${(err as Error).message}`);
        setAuthed(false);
      });
  }, [toasts.push]);

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100">
      {toasts.view}
      {authed === null ? (
        <div className="grid min-h-screen place-items-center">
          <Loader2 className="h-8 w-8 animate-spin text-signal-500" />
        </div>
      ) : authed ? (
        <Dashboard
          toast={toasts.push}
          onLogout={async () => {
            try {
              await logoutAdmin();
              setAuthed(false);
            } catch (err) {
              toasts.push('error', `Logout failed: ${(err as Error).message}`);
            }
          }}
        />
      ) : (
        <Login onSuccess={() => setAuthed(true)} />
      )}
    </div>
  );
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'error' | 'ok'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState('busy');
    const error = await loginAdmin(user.trim(), pass);
    if (!error) {
      setState('ok');
      setTimeout(onSuccess, 500);
    } else {
      setErrorMsg(error);
      setState('error');
      setPass('');
    }
  }

  return (
    <div className="relative isolate grid min-h-screen place-items-center overflow-hidden px-4">
      <img src="/images/hero-air-cargo.webp" alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-ink-950 via-ink-950/90 to-ink-950/60" />
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="glass w-full max-w-md rounded-[2rem] p-8 shadow-2xl sm:p-10"
      >
        <img src="/logo.png" alt="Prestige Cargo Logistics" className="h-14 w-14 rounded-2xl" />
        <h1 className="mt-6 text-3xl font-bold text-white">Admin portal</h1>
        <p className="mt-1 text-sm text-ink-300">Sign in to manage shipments.</p>

        <AnimatePresence>
          {state === 'error' && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto', x: [0, -6, 6, -3, 0] }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {errorMsg || 'Invalid username or password. Please try again.'}
            </motion.p>
          )}
        </AnimatePresence>

        <label className="mt-6 block">
          <span className="label !text-ink-300">Username</span>
          <input value={user} onChange={(e) => setUser(e.target.value)} required autoFocus autoComplete="username" className="field-dark" placeholder="Enter username" />
        </label>
        <label className="mt-4 block">
          <span className="label !text-ink-300">Password</span>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} required autoComplete="current-password" className="field-dark" placeholder="Enter password" />
        </label>
        <button type="submit" disabled={state === 'busy'} className={`btn mt-7 w-full ${state === 'ok' ? 'bg-green-500 text-white' : 'btn-primary'}`}>
          {state === 'busy' ? <Loader2 className="h-4 w-4 animate-spin" /> : state === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : null}
          {state === 'busy' ? 'Authenticating...' : state === 'ok' ? 'Access granted' : 'Secure login'}
        </button>
        <Link to="/" className="mt-6 flex items-center justify-center gap-1 text-sm text-ink-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to main website
        </Link>
      </motion.form>
    </div>
  );
}

// ---------------- Dashboard ----------------
type Tab = 'dashboard' | 'shipments' | 'security';

function Dashboard({ toast, onLogout }: { toast: (k: ToastKind, m: string) => void; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('dashboard');
  const [drawer, setDrawer] = useState(false);
  const [list, setList] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ shipment: Shipment; isNew: boolean } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setList(await getAllShipments());
    } catch (err) {
      setList([]);
      toast('error', `Could not load shipments: ${(err as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function openNew() {
    setEditing({
      isNew: true,
      shipment: { ...emptyShipment(), id: generateTrackingId(), shipDate: new Date().toISOString().split('T')[0], events: [{ time: '', title: '', loc: '' }] },
    });
  }

  async function openEdit(id: string) {
    const s = await getAdminShipment(id).catch(() => null);
    if (!s) {
      toast('error', 'Could not load data for this shipment. Please refresh.');
      return;
    }
    setEditing({ isNew: false, shipment: { ...s, events: s.events.length ? s.events : [{ time: '', title: '', loc: '' }] } });
  }

  async function remove(id: string) {
    if (!confirm(`Are you sure you want to delete shipment ${id}?`)) return;
    try {
      await deleteShipment(id);
      toast('success', `Shipment ${id} deleted.`);
    } catch (err) {
      toast('error', `Delete failed: ${(err as Error).message}`);
    }
    refresh();
  }

  const [reminding, setReminding] = useState<string | null>(null);
  async function remind(s: Shipment) {
    if (!s.receiverEmail.trim()) {
      toast('warning', `Shipment ${s.id} has no receiver email. Add one with Edit first.`);
      return;
    }
    setReminding(s.id);
    const r = await sendReceiverReminder(s);
    setReminding(null);
    if (r.success) toast('success', `Reminder email sent to ${r.email}.`);
    else toast('error', `Reminder failed for ${r.email} (${r.reason || 'unknown error'}).`);
  }

  function reportEmails(results: EmailResult[], label: string) {
    const sent = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);
    if (sent.length) toast('success', `${label} sent to: ${sent.map((r) => r.email).join(', ')}`);
    if (failed.length) toast('error', `Email failed for: ${failed.map((r) => `${r.email} (${r.reason || 'unknown error'})`).join(', ')}`);
  }

  async function save(next: Shipment, isNew: boolean) {
    let shipment = next;
    if (isNew) {
      const clash = await getAdminShipment(shipment.id).catch(() => null);
      if (clash) {
        shipment = { ...shipment, id: generateTrackingId() };
        toast('warning', `Tracking ID already existed — generated ${shipment.id} instead.`);
      }
    }
    const old = isNew ? null : await getAdminShipment(shipment.id).catch(() => null);
    // Record where the package is: keeps moving, freezes on hold, resumes from the same spot.
    shipment = { ...shipment, movement: nextMovement(old, shipment) };

    try {
      await saveShipment(shipment);
    } catch (err) {
      toast('error', `Save failed: ${(err as Error).message}`);
      return;
    }
    setEditing(null);
    refresh();
    toast('success', `Shipment ${shipment.id} ${isNew ? 'created' : 'saved'} successfully.`);

    if (isNew) {
      toast('info', 'Sending email notifications...');
      notifyShipmentCreated(shipment)
        .then((r) => reportEmails(r, 'Confirmation email'))
        .catch((err) => toast('error', `Email system error: ${err.message ?? err}`));
      return;
    }

    if (old) {
      const TRACKED: { key: keyof Shipment; label: string }[] = [
        { key: 'status', label: 'Shipment Status' },
        { key: 'origin', label: 'Origin' },
        { key: 'destination', label: 'Destination' },
        { key: 'eta', label: 'Expected Delivery Date' },
        { key: 'service', label: 'Service Type' },
        { key: 'weight', label: 'Weight' },
        { key: 'shipDate', label: 'Ship Date' },
        { key: 'pieceType', label: 'Piece Type' },
        { key: 'description', label: 'Package Description' },
      ];
      const changes: FieldChange[] = [];
      for (const f of TRACKED) {
        const a = String(old[f.key] ?? '').trim();
        const b = String(shipment[f.key] ?? '').trim();
        if (a !== b) changes.push({ field: f.label, from: a || '(empty)', to: b || '(empty)' });
      }
      if (changes.length) {
        toast('info', `${changes.length} change(s) detected. Sending update emails...`);
        notifyShipmentUpdated(shipment, changes)
          .then((r) => reportEmails(r, 'Update email'))
          .catch((err) => toast('error', `Email error: ${err.message ?? err}`));
      } else {
        toast('info', 'No tracked fields changed, so no email was sent.');
      }
    }
  }

  const stats = [
    { label: 'Total shipments', value: list.length, icon: Package, color: 'text-signal-400 bg-signal-500/10' },
    { label: 'In transit', value: list.filter((s) => s.status === 'IN TRANSIT').length, icon: Truck, color: 'text-sky-400 bg-sky-400/10' },
    { label: 'Delivered', value: list.filter((s) => s.status === 'DELIVERED' || s.status === 'PICKED UP').length, icon: PackageCheck, color: 'text-green-400 bg-green-500/10' },
  ];

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-4">
      {(
        [
          { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { id: 'shipments', label: 'Shipments', icon: Package },
          { id: 'security', label: 'Settings', icon: KeyRound },
        ] as const
      ).map((n) => (
        <button
          key={n.id}
          type="button"
          onClick={() => {
            setTab(n.id);
            setDrawer(false);
          }}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${tab === n.id ? 'bg-signal-500 text-white' : 'text-ink-300 hover:bg-white/5 hover:text-white'}`}
        >
          <n.icon className="h-4 w-4" /> {n.label}
        </button>
      ))}
      <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink-300 transition hover:bg-white/5 hover:text-white">
        <Globe2 className="h-4 w-4" /> View website
      </Link>
      <button type="button" onClick={onLogout} className="mt-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink-300 transition hover:bg-red-500/10 hover:text-red-400">
        <LogOut className="h-4 w-4" /> Logout
      </button>
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 border-b border-white/10 p-5">
      <img src="/logo.png" alt="" className="h-10 w-10 rounded-xl" />
      <span className="font-display font-bold leading-tight text-white">
        PRESTIGE <span className="block text-[11px] tracking-[0.12em] text-signal-500">CARGO LOGISTICS</span>
      </span>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/10 bg-ink-900 lg:flex">
        {brand}
        {nav}
      </aside>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink-900 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            >
              <div className="flex items-center justify-between">
                {brand}
                <button type="button" onClick={() => setDrawer(false)} className="mr-4 text-ink-300" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {nav}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-ink-950/85 px-5 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setDrawer(true)} className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-white sm:text-xl">
              {tab === 'dashboard' ? 'Dashboard overview' : tab === 'shipments' ? 'All shipments' : 'Settings'}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-ink-300 sm:inline">Admin</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-signal-500 font-bold text-white">A</span>
          </div>
          {FESTIVE && <StringLights className="absolute inset-x-0 -bottom-6" />}
        </header>

        {tab === 'security' ? (
          <div className="grid items-start gap-6 p-5 sm:p-8 xl:grid-cols-2">
            <ChangePassword toast={toast} />
            <EmailSettings toast={toast} />
          </div>
        ) : (
        <div className="space-y-8 p-5 sm:p-8">
          {tab === 'dashboard' && (
            <div className="grid gap-5 sm:grid-cols-3">
              {stats.map((s, n) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: n * 0.08 }}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-ink-900 p-6"
                >
                  <span className={`grid h-12 w-12 place-items-center rounded-xl ${s.color}`}>
                    <s.icon className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-xs uppercase tracking-wider text-ink-400">{s.label}</span>
                    <span className="font-display text-3xl font-bold text-white">{loading ? '--' : s.value}</span>
                  </span>
                </motion.div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">{tab === 'dashboard' ? 'Recent shipments' : 'Manage shipments'}</h2>
            <button type="button" onClick={openNew} className="btn-primary">
              <Plus className="h-4 w-4" /> Create new shipment
            </button>
          </div>

          <ShipmentTable
            rows={tab === 'dashboard' ? list.slice(0, 5) : list}
            full={tab === 'shipments'}
            loading={loading}
            reminding={reminding}
            onEdit={openEdit}
            onDelete={remove}
            onRemind={remind}
          />
        </div>
        )}
      </main>

      <AnimatePresence>
        {editing && <ShipmentForm key={editing.shipment.id} initial={editing.shipment} isNew={editing.isNew} onCancel={() => setEditing(null)} onSave={save} />}
      </AnimatePresence>
    </div>
  );
}

// ---------- Change password ----------
function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  show,
  onToggle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  show: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="block">
      <span className="label !text-ink-300">{label}</span>
      <span className="relative block">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          autoComplete={autoComplete}
          className="field-dark pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? 'Hide passwords' : 'Show passwords'}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-400 transition hover:text-white"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}

function ChangePassword({ toast }: { toast: (k: ToastKind, m: string) => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const MIN = 10;
  const checks = [
    { ok: next.length >= MIN, text: `At least ${MIN} characters` },
    { ok: next.length > 0 && next === confirm, text: 'Both new passwords match' },
    { ok: next.length > 0 && next !== current, text: 'Different from the current password' },
  ];
  const ready = current.length > 0 && checks.every((c) => c.ok);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError('');
    const err = await changeAdminPassword(current, next);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setCurrent('');
    setNext('');
    setConfirm('');
    toast('success', 'Password changed. Use the new password next time you sign in. Other devices have been signed out.');
  }

  return (
    <form onSubmit={submit} className="max-w-xl rounded-2xl border border-white/10 bg-ink-900 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-signal-500/15 text-signal-400">
          <KeyRound className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white">Change password</h2>
          <p className="text-sm text-ink-400">You stay signed in here. Any other device is signed out.</p>
        </div>
      </div>

      {error && <p className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}

      <div className="mt-6 space-y-4">
        <PasswordField label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" show={show} onToggle={() => setShow(!show)} />
        <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password" show={show} onToggle={() => setShow(!show)} />
        <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" show={show} onToggle={() => setShow(!show)} />
      </div>

      <ul className="mt-4 space-y-1.5 text-sm">
        {checks.map((c) => (
          <li key={c.text} className={`flex items-center gap-2 ${c.ok ? 'text-green-400' : 'text-ink-400'}`}>
            {c.ok ? <CheckCircle2 className="h-4 w-4" /> : <span className="grid h-4 w-4 place-items-center"><span className="h-1.5 w-1.5 rounded-full bg-current" /></span>}
            {c.text}
          </li>
        ))}
      </ul>

      <button type="submit" disabled={!ready || busy} className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
        {busy ? 'Saving...' : 'Update password'}
      </button>
    </form>
  );
}

// ---------- Company email ----------
function EmailSettings({ toast }: { toast: (k: ToastKind, m: string) => void }) {
  const [status, setStatus] = useState<{ configured: boolean; mailbox: string | null } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getEmailStatus()
      .then(setStatus)
      .catch(() => setStatus({ configured: false, mailbox: null }));
  }, []);

  async function test() {
    setBusy(true);
    const err = await sendTestEmail();
    setBusy(false);
    if (err) toast('error', `Test email failed: ${err}`);
    else toast('success', `Test email sent to ${status?.mailbox}. Check that inbox.`);
  }

  return (
    <div className="max-w-xl rounded-2xl border border-white/10 bg-ink-900 p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky-400/10 text-sky-400">
          <Mail className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-white">Company email</h2>
          <p className="text-sm text-ink-400">Shipment emails and contact-form messages.</p>
        </div>
      </div>

      {status === null ? (
        <Loader2 className="mt-6 h-5 w-5 animate-spin text-ink-400" />
      ) : status.configured ? (
        <>
          <p className="mt-6 flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> Connected. Emails are sent from <strong className="break-all">{status.mailbox}</strong>
          </p>
          <p className="mt-3 text-sm text-ink-400">Contact-form messages arrive in that inbox, and replying answers the customer directly.</p>
          <button type="button" onClick={test} disabled={busy} className="btn-primary mt-6 w-full sm:w-auto">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {busy ? 'Sending...' : 'Send test email'}
          </button>
        </>
      ) : (
        <p className="mt-6 flex gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Not connected yet. Add <code>SMTP_USER</code> and <code>SMTP_PASS</code> (your mailbox address and password) in Vercel, then redeploy. Until then,
            emails use the backup service.
          </span>
        </p>
      )}
    </div>
  );
}

function ShipmentTable({
  rows,
  full,
  loading,
  reminding,
  onEdit,
  onDelete,
  onRemind,
}: {
  rows: Shipment[];
  full: boolean;
  loading: boolean;
  reminding: string | null;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onRemind: (s: Shipment) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-ink-400">
            <tr>
              <th className="px-5 py-4 font-semibold">Tracking ID</th>
              {full && <th className="px-5 py-4 font-semibold">Service</th>}
              {full && <th className="px-5 py-4 font-semibold">Origin</th>}
              <th className="px-5 py-4 font-semibold">Destination</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-400">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-400">
                  No shipments yet.
                </td>
              </tr>
            ) : (
              rows.map((s, n) => (
                <motion.tr
                  key={s.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: n * 0.03 }}
                  className="border-b border-white/5 transition last:border-0 hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-4 font-mono font-semibold text-white">{s.id}</td>
                  {full && <td className="px-5 py-4 text-ink-300">{s.service}</td>}
                  {full && <td className="px-5 py-4 text-ink-300">{s.origin}</td>}
                  <td className="px-5 py-4 text-ink-300">{s.destination}</td>
                  <td className="px-5 py-4">
                    <span className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold uppercase ring-1 ${statusClasses(s.status, true)}`}>
                      {STATUS_LABEL[s.status] ?? s.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onRemind(s)}
                        disabled={reminding === s.id}
                        title={s.receiverEmail ? `Send reminder email to ${s.receiverEmail}` : 'No receiver email on this shipment'}
                        className={`mr-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                          s.receiverEmail ? 'bg-signal-500/15 text-signal-400 hover:bg-signal-500 hover:text-white' : 'cursor-not-allowed bg-white/5 text-ink-500'
                        }`}
                      >
                        {reminding === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="h-4 w-4" />}
                        <span className="hidden xl:inline">Send reminder</span>
                      </button>
                      <IconBtn label="Edit" onClick={() => onEdit(s.id)}>
                        <Pencil className="h-4 w-4" />
                      </IconBtn>
                      <a
                        href={`/track?id=${encodeURIComponent(s.id)}`}
                        target="_blank"
                        rel="noreferrer"
                        title="View tracking"
                        className="grid h-9 w-9 place-items-center rounded-lg text-ink-300 transition hover:bg-white/10 hover:text-white"
                      >
                        <Eye className="h-4 w-4" />
                      </a>
                      <IconBtn label="Delete" danger onClick={() => onDelete(s.id)}>
                        <Trash2 className="h-4 w-4" />
                      </IconBtn>
                    </div>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function IconBtn({ label, danger, onClick, children }: { label: string; danger?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-lg transition ${danger ? 'text-red-400 hover:bg-red-500/10' : 'text-ink-300 hover:bg-white/10 hover:text-white'}`}
    >
      {children}
    </button>
  );
}

// ---------------- Create / edit form ----------------
const SERVICE_OPTIONS = ['Air Freight', 'Sea Freight', 'Land Transport', 'Pet Relocation', 'Custom Clearance', '3PL Services'];
const PIECE_TYPES = ['Carton', 'Crate', 'Pallet', 'Box', 'Envelope', 'Drum', 'Bag', 'Bundle', 'Container', 'Other'];

function ShipmentForm({
  initial,
  isNew,
  onCancel,
  onSave,
}: {
  initial: Shipment;
  isNew: boolean;
  onCancel: () => void;
  onSave: (s: Shipment, isNew: boolean) => Promise<void>;
}) {
  const [s, setS] = useState<Shipment>(initial);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Shipment>(k: K, v: Shipment[K]) => setS((p) => ({ ...p, [k]: v }));
  const setEvent = (i: number, k: keyof TrackingEvent, v: string) =>
    setS((p) => ({ ...p, events: p.events.map((e, n) => (n === i ? { ...e, [k]: v } : e)) }));
  const setPayment = (i: number, k: keyof InvoicePayment, v: string | number) =>
    setS((p) => ({ ...p, payments: p.payments.map((payment, n) => (n === i ? { ...payment, [k]: v } : payment)) }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const trimmed: Shipment = {
      ...s,
      ...Object.fromEntries(Object.entries(s).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])),
      events: s.events.map((ev) => ({ time: ev.time.trim(), title: ev.title.trim(), loc: ev.loc.trim() })),
    };
    await onSave(trimmed, isNew);
    setBusy(false);
  }

  const input = (k: keyof Shipment, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="label !text-ink-300">{label}</span>
      <input value={String(s[k] ?? '')} onChange={(e) => set(k, e.target.value as never)} className="field-dark" {...props} />
    </label>
  );

  return (
    <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form
        onSubmit={submit}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h3 className="text-xl font-semibold text-white">{isNew ? 'Create new shipment' : `Edit shipment ${s.id}`}</h3>
          <button type="button" onClick={onCancel} className="grid h-9 w-9 place-items-center rounded-lg text-ink-300 hover:bg-white/10" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-5 p-6 sm:grid-cols-2">
          {input('id', 'Tracking ID', { readOnly: true, className: 'field-dark cursor-not-allowed opacity-60 font-mono' })}
          <label className="block">
            <span className="label !text-ink-300">Shipment type *</span>
            <select required value={s.service} onChange={(e) => set('service', e.target.value)} className="field-dark [&>option]:bg-ink-900">
              <option value="" disabled>
                Select type
              </option>
              {SERVICE_OPTIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          {input('shipperName', 'Sender name *', { required: true, placeholder: 'Sender name' })}
          {input('receiverName', 'Receiver name *', { required: true, placeholder: 'Receiver name' })}
          {input('shipperEmail', 'Sender email', { type: 'email', placeholder: 'sender@example.com' })}
          {input('receiverEmail', 'Receiver email', { type: 'email', placeholder: 'receiver@example.com' })}
          {input('shipperPhone', 'Sender number', { placeholder: '+1 234 567 8900' })}
          {input('receiverPhone', 'Receiver number', { placeholder: '+1 987 654 3210' })}
          {input('origin', 'Origin *', { required: true, placeholder: 'City, Country' })}
          {input('destination', 'Destination *', { required: true, placeholder: 'City, Country' })}
          {input('weight', 'Weight (kg) *', { required: true, placeholder: '0.0' })}
          <label className="block">
            <span className="label !text-ink-300">Status *</span>
            <select required value={s.status} onChange={(e) => set('status', e.target.value)} className="field-dark [&>option]:bg-ink-900">
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABEL[st]}
                </option>
              ))}
            </select>
            <span className="mt-1.5 block text-xs text-ink-400">
              In Transit / Out for Delivery moves the package on the live map at the real speed of the shipment type. On Hold stops it where it is; switching back
              continues from that spot.
            </span>
          </label>
          {s.status === 'ON HOLD' && (
            <label className="block sm:col-span-2">
              <span className="label !text-ink-300">On hold note (shown on the map)</span>
              <input
                value={s.holdNote ?? ''}
                maxLength={300}
                onChange={(e) => set('holdNote', e.target.value)}
                placeholder="e.g. Awaiting customs clearance"
                className="field-dark"
              />
              <span className="mt-1.5 block text-xs text-ink-400">Shows in a red bubble above the package. It is removed automatically when the status changes.</span>
            </label>
          )}
          {input('shipDate', 'Ship date *', { type: 'date', required: true })}
          {input('eta', 'Expected delivery date', { type: 'date' })}
          {input('deliveryTime', 'Expected delivery time', { type: 'time' })}
          <label className="block">
            <span className="label !text-ink-300">Piece type</span>
            <select value={s.pieceType} onChange={(e) => set('pieceType', e.target.value)} className="field-dark [&>option]:bg-ink-900">
              <option value="">Select type</option>
              {PIECE_TYPES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          {input('shipperAddress', 'Sender address', { placeholder: 'Full address' })}
          {input('receiverAddress', 'Receiver address', { placeholder: 'Full address' })}
          <label className="block sm:col-span-2">
            <span className="label !text-ink-300">Package description</span>
            <textarea value={s.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder="Describe the package contents..." className="field-dark resize-y" />
          </label>

          <div className="rounded-2xl border border-white/10 bg-ink-950/50 p-5 sm:col-span-2">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h4 className="text-sm font-semibold text-signal-400">Invoice &amp; client payments</h4>
                <p className="mt-1 text-xs text-ink-400">Set the invoice total and record payments received. The client can view this on their invoice.</p>
              </div>
              <label className="block w-full sm:w-56">
                <span className="label !text-ink-300">Invoice total (USD)</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={s.invoiceTotal}
                  onChange={(e) => set('invoiceTotal', Number(e.target.value))}
                  className="field-dark"
                />
              </label>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink-200">Payments received</span>
              <button
                type="button"
                onClick={() =>
                  setS((p) => ({
                    ...p,
                    payments: [
                      ...p.payments,
                      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, date: new Date().toISOString().slice(0, 10), amount: 0, method: '', note: '' },
                    ],
                  }))
                }
                className="btn !px-3 !py-1.5 border border-signal-500/50 text-xs text-signal-400 hover:bg-signal-500/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add payment
              </button>
            </div>
            {s.payments.length === 0 ? (
              <p className="mt-3 text-xs text-ink-400">No payments have been recorded.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {s.payments.map((payment, i) => (
                  <div key={payment.id} className="relative grid gap-3 rounded-xl border border-white/10 bg-ink-900 p-3 pr-12 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="block">
                      <span className="label !text-ink-300">Date</span>
                      <input type="date" required value={payment.date} onChange={(e) => setPayment(i, 'date', e.target.value)} className="field-dark" />
                    </label>
                    <label className="block">
                      <span className="label !text-ink-300">Amount (USD)</span>
                      <input type="number" required min="0.01" step="0.01" value={payment.amount} onChange={(e) => setPayment(i, 'amount', Number(e.target.value))} className="field-dark" />
                    </label>
                    <label className="block">
                      <span className="label !text-ink-300">Payment method</span>
                      <input value={payment.method} onChange={(e) => setPayment(i, 'method', e.target.value)} placeholder="Cash, bank transfer..." className="field-dark" />
                    </label>
                    <label className="block">
                      <span className="label !text-ink-300">Note / reference</span>
                      <input value={payment.note} onChange={(e) => setPayment(i, 'note', e.target.value)} placeholder="Optional" className="field-dark" />
                    </label>
                    <button
                      type="button"
                      aria-label="Remove payment"
                      onClick={() => setS((p) => ({ ...p, payments: p.payments.filter((_, n) => n !== i) }))}
                      className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-red-400 hover:bg-red-500/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-950/50 p-5 sm:col-span-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-signal-400">Timeline events</span>
              <button
                type="button"
                onClick={() => setS((p) => ({ ...p, events: [...p.events, { time: '', title: '', loc: '' }] }))}
                className="btn !px-3 !py-1.5 border border-signal-500/50 text-xs text-signal-400 hover:bg-signal-500/10"
              >
                <Plus className="h-3.5 w-3.5" /> Add event
              </button>
            </div>
            <p className="mt-1 text-xs text-ink-400">Newest event first — it shows as the latest update on the tracking page.</p>
            <div className="mt-4 space-y-3">
              <AnimatePresence initial={false}>
                {s.events.map((ev, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="relative grid gap-2 rounded-xl border border-white/10 bg-ink-900 p-3 pr-12 sm:grid-cols-2"
                  >
                    <input required value={ev.time} onChange={(e) => setEvent(i, 'time', e.target.value)} placeholder="Time (e.g. Today, 10:45 AM)" className="field-dark" />
                    <input required value={ev.title} onChange={(e) => setEvent(i, 'title', e.target.value)} placeholder="Event title (e.g. Out for Delivery)" className="field-dark" />
                    <input required value={ev.loc} onChange={(e) => setEvent(i, 'loc', e.target.value)} placeholder="Location details (e.g. London, UK)" className="field-dark sm:col-span-2" />
                    <button
                      type="button"
                      aria-label="Remove event"
                      onClick={() => setS((p) => ({ ...p, events: p.events.filter((_, n) => n !== i) }))}
                      className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-red-400 hover:bg-red-500/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-white/10 px-6 py-5">
          <button type="button" onClick={onCancel} className="btn border border-white/15 text-ink-200 hover:bg-white/5">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {isNew ? 'Save & create shipment' : 'Save changes'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
