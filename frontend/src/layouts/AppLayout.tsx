import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  Activity, ArrowLeft, CalendarDays, ClipboardList, HeartHandshake, LayoutDashboard, Menu,
  LogOut, MapPin, Settings2, ShieldCheck, UserRound, Users,
} from "lucide-react";
import { useAuth } from "../contexts/useAuth";
import { Button } from "../components/ui";
import toast from "react-hot-toast";
import type { Role } from "../types/api";

const links: { to: string; label: string; icon: typeof LayoutDashboard; roles: Role[] }[] = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, roles: ["FAMILY", "COMPANION", "ADMIN"] },
  { to: "/app/bookings", label: "Bookings", icon: CalendarDays, roles: ["FAMILY", "ADMIN"] },
  { to: "/app/bookings/new", label: "New booking", icon: ClipboardList, roles: ["FAMILY"] },
  { to: "/app/requests", label: "Requests", icon: Activity, roles: ["COMPANION"] },
  { to: "/app/profile", label: "My profile", icon: UserRound, roles: ["FAMILY", "COMPANION", "ADMIN"] },
  { to: "/app/companion", label: "Companion setup", icon: MapPin, roles: ["COMPANION"] },
  { to: "/app/admin/companions", label: "Companion review", icon: ShieldCheck, roles: ["ADMIN"] },
  { to: "/app/admin/pricing", label: "Travel pricing", icon: Settings2, roles: ["ADMIN"] },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const signOut = () => { logout(); toast.success("You’re signed out."); navigate("/"); };
  return (
    <div className="min-h-screen bg-canvas md:flex">
      <aside className="hidden w-[260px] shrink-0 border-r border-line bg-white md:flex md:flex-col">
        <Link to="/" className="flex h-[76px] items-center gap-2.5 border-b border-line px-6 text-lg font-bold text-ink">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-white"><HeartHandshake size={21} /></span> startocare<span className="-ml-2 text-coral">.</span>
        </Link>
        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted">Workspace</p>
          <nav className="space-y-1">
            {links.filter((link) => link.roles.includes(user.role)).map(({ to, label, icon: Icon }) => (
              <NavLink end={to === "/app"} key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? "bg-mint text-forest" : "text-muted hover:bg-canvas hover:text-ink"}`}>
                <Icon size={18} />{label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t border-line p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-canvas p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dcefe7] font-bold text-forest">{user.fullName.slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{user.fullName}</p><p className="text-xs text-muted">{user.role.toLowerCase()}</p></div>
          </div>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted hover:bg-rose-50 hover:text-rose-700"><LogOut size={17} />Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-line bg-white/90 px-5 backdrop-blur-xl md:px-8">
          <Link to="/" className="flex items-center gap-2 font-bold text-ink md:hidden"><HeartHandshake className="text-forest" size={22} />startocare</Link>
          <div className="hidden items-center gap-2 text-sm text-muted md:flex"><Link to="/" className="inline-flex items-center gap-2 hover:text-forest"><ArrowLeft size={15} /> Website</Link><span>/</span><span className="text-ink">{user.role === "ADMIN" ? "Operations" : "Your care space"}</span></div>
          <div className="flex items-center gap-2 md:hidden">
            <Link to="/app" aria-label="Overview" className="rounded-lg p-2 text-muted"><LayoutDashboard size={18} /></Link>
            {user.role === "FAMILY" && <Link to="/app/bookings" aria-label="Bookings" className="rounded-lg p-2 text-muted"><CalendarDays size={18} /></Link>}
            {user.role === "COMPANION" && <Link to="/app/requests" aria-label="Requests" className="rounded-lg p-2 text-muted"><Users size={18} /></Link>}
            <details className="relative">
              <summary aria-label="Open dashboard navigation" className="grid h-9 w-9 cursor-pointer list-none place-items-center rounded-lg text-muted hover:bg-canvas"><Menu size={19} /></summary>
              <nav className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-line bg-white p-2 shadow-soft">
                {links.filter((link) => link.roles.includes(user.role)).map(({ to, label, icon: Icon }) => <NavLink end={to === "/app"} key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${isActive ? "bg-mint text-forest" : "text-muted hover:bg-canvas"}`}><Icon size={17} />{label}</NavLink>)}
              </nav>
            </details>
            <Button className="min-h-9 px-3 py-2" variant="quiet" onClick={signOut}><LogOut size={16} /><span className="sr-only">Sign out</span></Button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10"><Outlet /></main>
      </div>
    </div>
  );
}
