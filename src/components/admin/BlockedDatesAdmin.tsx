import { useEffect, useId, useState } from "react";
import { Loader2, Plus, Trash2, CalendarX2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { combineDateAndTime, formatDateLong } from "@/lib/utils";
import { useBusinessToday } from "@/hooks/useBusinessToday";
import { parseDateKey } from "@/lib/businessTime";
import type { BlockedDate } from "@/types/database";

export function BlockedDatesAdmin() {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldId = useId();
  const todayKey = useBusinessToday();

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("blocked_dates")
      .select("*")
      .order("blocked_date", { ascending: true });
    setItems(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setAdding(true);
    setError(null);
    const { error } = await supabase
      .from("blocked_dates")
      .insert({ blocked_date: date, reason: reason.trim() || null });
    if (error) {
      setError(error.message);
    } else {
      setDate("");
      setReason("");
      load();
    }
    setAdding(false);
  }

  async function remove(id: string) {
    setItems((cur) => cur.filter((x) => x.id !== id));
    await supabase.from("blocked_dates").delete().eq("id", id);
  }

  // Upcoming vs past on the studio's day (its time zone, not the device's).
  const today = parseDateKey(todayKey);
  const upcoming = items.filter((b) => combineDateAndTime(b.blocked_date, "00:00:00") >= today);
  const past = items.filter((b) => combineDateAndTime(b.blocked_date, "00:00:00") < today);

  return (
    <div>
      <PageHeader
        eyebrow="Closures"
        title="Blocked dates"
        description="Mark dates as closed — holidays, retreats, or any day the studio won't be running classes."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <form onSubmit={add} className="surface-raised p-6">
            <h2 className="font-display text-[22px] text-ink mb-4">Block a new date</h2>
            <div className="space-y-4">
              <div>
                <label htmlFor={`${fieldId}-date`} className="field-label">Date</label>
                <input
                  id={`${fieldId}-date`}
                  type="date"
                  required
                  className="field-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor={`${fieldId}-reason`} className="field-label">Reason (optional)</label>
                <input
                  id={`${fieldId}-reason`}
                  className="field-input"
                  placeholder="Holiday closure, instructor retreat…"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
              {error && (
                <div className="rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
                  {error}
                </div>
              )}
              <button type="submit" disabled={adding || !date} className="btn-primary w-full !rounded-xl">
                {adding ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding…</> : <><Plus className="w-4 h-4" /> Block this date</>}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <Section title="Upcoming closures" items={upcoming} onRemove={remove} loading={loading} />
          {past.length > 0 && <Section title="Past closures" items={past} onRemove={remove} dim />}
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  onRemove,
  loading,
  dim,
}: {
  title: string;
  items: BlockedDate[];
  onRemove: (id: string) => void;
  loading?: boolean;
  dim?: boolean;
}) {
  return (
    <div className={`surface-raised ${dim ? "opacity-80" : ""}`}>
      <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
        <h3 className="font-display text-[20px] text-ink">{title}</h3>
        <span className="text-[11px] uppercase tracking-wider2 text-stone-400">
          {items.length} {items.length === 1 ? "date" : "dates"}
        </span>
      </div>
      {loading ? (
        <div className="p-8 text-center text-ink-muted">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading…
        </div>
      ) : items.length === 0 ? (
        <div className="p-10 text-center">
          <CalendarX2 className="w-7 h-7 text-stone-300 mx-auto mb-3" />
          <p className="text-[13.5px] text-ink-muted">No dates blocked.</p>
        </div>
      ) : (
        <ul className="divide-y divide-stone-100">
          {items.map((b) => (
            <li key={b.id} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[14.5px] text-ink">
                  {formatDateLong(combineDateAndTime(b.blocked_date, "00:00:00"))}
                </div>
                {b.reason && (
                  <div className="mt-0.5 text-[13px] text-ink-muted italic truncate">{b.reason}</div>
                )}
              </div>
              <button
                onClick={() => onRemove(b.id)}
                className="w-9 h-9 rounded-full border border-stone-200 text-ink-muted hover:text-clay-500 hover:border-clay-200 hover:bg-clay-50 flex items-center justify-center transition"
                aria-label="Remove blocked date"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
