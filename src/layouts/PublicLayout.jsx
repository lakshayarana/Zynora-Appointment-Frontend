import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { Menu, X, House, LayoutGrid, Tag, Info, Mail, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo.jsx';

// each link has its own tile colour, taken from the ZYNORA logo
const links = [['Home', '/', House, '#1668e3', '#0b429c'], ['Features', '/features', LayoutGrid, '#dd2a20', '#98140d'], ['Pricing', '/pricing', Tag, '#e08600', '#a55900'], ['About', '/about', Info, '#12993f', '#08662a'], ['Contact', '/contact', Mail, '#6540d6', '#40239a']];
const Tile = ({ Icon, main, side }) => <span className="nav-tile" style={{ '--b': main, '--side': side }}><Icon size={14} strokeWidth={2.4} /></span>;

const footer = [
  ['Product', [['Features', '/features'], ['Pricing', '/pricing']]],
  ['Company', [['About', '/about'], ['Contact', '/contact'], ['Privacy', '/privacy'], ['Terms', '/terms']]],
  ['Account', [['Log in', '/login'], ['Create account', '/register'], ['Reset password', '/forgot-password']]],
];

export default function PublicLayout() {
  const { pathname } = useLocation(), how = useNavigationType();
  useEffect(() => { if (how !== 'POP') window.scrollTo(0, 0); }, [pathname]); // eslint-disable-line -- new page starts at the top; Back keeps its place
  const [open, setOpen] = useState(false);
  const nav = useRef(null), line = useRef(null), [pill, setPill] = useState(null);
  // slide the highlight under the current page's link
  useLayoutEffect(() => {
    const place = () => { const on = nav.current?.querySelector('.active'); setPill(on?.offsetWidth ? { left: on.offsetLeft, width: on.offsetWidth } : null); };
    place();
    const ro = new ResizeObserver(place); ro.observe(nav.current); // late fonts and window size
    return () => ro.disconnect();
  }, [pathname]);
  // rainbow line shows how far down the page you are
  useEffect(() => {
    const draw = () => { const d = document.documentElement, max = d.scrollHeight - d.clientHeight; line.current.style.clipPath = `inset(0 ${100 - (max > 0 ? Math.min(1, window.scrollY / max) : 0) * 100}% 0 0)`; };
    draw(); window.addEventListener('scroll', draw, { passive: true });
    const ro = new ResizeObserver(draw); ro.observe(document.body);
    return () => { window.removeEventListener('scroll', draw); ro.disconnect(); };
  }, []);
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="fixed inset-x-0 top-0 z-40 bg-white shadow-[0_10px_30px_-18px_rgba(140,10,60,.45)]">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2.5">
          <Link to="/" aria-label="ZYNORA APPOINTMENT home" className="py-1"><Logo size={24} /></Link>
          <nav ref={nav} aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 gap-1 lg:flex">
            {pill && <span aria-hidden="true" className="nav-pill" style={pill} />}
            {links.map(([l, h, Icon, main, side]) => <NavLink key={l} to={h} end={h === '/'} className="nav-link"><Tile {...{ Icon, main, side }} />{l}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-1 lg:flex">
            <Link to="/login" className="rounded-full px-3.5 py-2 text-[13px] font-medium text-ink transition hover:bg-raised">Log in</Link>
            <Link to="/register" className="btn btn-primary nav-cta !px-4 !py-2.5 !text-[13px]">Get started free <ArrowRight size={15} /></Link>
          </div>
          <button className="grid h-10 w-10 place-items-center lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {open && (
          <div className="flex flex-col gap-1 border-t border-hairline px-4 pb-4 pt-2 lg:hidden">
            {links.map(([l, h, Icon, main, side]) => <NavLink key={l} to={h} end={h === '/'} onClick={() => setOpen(false)} className="nav-link nav-link-row"><Tile {...{ Icon, main, side }} />{l}</NavLink>)}
            <div className="mt-1 grid grid-cols-2 gap-2"><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/register" className="btn btn-primary">Get started</Link></div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-[3px] translate-y-full bg-raised"><div ref={line} className="nav-line h-full" /></div>
      </header>
      <Outlet />
      <footer className="relative z-10 border-t border-hairline bg-white"><div className="mx-auto max-w-7xl px-5">
        <div className="grid gap-12 py-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20 lg:py-9">
          <div>
            <Link to="/" aria-label="ZYNORA APPOINTMENT home" className="inline-block"><Logo size={34} /></Link>
            <p className="mt-5 max-w-md text-base lg:mt-4 leading-7 text-muted">Appointment booking without the back and forth. Share one link, let clients pick a time that suits them, and keep every meeting in one place.</p>
            <div className="mt-6 lg:mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link to="/register" className="btn btn-primary">Create my booking page <ArrowRight size={16} /></Link>
              <span className="text-sm text-muted">Free starter plan. No card needed.</span>
            </div>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {footer.map(([title, items]) => (
              <div key={title}>
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <ul className="mt-3">{items.map(([l, h]) => <li key={h}><Link to={h} className="inline-block py-1.5 text-sm text-muted transition hover:text-brand">{l}</Link></li>)}</ul>
              </div>))}
          </nav>
        </div>
        <div className="flex flex-col gap-2 border-t border-hairline py-6 lg:py-4 text-sm text-muted md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} ZYNORA APPOINTMENT Technology Private Limited</p>
          <p>Your clients never need an account to book.</p>
        </div>
      </div></footer>
    </div>
  );
}
