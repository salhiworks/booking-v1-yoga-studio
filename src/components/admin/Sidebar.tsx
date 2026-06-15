import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarCheck2,
  Sparkles,
  Clock3,
  CalendarX2,
  Settings,
  LogOut,
  ArrowUpRight,
} from "lucide-react";
import { Lotus } from "@/components/icons/Lotus";
import { cn } from "@/lib/utils";

interface Props {
  email: string | null;
  onSignOut: () => void;
  studioName: string;
}

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/appointments", label: "Appointments", icon: CalendarCheck2 },
  { to: "/admin/services", label: "Services", icon: Sparkles },
  { to: "/admin/hours", label: "Business Hours", icon: Clock3 },
  { to: "/admin/blocked-dates", label: "Blocked Dates", icon: CalendarX2 },
  { to: "/admin/settings", label: "Business Settings", icon: Settings },
];

export function Sidebar({ email, onSignOut, studioName }: Props) {
  const loc = useLocation();
  return (
    <aside className="hidden lg:flex w-[260px] shrink-0 flex-col bg-ivory-50 border-r border-stone-200 sticky top-0 h-screen">
      <Link to="/admin" className="flex items-center gap-3 p-6 border-b border-stone-100">
        <span className="w-10 h-10 rounded-full bg-ink text-ivory-50 flex items-center justify-center">
          <Lotus className="w-5 h-5" />
        </span>
        <div className="leading-none">
          <div className="font-display text-[19px] text-ink truncate max-w-[160px]">
            {studioName}
          </div>
          <div className="text-[10px] uppercase tracking-wider2 text-stone-400 mt-1">
            Studio Admin
          </div>
        </div>
      </Link>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active = item.end
            ? loc.pathname === item.to
            : loc.pathname === item.to || loc.pathname.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors",
                active
                  ? "bg-ink text-ivory-50"
                  : "text-ink-muted hover:bg-stone-100 hover:text-ink"
              )}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <Link
          to="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] text-ink-muted hover:bg-stone-100 hover:text-ink mt-4"
        >
          <ArrowUpRight className="w-4 h-4 shrink-0" />
          View public site
        </Link>
      </nav>

      <div className="border-t border-stone-100 p-4">
        <div className="flex items-center gap-3 px-2 py-2 mb-2">
          <span className="w-8 h-8 rounded-full bg-sage-100 text-sage-500 flex items-center justify-center text-[12px] font-medium">
            {email?.[0]?.toUpperCase() ?? "A"}
          </span>
          <div className="min-w-0">
            <div className="text-[12.5px] text-ink truncate">{email ?? "Admin"}</div>
            <div className="text-[10px] uppercase tracking-wider2 text-stone-400">
              Signed in
            </div>
          </div>
        </div>
        <button
          onClick={onSignOut}
          className="w-full flex items-center gap-2 text-[13px] text-ink-muted hover:text-ink px-3 py-2 rounded-xl hover:bg-stone-100 transition"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}
