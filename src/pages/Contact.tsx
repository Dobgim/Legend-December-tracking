import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Send, XCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PageHero } from '../components/PageHero';
import { Reveal, Stagger, StaggerItem } from '../components/motion';
import { CONTACT } from '../lib/config';
import { sendContactMessage } from '../lib/email';

const CARDS = [
  { icon: MapPin, t: 'Global Headquarters', lines: ['123 Cargo Avenue, Global Port District', 'New York, NY 10001, USA'] },
  { icon: MessageCircle, t: 'Live Chat', lines: ['Chat with our team using the bubble', 'at the bottom right of any page'] },
  { icon: Mail, t: 'Email Us', lines: [CONTACT.email, 'Replies within 2 business hours'] },
  { icon: Clock, t: 'Working Hours', lines: ['Monday – Saturday: 8:00 AM – 8:00 PM', 'Sunday: Emergency dispatch only'] },
];

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'fail'>('idle');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    const ok = await sendContactMessage(form);
    setStatus(ok ? 'ok' : 'fail');
    if (ok) form.reset();
  }

  return (
    <>
      <PageHero
        crumb="Contact"
        image="/images/hero-air-cargo.webp"
        title={
          <>
            Let&apos;s move <span className="text-signal-500">your cargo.</span>
          </>
        }
        subtitle="We're here to help. Reach out for quotes, support, or general inquiries."
      />

      <section className="bg-sand-50 py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <Reveal>
              <span className="eyebrow">Get in touch</span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Our global team is ready 24/7</h2>
              <p className="mt-4 text-ink-500">Whether you need a custom quote for specialized cargo, or just have a question about our services, we're ready to assist.</p>
            </Reveal>
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {CARDS.map((c) => (
                <StaggerItem key={c.t}>
                  <div className="group h-full rounded-2xl border border-sand-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-signal-500/10 text-signal-600 transition group-hover:bg-signal-500 group-hover:text-white">
                      <c.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-semibold">{c.t}</h3>
                    {c.lines.map((l) => (
                      <p key={l} className="mt-1 break-words text-sm text-ink-500">
                        {l}
                      </p>
                    ))}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Reveal delay={0.15}>
            <form onSubmit={onSubmit} className="relative overflow-hidden rounded-[2rem] bg-ink-950 p-7 shadow-2xl sm:p-10">
              <img src="/images/world-map.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-[0.07] grayscale" />
              <div className="relative">
                <h3 className="text-2xl font-bold text-white">Send a message</h3>
                <p className="mt-1 text-sm text-ink-300">We usually respond within a few hours.</p>
                <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="First name" name="first_name" placeholder="John" required />
                  <Field label="Last name" name="last_name" placeholder="Doe" required />
                  <Field label="Email address" name="email" type="email" placeholder="john@example.com" required />
                  <Field label="Phone number" name="phone" type="tel" placeholder="+1 (555) 000-0000" />
                </div>
                <label className="mt-5 block">
                  <span className="label !text-ink-300">Subject / inquiry type</span>
                  <select name="inquiry_type" required defaultValue="" className="field-dark [&>option]:bg-ink-900">
                    <option value="" disabled>
                      Select an option...
                    </option>
                    <option value="quote">Request a Free Quote</option>
                    <option value="tracking">Tracking Issue / Inquiry</option>
                    <option value="partnership">Partnership Opportunities</option>
                    <option value="general">General Information</option>
                  </select>
                </label>
                <label className="mt-5 block">
                  <span className="label !text-ink-300">Message details</span>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    placeholder="How can we help? For quotes, include weight, dimensions, origin, and destination."
                    className="field-dark resize-y"
                  />
                </label>

                <button type="submit" disabled={status === 'sending'} className="btn-primary mt-7 w-full sm:w-auto">
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      Send message <Send className="h-4 w-4" />
                    </>
                  )}
                </button>

                <AnimatePresence>
                  {(status === 'ok' || status === 'fail') && (
                    <motion.p
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`mt-5 flex items-center gap-2 text-sm ${status === 'ok' ? 'text-green-400' : 'text-red-400'}`}
                    >
                      {status === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {status === 'ok' ? 'Message sent! Our team will contact you shortly.' : 'Failed to send. Please try again.'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      <section className="bg-sand-50 pb-24">
        <div className="container-x">
          <Reveal>
            <div className="relative h-[420px] overflow-hidden rounded-[2rem] ring-1 ring-sand-200">
              <iframe
                title="Prestige Cargo Logistics headquarters location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3023.0731395507985!2d-74.00020568459267!3d40.74844797932805!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a3f71c5cf1%3A0x2a78e5535c590aee!2sNew%20York%2C%20NY%2010001!5e0!3m2!1sen!2sus!4v1700000000000"
                className="h-full w-full border-0 grayscale-[40%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-ink-950/90 p-4 text-white backdrop-blur">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-signal-500">
                  <MapPin className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">Prestige Cargo Logistics HQ</span>
                  <span className="text-sm text-ink-300">{CONTACT.addressShort}</span>
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label !text-ink-300">{label}</span>
      <input {...props} className="field-dark" />
    </label>
  );
}
