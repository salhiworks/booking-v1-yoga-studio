import { useEffect, useState } from "react";
import { CalendarCheck2, Clock3, CheckCircle2, Sparkles, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { combineDateAndTime, formatDateLong, formatHourLabel } from "@/lib/utils";
import { useBusinessToday } from "@/hooks/useBusinessToday";
import { businessNow, parseDateKey, resolveTimeZone } from "@/lib/businessTime";
import { useBusinessSettings } from "@/hooks/useBusinessSettings";
import type { Appointment, Service } from "@/types/database";

interface Stats {
  upcoming: number;
  pending: number;
  completed: number;
  activeServices: number;
}

export function Overview() {
  const [stats, setStats] = useState<Stats>({ upcoming: 0, pending: 0, completed: 0, activeServices: 0 });
  const [upcoming, setUpcoming] = useState<Array<Appointment & { service?: Service | null }>>([]);
  const [loading, setLoading] = useState(true);
  // The studio's today (its time zone, not the device's).
  const todayKey = useBusinessToday();
  const { settings, loading: settingsLoading, error: settingsError } = useBusinessSettings();

  useEffect(() => {
    (async () => {
      const today = todayKey;

      const [apptRes, servicesRes] = await Promise.all([
        supabase
          .from("appointments")
          .select("*, service:services(*)")
          .order("appointment_date", { ascending: true })
          .order("start_time", { ascending: true }),
        supabase.from("services").select("*").eq("is_active", true),
      ]);

      const all = (apptRes.data ?? []) as Array<Appointment & { service?: Service | null }>;

      const upcomingList = all.filter(
        (a) =>
          a.appointment_date >= today &&
          a.status !== "cancelled" &&
          a.status !== "completed"
      );

      setStats({
        upcoming: upcomingList.length,
        pending: all.filter((a) => a.status === "pending").length,
        completed: all.filter((a) => a.status === "completed").length,
        activeServices: (servicesRes.data ?? []).length,
      });
      setUpcoming(upcomingList.slice(0, 6));
      setLoading(false);
    })();
  }, [todayKey]);

  // The greeting follows the studio's clock (the device clock only while settings load or if the zone is unusable).
  const timeZone = settingsLoading || settingsError ? null : resolveTimeZone(settings);
  const today = timeZone ? businessNow(timeZone) : new Date();
  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 18
      ? "Good afternoon"
      : "Good evening";

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`${greeting} — here's your studio today.`}
        description={formatDateLong(parseDateKey(todayKey))}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <MetricCard
          icon={CalendarCheck2}
          label="Upcoming"
          value={stats.upcoming}
          tone="ink"
          loading={loading}
        />
        <MetricCard
          icon={Clock3}
          label="Pending review"
          value={stats.pending}
          tone="clay"
          loading={loading}
        />
        <MetricCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          tone="sage"
          loading={loading}
        />
        <MetricCard
          icon={Sparkles}
          label="Active classes"
          value={stats.activeServices}
          tone="stone"
          loading={loading}
        />
      </div>

      <div className="surface-raised">
        <div className="p-6 md:p-7 flex items-center justify-between border-b border-stone-100">
          <div>
            <h2 className="font-display text-[22px] text-ink">Upcoming reservations</h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              The next sessions on the schedule.
            </p>
          </div>
          <Link
            to="/admin/appointments"
            className="text-[13px] inline-flex items-center gap-1 text-ink-muted hover:text-ink"
          >
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-stone-100">
          {loading ? (
            [0, 1, 2].map((i) => (
              <div key={i} className="p-6 flex items-center gap-4 animate-pulse">
                <div className="w-11 h-11 rounded-full bg-stone-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 bg-stone-100 rounded" />
                  <div className="h-3 w-1/4 bg-stone-100 rounded" />
                </div>
              </div>
            ))
          ) : upcoming.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-[20px] text-ink">No upcoming reservations yet</p>
              <p className="mt-2 text-[13.5px] text-ink-muted">
                New bookings from the public site will appear here.
              </p>
            </div>
          ) : (
            upcoming.map((a) => {
              const start = combineDateAndTime(a.appointment_date, a.start_time);
              const end = combineDateAndTime(a.appointment_date, a.end_time);
              return (
                <div key={a.id} className="p-5 md:p-6 flex items-center gap-4 hover:bg-stone-50/50 transition-colors">
                  <div className="w-11 h-11 rounded-full bg-sage-100 text-sage-500 flex items-center justify-center text-[13px] font-medium">
                    {a.full_name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 items-center">
                    <div className="sm:col-span-4">
                      <div className="font-medium text-ink truncate">{a.full_name}</div>
                      <div className="text-[12.5px] text-stone-400 truncate">{a.email}</div>
                    </div>
                    <div className="sm:col-span-4 text-[13.5px] text-ink-soft truncate">
                      {a.service?.name ?? "—"}
                    </div>
                    <div className="sm:col-span-3 text-[13px] text-ink-muted">
                      {start.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                      <span className="mx-1.5 text-stone-300">·</span>
                      {formatHourLabel(start)}–{formatHourLabel(end)}
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  tone,
  loading,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  tone: "ink" | "clay" | "sage" | "stone";
  loading: boolean;
}) {
  const tones: Record<string, string> = {
    ink: "bg-ink text-ivory-50",
    clay: "bg-clay-50 text-clay-500 border border-clay-100",
    sage: "bg-sage-500 text-ivory-50",
    stone: "bg-stone-100 text-stone-500 border border-stone-200",
  };
  return (
    <div className="surface-raised p-5">
      <div className="flex items-start justify-between mb-6">
        <span className={`inline-flex w-10 h-10 rounded-xl items-center justify-center ${tones[tone]}`}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div className="text-[11px] uppercase tracking-wider2 text-stone-400">{label}</div>
      <div className="mt-1 font-display text-[34px] leading-none text-ink">
        {loading ? <span className="text-stone-200">—</span> : value}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: Appointment["status"] }) {
  const styles: Record<Appointment["status"], string> = {
    pending: "bg-clay-50 text-clay-500 border-clay-100",
    confirmed: "bg-sage-50 text-sage-500 border-sage-100",
    completed: "bg-stone-100 text-stone-500 border-stone-200",
    cancelled: "bg-stone-50 text-stone-400 border-stone-200 line-through",
  };
  return (
    <span
      className={`inline-flex items-center text-[10.5px] uppercase tracking-wider2 px-2.5 py-1 rounded-full border ${styles[status]}`}
    >
      {status}
    </span>
  );
}
