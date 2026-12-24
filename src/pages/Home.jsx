import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyMotion, domAnimation, m, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { CalendarCheck, Clock, Globe, Link2, Bell, Users, ArrowRight, Check, Video, MapPin, Mail, Sun, Moon } from 'lucide-react';
import PricingSection from '../components/PricingSection.jsx';
import Faq from '../components/Faq.jsx';
import Tilt from '../components/Tilt.jsx';
import BookingDock, { PRESETS } from '../components/BookingDock.jsx';
import useGlideScroll from '../hooks/useGlideScroll.js';
import { world, CITIES, cityTime, showCity } from '../three/world.js';

const TileWorld = lazy(() => import('../three/TileWorld.jsx'));

export const features = [
  [Link2, 'Your own booking page', 'A personal page at your own link. Clients pick a time, no account needed.'],
  [Clock, 'Smart availability', 'Weekly hours, days off, buffers and notice rules, set once and always respected.'],
  [Globe, 'Every timezone', 'Stored precisely and shown to each guest in their own local time.'],
  [CalendarCheck, 'Never double booked', 'Every slot is checked again at the moment someone confirms.'],
  [Bell, 'Reminders that work', 'Branded confirmations and reminders, sent automatically for you.'],
  [Users, 'Contacts built in', 'Every booking adds to a private history of your clients.'],
];
const EASE = [0.2, 0.7, 0.2, 1];
const rise = (i = 0) => ({
  initial: { opacity: 0, y: 60, rotateX: -24 },
  whileInView: { opacity: 1, y: 0, rotateX: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.8, delay: i * 0.08, ease: EASE },
  style: { transformPerspective: 1000 },
});

