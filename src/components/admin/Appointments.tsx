import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, X, Mail, Phone, MessageSquare, Calendar, Clock, User as UserIcon } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { StatusBadge } from "@/components/admin/Overview";
import { cn, combineDateAndTime, formatDateLong, formatDateShort, formatHourLabel } from "@/lib/utils";
import type { Appointment, AppointmentStatus, Service } from "@/types/database";

const STATUSES: Array<AppointmentStatus | "all"> = ["all", "pending", "confirmed", "completed", "cancelled"];

type AppointmentWithService = Appointment & { service?: Service | null };

export function Appointments() {
  const [items, setItems] = useState<AppointmentWithService[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<AppointmentWithService | null>(null);
  const [saving, setSaving] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("appointments")
      .select("*, service:services(*)")
      .order("appointment_date", { ascending: false })
      .order("start_time", { ascending: false });
    setItems((data ?? []) as AppointmentWithService[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          a.full_name?.toLowerCase().includes(q) ||
          a.email?.toLowerCase().includes(q) ||
          a.phone?.toLowerCase().includes(q) ||
          a.service?.name?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, filter, query]);

  async function changeStatus(id: string, status: AppointmentStatus) {
    setSaving(true);
    setUpdateError(null);
    const prev = items;
    const prevOpen = open;
    setItems((cur) => cur.map((x) => (x.id === id ? { ...x, status } : x)));
    setOpen((cur) => (cur && cur.id === id ? { ...cur, status } : cur));

    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if (error) {
      // Keep the previous value.
      setItems(prev);
      setOpen((cur) => (cur && cur.id === id && prevOpen ? prevOpen : cur));
      setUpdateError(
        error.code === "23P01"
          ? "This time overlaps another booking."
          : error.message || "Could not update this reservation. Please try again."
      );
    }
    setSaving(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Reservations"
        title="Appointments"
        description="Every reservation requested from the public site."
      />

      <div className="surface-raised">
        <div className="p-5 border-b border-stone-100 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "text-[12px] uppercase tracking-wider2 px-3.5 py-1.5 rounded-full transition-colors",
                  filter === s
                    ? "bg-ink text-ivory-50"
                    : "bg-ivory-50 text-ink-muted hover:bg-stone-100 border border-stone-200"
                )}
              >
                {s === "all" ? "All" : s}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              className="field-input pl-10"
              placeholder="Search by name, email, class…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-ink-muted text-[14px]">
            <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
            Loading reservations…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-[20px] text-ink">No reservations yet</p>
            <p className="mt-2 text-[13.5px] text-ink-muted">
              {filter === "all"
                ? "When students book through the public site, you'll see them here."
                : `There are no ${filter} reservations right now.`}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {filtered.map((a) => {
              const start = combineDateAndTime(a.appointment_date, a.start_time);
              const end = combineDateAndTime(a.appointment_date, a.end_time);
              return (
                <li
                  key={a.id}
                  className="p-5 md:p-6 hover:bg-stone-50/40 transition-colors cursor-pointer"
                  onClick={() => setOpen(a)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                    <div className="md:col-span-3 flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-full bg-sage-100 text-sage-500 flex items-center justify-center text-[13px] font-medium shrink-0">
                        {a.full_name?.[0]?.toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate">{a.full_name}</div>
                        <div className="text-[12.5px] text-stone-400 truncate">{a.email}</div>
                      </div>
                    </div>
                    <div className="md:col-span-3 text-[14px] text-ink-soft truncate">
                      {a.service?.name ?? "—"}
                    </div>
                    <div className="md:col-span-3 text-[13.5px] text-ink-muted">
                      <div>{formatDateShort(start)}</div>
                      <div className="text-stone-400 text-[12.5px]">
                        {formatHourLabel(start)} – {formatHourLabel(end)}
                      </div>
                    </div>
                    <div className="md:col-span-2 text-[13px] text-ink-muted">
                      {a.phone}
                    </div>
                    <div className="md:col-span-1 flex md:justify-end">
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {open && (
        <AppointmentDrawer
          appointment={open}
          onClose={() => {
            setOpen(null);
            setUpdateError(null);
          }}
          onChangeStatus={changeStatus}
          saving={saving}
          error={updateError}
        />
      )}
    </div>
  );
}

function AppointmentDrawer({
  appointment,
  onClose,
  onChangeStatus,
  saving,
  error,
}: {
  appointment: AppointmentWithService;
  onClose: () => void;
  onChangeStatus: (id: string, s: AppointmentStatus) => void;
  saving: boolean;
  error?: string | null;
}) {
  const start = combineDateAndTime(appointment.appointment_date, appointment.start_time);
  const end = combineDateAndTime(appointment.appointment_date, appointment.end_time);

  return (
    <div className="fixed inset-0 z-50 flex">
      <button
        className="flex-1 bg-ink/30 backdrop-blur-[2px] animate-fadeIn"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="w-full max-w-md bg-ivory-50 h-full overflow-y-auto shadow-deep animate-slideIn">
        <div className="p-6 border-b border-stone-100 flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow mb-2">Reservation</div>
            <h2 className="font-display text-[26px] text-ink leading-tight">
              {appointment.full_name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-stone-200 text-ink-muted hover:text-ink hover:bg-stone-100 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <DrawerRow icon={<Calendar className="w-4 h-4" />} label="Date">
            {formatDateLong(start)}
          </DrawerRow>
          <DrawerRow icon={<Clock className="w-4 h-4" />} label="Time">
            {formatHourLabel(start)} – {formatHourLabel(end)}
          </DrawerRow>
          <DrawerRow icon={<UserIcon className="w-4 h-4" />} label="Class">
            {appointment.service?.name ?? "—"}
          </DrawerRow>
          <DrawerRow icon={<Mail className="w-4 h-4" />} label="Email">
            <a href={`mailto:${appointment.email}`} className="hover:text-ink">{appointment.email}</a>
          </DrawerRow>
          <DrawerRow icon={<Phone className="w-4 h-4" />} label="Phone">
            <a href={`tel:${appointment.phone}`} className="hover:text-ink">{appointment.phone}</a>
          </DrawerRow>
          {appointment.notes && (
            <DrawerRow icon={<MessageSquare className="w-4 h-4" />} label="Notes">
              <span className="italic text-ink-soft">{appointment.notes}</span>
            </DrawerRow>
          )}
        </div>

        <div className="p-6 border-t border-stone-100">
          <div className="text-[11px] uppercase tracking-wider2 text-stone-400 mb-3">
            Update status
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(["pending", "confirmed", "completed", "cancelled"] as AppointmentStatus[]).map((s) => {
              const active = appointment.status === s;
              return (
                <button
                  key={s}
                  disabled={saving || active}
                  onClick={() => onChangeStatus(appointment.id, s)}
                  className={cn(
                    "rounded-xl px-4 py-2.5 text-[13px] border transition-all capitalize",
                    active
                      ? "bg-ink text-ivory-50 border-ink"
                      : "border-stone-200 text-ink hover:bg-stone-100"
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
          {error && (
            <div className="mt-3 rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DrawerRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-sage-500 mt-0.5">{icon}</span>
      <div className="flex-1">
        <div className="text-[10.5px] uppercase tracking-wider2 text-stone-400 mb-0.5">{label}</div>
        <div className="text-[14.5px] text-ink">{children}</div>
      </div>
    </div>
  );
}
