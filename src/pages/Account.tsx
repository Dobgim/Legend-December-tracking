import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CheckCircle2, Loader2, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { getCustomerSession, loginCustomer, logoutCustomer, registerCustomer, type CustomerUser } from '../lib/db';

type Mode = 'signup' | 'login';

export default function Account() {
  const [mode, setMode] = useState<Mode>('signup');
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    getCustomerSession()
      .then((session) => {
        if (active) setUser(session);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const email = String(form.get('email') || '');
      const password = String(form.get('password') || '');
      const customer =
        mode === 'signup'
          ? await registerCustomer(String(form.get('fullName') || ''), email, password)
          : await loginCustomer(email, password);
      setUser(customer);
      setNotice(mode === 'signup' ? 'Your account has been created.' : 'You are signed in.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function onLogout() {
    setBusy(true);
    setError('');
    try {
      await logoutCustomer();
      setUser(null);
      setNotice('You have been signed out.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHero
        crumb="Customer account"
        image="/images/hero-warehouse.webp"
        title={
          <>
            Your shipments, <span className="text-signal-500">in reach.</span>
          </>
        }
        subtitle="Create an account to get started, or sign in to your existing account."
      />

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x mx-auto max-w-xl">
          <div className="rounded-3xl border border-sand-200 bg-white p-7 shadow-lg sm:p-10">
            {loading ? (
              <p className="flex items-center justify-center gap-2 py-12 text-sm text-ink-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Checking your account...
              </p>
            ) : user ? (
              <div className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-green-500/10 text-green-600">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <h1 className="mt-5 text-2xl font-bold">Welcome, {user.fullName}</h1>
                <p className="mt-2 text-sm text-ink-500">{user.email}</p>
                {notice && <p className="mt-4 text-sm text-green-600" role="status">{notice}</p>}
                {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
                <Link to="/track" className="btn-primary mt-7">Track a shipment</Link>
                <button type="button" onClick={onLogout} disabled={busy} className="btn-dark mt-3 w-full">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-signal-500/10 text-signal-600">
                    <UserRound className="h-7 w-7" />
                  </span>
                  <h1 className="mt-5 text-2xl font-bold">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
                  <p className="mt-2 text-sm text-ink-500">
                    {mode === 'signup' ? 'Sign up with your name, email, and a password.' : 'Sign in to your customer account.'}
                  </p>
                </div>

                <div className="mt-7 grid grid-cols-2 rounded-xl bg-sand-100 p-1">
                  {(['signup', 'login'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={mode === option}
                      onClick={() => {
                        setMode(option);
                        setError('');
                        setNotice('');
                      }}
                      className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === option ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'}`}
                    >
                      {option === 'signup' ? 'Sign up' : 'Sign in'}
                    </button>
                  ))}
                </div>

                <form onSubmit={onSubmit} className="mt-6 space-y-5">
                  {mode === 'signup' && (
                    <Field label="Full name">
                      <input name="fullName" type="text" required maxLength={120} autoComplete="name" className="field" placeholder="Your name" />
                    </Field>
                  )}
                  <Field label="Email address">
                    <input name="email" type="email" required maxLength={254} autoComplete="email" className="field" placeholder="you@example.com" />
                  </Field>
                  <Field label="Password">
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={10}
                      maxLength={200}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      className="field"
                      placeholder={mode === 'signup' ? 'At least 10 characters' : 'Your password'}
                    />
                  </Field>
                  {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
                  {notice && <p className="text-sm text-green-600" role="status">{notice}</p>}
                  <button type="submit" disabled={busy} className="btn-primary w-full">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                    {busy ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Sign in'}
                  </button>
                </form>

                {mode === 'signup' && (
                  <p className="mt-5 text-center text-xs leading-relaxed text-ink-400">
                    Passwords are securely hashed before storage. We never store your password in plain text.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