function Hero() {
  const [v, setV] = useState({ title: 'Discovery call', day: 1, ...PRESETS[0][2] });
  const [booked, setBooked] = useState(false);
  const book = (on) => { setBooked(on); world.booked = on; if (!on) world.pulse++; };
  useEffect(() => () => { world.booked = false; }, []);
  return (
    <section data-form="wave" className="relative flex min-h-svh flex-col items-center px-4 pb-6 pt-28 text-center md:pt-32">
      <div className={`transition duration-500 ${booked ? 'pointer-events-none -translate-y-4 opacity-0' : ''}`} inert={booked}>
        <h1 className="mx-auto max-w-4xl text-[2.9rem] leading-[1] sm:text-7xl lg:text-[5.5rem]">Share a link.<br />Get booked.</h1>
        <p className="mx-auto mt-6 max-w-lg text-lg leading-7 text-muted">Clients pick a time that suits them, in their own timezone, and you both get a confirmation.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {PRESETS.map(([t, d, set]) => (
            <button key={t} onClick={() => { world.pulse++; setV({ ...v, title: t, ...set }); }} aria-pressed={v.title === t}
              className={`dock px-4 py-2.5 text-left transition hover:border-[#f0a9c2] max-sm:hidden ${v.title === t ? '!border-brand/50' : ''}`}>
              <b className="block text-sm font-semibold">{t}</b><span className="text-[13px] text-muted">{d}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-auto flex w-full justify-center pt-10"><BookingDock value={v} onChange={setV} booked={booked} onBook={book} /></div>
    </section>
  );
}

// live times; the 3D globe turns to the highlighted city
function Zones() {
  const [, refresh] = useState(0);
  useEffect(() => {
    const again = () => refresh((n) => n + 1), id = setInterval(again, 15000);
    window.addEventListener('zynora:city', again);
    return () => { clearInterval(id); window.removeEventListener('zynora:city', again); };
  }, []);
  const now = new Date();
  return CITIES.map((c, i) => {
    const time = cityTime(c, now), hour = +time.slice(0, 2), on = world.city === i, Icon = hour >= 6 && hour < 18 ? Sun : Moon;
    const day = now.toLocaleDateString('en-GB', { weekday: 'long', timeZone: c.zone });
    const hold = (h) => () => { world.cityHeld = h; if (h) showCity(i); };
    return (
      <li key={c.name}>
        <button aria-pressed={on} onClick={() => showCity(i)} onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)}
          className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-500 ${on ? 'bg-brand/10' : ''}`}>
          <Icon size={16} className={on ? 'text-brand' : 'text-muted'} aria-label={Icon === Sun ? 'Daytime' : 'Night'} />
          <span className="flex-1 font-medium">{c.name}<span className="ml-2 text-muted">{day}</span></span>
          <b className={`text-base font-semibold tabular-nums ${on ? 'text-brand' : ''}`}>{time}</b>
        </button>
      </li>
    );
  });
}
const Row = ({ a, b, on }) => <li className="flex justify-between gap-6 px-4 py-3"><span>{a}</span><span className={on ? 'text-brand' : 'text-muted'}>{b}</span></li>;

const story = [
  ['calendar', 'They only see your open days.', 'Set your week once. Days off, holidays and fully booked days simply never show up.',
    <><Row a="Monday to Friday" b="Open" on /><Row a="Saturday" b="Closed" /><Row a="Sunday" b="Closed" /></>],
  ['clock', 'Your hours stay yours.', 'Add breathing room between meetings and stop last-minute bookings before they happen.',
    <><Row a="Working hours" b="09:00 to 17:00" on /><Row a="Gap between meetings" b="15 min" on /><Row a="Minimum notice" b="4 hours" on /></>],
  ['globe', 'One moment, every timezone.', 'You see your time, they see theirs. Nobody has to work out the difference.', <Zones />],
  ['check', 'Confirmed for both of you.', 'The slot is checked again as they press the button, so two people can never take the same time.',
    <><Row a="Confirmation email" b="Sent" on /><Row a="Reminder" b="Scheduled" on /><Row a="Reschedule link" b="Included" on /></>],
];

function Story() {
  return story.map(([form, title, text, rows]) => (
    <section key={form} data-form={form} className="mx-auto flex min-h-svh max-w-7xl items-end px-5 pb-10 pt-[46svh] lg:items-center lg:py-24">
      <m.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.35 }} transition={{ duration: 0.8, ease: EASE }} className="w-full max-w-lg">
        <h2 className="text-4xl leading-[1.02] sm:text-5xl lg:text-6xl">{title}</h2>
        <p className="mt-4 max-w-md text-base leading-7 text-muted lg:mt-6 lg:text-lg">{text}</p>
        <ul className="dock mt-6 max-w-sm divide-y overflow-hidden divide-hairline text-sm lg:mt-8">{rows}</ul>
      </m.div>
    </section>
  ));
}

const Heading = ({ children, sub }) => (
  <m.div {...rise()} className="haze mb-12 w-fit max-w-2xl">
    <h2 className="text-4xl leading-[1.02] md:text-6xl">{children}</h2>
    {sub && <p className="mt-5 max-w-xl text-lg text-muted">{sub}</p>}
  </m.div>
);

const reminders = [[Mail, 'Booking confirmed', 'Straight away'], [Bell, 'Reminder', 'The day before'], [Bell, 'Reminder', 'One hour before']];
function Features() {
  const cell = (i, span, extra) => {
    const [Icon, t, d] = features[i];
    return (
      <m.div key={t} {...rise(i % 3)} className={span}>
        <Tilt max={7} className="card flex h-full flex-col p-7">
          <Icon size={22} className="pop-sm text-brand" />
          <h3 className="pop-sm mt-5 text-xl font-semibold tracking-tight">{t}</h3>
          <p className="mt-2 max-w-sm leading-7 text-muted">{d}</p>
          {extra}
        </Tilt>
      </m.div>
    );
  };
  return (
    <section id="features" className="mx-auto max-w-7xl px-5 py-28">
      <Heading sub="Everything you need to take bookings, and nothing you don't.">Runs quietly while you work.</Heading>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {cell(0, 'lg:col-span-4', <p className="pop dock mt-auto flex w-fit max-w-full items-center gap-3 px-4 py-3 text-sm max-lg:mt-6"><Link2 size={16} className="shrink-0 text-muted" /><span className="truncate">zynora.app/<b className="font-semibold text-brand">your-name</b></span></p>)}
        {cell(1, 'lg:col-span-2', <div className="pop-sm mt-6 flex h-24 items-end gap-2" aria-hidden="true">{[70, 92, 64, 100, 48, 0, 0].map((h, i) => <span key={i} className={`flex-1 rounded-md ${h ? 'bg-brand' : 'bg-raised'}`} style={{ height: `${h || 12}%`, opacity: h ? 0.35 + h / 160 : 1 }} />)}</div>)}
        {cell(2, 'lg:col-span-2')}
        {cell(3, 'lg:col-span-2')}
        {cell(5, 'lg:col-span-2')}
        {cell(4, 'md:col-span-2 lg:col-span-6', <ul className="pop-sm mt-6 grid gap-2 sm:grid-cols-3">{reminders.map(([I, a, b], i) => <li key={i} className="dock flex items-center gap-3 px-4 py-3 text-sm"><I size={16} className="text-brand" /><span><b className="block font-semibold">{a}</b><span className="text-muted">{b}</span></span></li>)}</ul>)}
      </div>
    </section>
  );
}

const steps = [['Create an event', 'Choose a length, a place and the questions you need.'], ['Set your hours', 'Decide exactly when people can book you.'], ['Share your link', 'Clients pick a time. You both get a confirmation.']];
// scroll-linked: the booking page lies back in 3D and stands up as you arrive
function Showcase() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start 10%'] });
  const rotateX = useTransform(p, [0, 1], [38, 0]), rotateY = useTransform(p, [0, 1], [-22, 0]), y = useTransform(p, [0, 1], [120, 0]);
  return (
    <section ref={ref} id="how" className="mx-auto max-w-7xl px-5 py-28">
      <Heading>Three steps, then it fills itself.</Heading>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:items-center">
        <ol className="card space-y-7 p-6">
          {steps.map(([t, d], i) => <li key={t} className="flex gap-4"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold tabular-nums">{i + 1}</span><div><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1 leading-7 text-muted">{d}</p></div></li>)}
        </ol>
        <div style={{ perspective: 1500 }}>
          <m.div style={reduce ? {} : { rotateX, rotateY, y }} className="card overflow-hidden" role="img" aria-label="Example booking page: a host, a month calendar and a list of open times">
            <p className="border-b border-hairline px-5 py-3 text-[13px] text-muted">zynora.app/aisha</p>
            <div className="grid gap-7 p-6 sm:grid-cols-[1fr_150px] xl:grid-cols-[190px_1fr_150px]">
              <div className="max-xl:hidden">
                <p className="text-lg font-semibold">Aisha Kapoor</p>
                <p className="text-sm text-muted">Wellness coach</p>
                {[[Video, 'Discovery call', '30 min'], [MapPin, 'Private session', '60 min']].map(([I, t, d], i) => (
                  <div key={t} className={`mt-3 flex items-center gap-3 rounded-xl border p-3 text-sm ${i ? 'border-hairline' : 'border-brand/50 bg-brand/10'}`}><I size={16} className="text-brand" /><span><b className="block font-semibold">{t}</b><span className="text-xs text-muted">{d}</span></span></div>
                ))}
              </div>
              <div>
                <p className="mb-3 font-semibold">October</p>
                <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium">
                  {Array.from({ length: 35 }, (_, i) => {
                    const d = i - 3, off = d < 1 || d > 31, open = !off && i % 7 > 0 && i % 7 < 6 && d % 5;
                    return <span key={i} className={`grid h-9 place-items-center rounded-lg ${off ? '' : d === 14 ? 'bg-brand' : open ? 'bg-raised text-ink' : 'text-slate-400'}`}>{off ? '' : d}</span>;
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <p className="mb-3 font-semibold">14 October</p>
                {['09:00', '10:30', '12:00', '15:30', '17:00'].map((t, i) => <div key={t} className={`rounded-lg border py-2 text-center text-sm font-medium tabular-nums ${i === 1 ? 'border-brand bg-brand' : 'border-hairline bg-raised'}`}>{t}</div>)}
              </div>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section data-form="logo" className="mx-auto flex min-h-svh max-w-7xl items-end px-5 pb-16 pt-[46svh] lg:items-center lg:py-24">
      <m.div {...rise()} className="max-w-xl">
        <h2 className="text-5xl leading-[1] lg:text-7xl">Your time, back in place.</h2>
        <p className="mt-6 max-w-md text-lg leading-7 text-muted">Create your booking page in about two minutes. The starter plan is free.</p>
        <Link to="/register" className="btn btn-primary mt-8 !px-6 !py-3.5 !text-base">Create my booking page <ArrowRight size={18} /></Link>
        <p className="mt-4 flex items-center gap-2 text-sm text-muted"><Check size={15} className="text-brand" /> No card needed</p>
      </m.div>
    </section>
  );
}

export default function Home() {
  useGlideScroll();
  return (
    <LazyMotion features={domAnimation} strict>
      <Suspense fallback={null}><TileWorld /></Suspense>
      <main className="relative z-10 overflow-x-clip">
        <Hero />
        <Story />
        <div data-form="tunnel">
          <Features />
          <Showcase />
          <div><PricingSection /></div>
          <div><Faq /></div>
        </div>
        <Cta />
      </main>
    </LazyMotion>
  );
}
