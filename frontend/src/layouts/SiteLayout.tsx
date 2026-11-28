import { Link, NavLink, Outlet } from "react-router-dom";
import { HeartHandshake, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/useAuth";
import { Button } from "../components/ui";

const nav = [
  ["/about", "About"], ["/services", "Care services"], ["/how-it-works", "How it works"],
  ["/pricing", "Pricing"], ["/faq", "FAQs"], ["/contact", "Contact"],
];

export function SiteLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 text-ink">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-white"><HeartHandshake size={22} /></span>
            <span className="text-lg font-bold tracking-tight">startocare<span className="text-coral">.</span></span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `text-sm font-medium transition hover:text-forest ${isActive ? "text-forest" : "text-muted"}`}>{label}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            {user ? <Link to="/app"><Button>Go to dashboard</Button></Link> : <><Link to="/login" className="px-3 py-2 text-sm font-semibold text-ink">Log in</Link><Link to="/register"><Button>Create account</Button></Link></>}
          </div>
          <button aria-label="Toggle navigation" className="rounded-xl p-2 text-ink lg:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && <div className="border-t border-line bg-white px-5 py-4 lg:hidden">
          <nav className="grid gap-1">{nav.map(([to, label]) => <Link key={to} onClick={() => setOpen(false)} to={to} className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-canvas">{label}</Link>)}</nav>
          <div className="mt-3 flex gap-2">{user ? <Link to="/app"><Button>Dashboard</Button></Link> : <><Link to="/login"><Button variant="secondary">Log in</Button></Link><Link to="/register"><Button>Create account</Button></Link></>}</div>
        </div>}
      </header>
      <main><Outlet /></main>
      <footer className="mt-16 border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-2 text-sm font-bold text-ink"><HeartHandshake size={19} className="text-forest" /> startocare<span className="-ml-2 text-coral">.</span></div>
          <p className="text-sm text-muted">Care, with a little more comfort.</p>
          <p className="text-xs text-muted">© {new Date().getFullYear()} StartoCare</p>
        </div>
      </footer>
    </div>
  );
}
