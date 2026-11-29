import { useEffect, useId, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { WEEKDAYS } from "@/types/database";
import type { BusinessHour } from "@/types/database";

const DEFAULT_HOURS: Array<Omit<BusinessHour, "id">> = WEEKDAYS.map((_, i) => ({
  weekday: i,
  is_open: i !== 0 && i !== 6 ? true : i === 6 ? true : false,
  start_time: "08:00:00",
  end_time: "19:00:00",
}));

export function BusinessHoursAdmin() {
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [savedIdx, setSavedIdx] = useState<number | null>(null);
  const rowId = useId();

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("business_hours")
      .select("*")
      .order("weekday", { ascending: true });
    if (!data || data.length === 0) {
      // Seed default hours so the manager can edit immediately
      const seeded: BusinessHour[] = [];
      for (const h of DEFAULT_HOURS) {
        const { data: row } = await supabase.from("business_hours").insert(h).select().maybeSingle();
        if (row) seeded.push(row as BusinessHour);
      }
      setHours(seeded.length === 7 ? seeded : (data ?? []));
    } else {
      setHours(data);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function updateLocal(idx: number, patch: Partial<BusinessHour>) {
    setHours((cur) => cur.map((h, i) => (i === idx ? { ...h, ...patch } : h)));
  }

  async function save(idx: number) {
    const row = hours[idx];
    setSavingIdx(idx);
    const { error } = await supabase
      .from("business_hours")
      .update({
        is_open: row.is_open,
        start_time: row.start_time,
        end_time: row.end_time,
      })
      .eq("id", row.id);
    setSavingIdx(null);
    if (!error) {
      setSavedIdx(idx);
      setTimeout(() => setSavedIdx((cur) => (cur === idx ? null : cur)), 1400);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Business hours"
        description="Set when your studio is open. Changes update available booking slots immediately."
      />

      {loading ? (
        <div className="surface-raised p-12 text-center text-ink-muted">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading hours…
        </div>
      ) : (
        <div className="surface-raised divide-y divide-stone-100">
          {hours.map((h, idx) => (
            <div key={h.id} className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-3">
                <div id={`${rowId}-${h.weekday}-day`} className="font-display text-[20px] text-ink">
                  {WEEKDAYS[h.weekday]}
                </div>
                <div className="text-[12px] text-stone-400 uppercase tracking-wider2 mt-0.5">
                  {h.is_open ? "Open" : "Closed"}
                </div>
              </div>
              <div className="md:col-span-2 flex items-center">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] text-ink">
                  <input
                    type="checkbox"
                    aria-label={`Open on ${WEEKDAYS[h.weekday]}`}
                    checked={h.is_open}
                    onChange={(e) => updateLocal(idx, { is_open: e.target.checked })}
                    className="w-5 h-5 accent-sage-500"
                  />
                  Open
                </label>
              </div>
              <div className="md:col-span-2">
                <label
                  id={`${rowId}-${h.weekday}-opens-label`}
                  htmlFor={`${rowId}-${h.weekday}-opens`}
                  className="field-label"
                >
                  Opens
                </label>
                <input
                  id={`${rowId}-${h.weekday}-opens`}
                  aria-labelledby={`${rowId}-${h.weekday}-day ${rowId}-${h.weekday}-opens-label`}
                  type="time"
                  disabled={!h.is_open}
                  value={(h.start_time ?? "").slice(0, 5)}
                  onChange={(e) => updateLocal(idx, { start_time: `${e.target.value}:00` })}
                  className="field-input disabled:opacity-40"
                />
              </div>
              <div className="md:col-span-2">
                <label
                  id={`${rowId}-${h.weekday}-closes-label`}
                  htmlFor={`${rowId}-${h.weekday}-closes`}
                  className="field-label"
                >
                  Closes
                </label>
                <input
                  id={`${rowId}-${h.weekday}-closes`}
                  aria-labelledby={`${rowId}-${h.weekday}-day ${rowId}-${h.weekday}-closes-label`}
                  type="time"
                  disabled={!h.is_open}
                  value={(h.end_time ?? "").slice(0, 5)}
                  onChange={(e) => updateLocal(idx, { end_time: `${e.target.value}:00` })}
                  className="field-input disabled:opacity-40"
                />
              </div>
              <div className="md:col-span-3 flex md:justify-end">
                <button
                  onClick={() => save(idx)}
                  disabled={savingIdx === idx}
                  className="btn-primary !py-2.5 !px-5 text-[13px] min-w-[120px]"
                >
                  {savingIdx === idx ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                  ) : savedIdx === idx ? (
                    <><Check className="w-4 h-4" /> Saved</>
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
