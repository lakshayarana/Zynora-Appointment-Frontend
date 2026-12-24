import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { features } from './Home.jsx';
import PricingSection from '../components/PricingSection.jsx';
import Faq from '../components/Faq.jsx';
import api from '../services/api.js';
import Tilt from '../components/Tilt.jsx';

const TileWorld = lazy(() => import('../three/TileWorld.jsx'));
const Backdrop = () => <Suspense fallback={null}><TileWorld form="tunnel" /></Suspense>;

const Page = ({ title, intro, children }) => (
  <>
  <Backdrop />
  <main className="relative z-10 mx-auto min-h-svh max-w-4xl px-5 pb-24 pt-36">
    <h1 className="haze w-fit text-5xl leading-[1] md:text-7xl">{title}</h1>
    {intro && <p className="haze w-fit mt-6 max-w-2xl text-lg text-muted">{intro}</p>}
    <div className="mt-10 space-y-6">{children}</div>
  </main>
  </>
);

export function Features() {
  return (
    <Page title="Features" intro="Everything you need to let people book time with you.">
      <div className="grid gap-6 md:grid-cols-2">{features.map(([Icon, t, d]) => (
        <Tilt max={7} key={t} className="card p-7"><Icon size={22} className="pop-sm text-brand" /><h3 className="pop-sm mt-4 text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-muted">{d}</p></Tilt>))}</div>
      <Link to="/register" className="btn btn-primary">Start for free</Link>
    </Page>
  );
}
export const Pricing = () => <><Backdrop /><main className="relative z-10 pt-8"><PricingSection as="h1" /><Faq /></main></>;

export function About() {
  return (
    <Page title="About ZYNORA APPOINTMENT" intro="ZYNORA APPOINTMENT Technology Private Limited builds simple, dependable software for small teams and independent professionals.">
      <p className="text-muted">ZYNORA APPOINTMENT removes the back-and-forth of finding a time to meet. You set your availability once, share a link, and customers pick a slot that works for them in their own timezone.</p>
      <p className="text-muted">We focus on reliability first: no double bookings, clear confirmations and reminders, and a calendar you stay in control of.</p>
    </Page>
  );
}

export function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/contact', f); setSent(true); } catch (err) { toast.error(err.userMessage); } finally { setBusy(false); }
  };
  return (
    <Page title="Contact us" intro="Questions, feedback or support? Send us a message.">
      {sent ? <p className="card p-6 text-success">Thanks! We will get back to you soon.</p> : (
        <form onSubmit={submit} className="card max-w-xl space-y-4 p-6">
          <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden value={f.website} onChange={set('website')} />
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Name</span><input required maxLength={80} className="input" value={f.name} onChange={set('name')} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Email</span><input required type="email" className="input" value={f.email} onChange={set('email')} /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium">Message</span><textarea required minLength={10} maxLength={3000} rows={5} className="input" value={f.message} onChange={set('message')} /></label>
          <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? 'Sending…' : 'Send message'}</button>
        </form>)}
    </Page>
  );
}

const Notice = () => <p className="rounded-xl bg-z-yellow/15 p-4 text-sm">This is a general template for ZYNORA APPOINTMENT Technology Private Limited. Have it reviewed by qualified legal counsel and adapt it to your jurisdiction before launch.</p>;
const H = ({ children }) => <h2 className="pt-2 text-xl font-bold">{children}</h2>;

export function Privacy() {
  return (
    <Page title="Privacy Policy" intro="How ZYNORA APPOINTMENT handles your information.">
      <Notice />
      <H>Information we collect</H><p className="text-muted">Account details (name, email, username), scheduling settings, and booking details that invitees provide (name, email, phone, answers to your questions). If you connect Google Calendar we store encrypted access tokens and read your calendar events only to check availability and to create events for your bookings.</p>
      <H>How we use it</H><p className="text-muted">To operate the service: showing your booking page, preventing double bookings, sending confirmations and reminders, and supporting your account. We do not sell personal data.</p>
      <H>Retention and your rights</H><p className="text-muted">You may request access, correction or deletion of your data by contacting us. Hosts are responsible for how they use their invitees' information.</p>
      <H>Security</H><p className="text-muted">Passwords are hashed, sessions use secure cookies, and third-party tokens are encrypted at rest.</p>
      <H>Contact</H><p className="text-muted">Use the <Link className="text-brand" to="/contact">contact page</Link>.</p>
    </Page>
  );
}

export function Terms() {
  return (
    <Page title="Terms & Conditions" intro="The rules for using ZYNORA APPOINTMENT.">
      <Notice />
      <H>Using the service</H><p className="text-muted">You must provide accurate information, keep your credentials secure, and use the service lawfully. You are responsible for activity under your account.</p>
      <H>Bookings</H><p className="text-muted">Hosts are responsible for the availability they publish and for honouring confirmed bookings. ZYNORA APPOINTMENT provides the scheduling tool and is not a party to appointments between hosts and invitees.</p>
      <H>Plans and payments</H><p className="text-muted">Paid plans, when offered, are billed through our payment provider and may be cancelled at any time according to the plan terms shown at checkout.</p>
      <H>Acceptable use</H><p className="text-muted">No spam, abuse, or attempts to disrupt or gain unauthorised access to the service. We may suspend accounts that violate these terms.</p>
      <H>Liability</H><p className="text-muted">The service is provided "as is" to the extent permitted by law.</p>
    </Page>
  );
}
