import { useEffect, useId, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PageHeader } from "@/components/admin/PageHeader";
import { cn } from "@/lib/utils";
import type { BusinessSettings } from "@/types/database";
import { DEFAULT_TIME_ZONE, timeZoneOptions } from "@/lib/businessTime";

const DEFAULT_SETTINGS: Omit<BusinessSettings, "id" | "created_at"> = {
  business_name: "Sāva Yoga",
  business_email: "hello@savayoga.com",
  business_phone: "(555) 010-2487",
  business_address: "12 Linden Lane, Old Town",
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE,
};

interface Props {
  onSaved?: () => void;
}

const TZ_REMINDER_KEY = "bookingV1:tzReminderDismissed";

function readTzReminderDismissed(): boolean {
  try {
    return localStorage.getItem(TZ_REMINDER_KEY) === "1";
  } catch {
    return false;
  }
}

export function BusinessSettingsAdmin({ onSaved }: Props) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The time zone stored in the settings row (the reminder follows the saved value, not the select).
  const [savedTimeZone, setSavedTimeZone] = useState<string>(DEFAULT_TIME_ZONE);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(readTzReminderDismissed);
  const fieldId = useId();

  const dismissTzReminder = () => {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, "1");
    } catch {
      // Storage unavailable: the reminder stays hidden for this visit only.
    }
  };

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("business_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (data) {
      setSettings(data);
      setSavedTimeZone(data.time_zone || DEFAULT_TIME_ZONE);
    } else {
      // Seed defaults so the admin has something to edit immediately
      const { data: inserted } = await supabase
        .from("business_settings")
        .insert(DEFAULT_SETTINGS)
        .select()
        .maybeSingle();
      setSettings(inserted ?? null);
      setSavedTimeZone(inserted?.time_zone || DEFAULT_TIME_ZONE);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function set<K extends keyof BusinessSettings>(k: K, v: BusinessSettings[K]) {
    if (!settings) return;
    setSettings({ ...settings, [k]: v });
  }

  async function save() {
    if (!settings) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("business_settings")
      .update({
        business_name: settings.business_name,
        business_email: settings.business_email,
        business_phone: settings.business_phone,
        business_address: settings.business_address,
        slot_interval_minutes: Math.max(5, settings.slot_interval_minutes ?? 30),
        booking_notice_hours: Math.max(0, settings.booking_notice_hours ?? 0),
        time_zone: settings.time_zone || DEFAULT_TIME_ZONE,
      })
      .eq("id", settings.id);
    setSaving(false);
    if (error) {
      setError(error.message);
    } else {
      setSavedTimeZone(settings.time_zone || DEFAULT_TIME_ZONE);
      setSaved(true);
      onSaved?.();
      setTimeout(() => setSaved(false), 1500);
    }
  }

  if (loading || !settings) {
    return (
      <div>
        <PageHeader eyebrow="Studio" title="Business settings" />
        <div className="surface-raised p-12 text-center text-ink-muted">
          <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Loading settings…
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Studio"
        title="Business settings"
        description="Studio information shown on your public site and the timing rules used when generating booking slots."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="surface-raised p-6 md:p-7">
          <div className="mb-5">
            <h2 className="font-display text-[22px] text-ink">Studio profile</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Used across the public website and the footer.</p>
          </div>

          <div className="space-y-4">
            <Field label="Studio name" htmlFor={`${fieldId}-name`}>
              <input
                id={`${fieldId}-name`}
                className="field-input"
                value={settings.business_name ?? ""}
                onChange={(e) => set("business_name", e.target.value)}
              />
            </Field>
            <Field label="Studio email" htmlFor={`${fieldId}-email`}>
              <input
                id={`${fieldId}-email`}
                type="email"
                className="field-input"
                value={settings.business_email ?? ""}
                onChange={(e) => set("business_email", e.target.value)}
              />
            </Field>
            <Field label="Studio phone" htmlFor={`${fieldId}-phone`}>
              <input
                id={`${fieldId}-phone`}
                className="field-input"
                value={settings.business_phone ?? ""}
                onChange={(e) => set("business_phone", e.target.value)}
              />
            </Field>
            <Field label="Studio address" htmlFor={`${fieldId}-address`}>
              <input
                id={`${fieldId}-address`}
                className="field-input"
                value={settings.business_address ?? ""}
                onChange={(e) => set("business_address", e.target.value)}
              />
            </Field>
          </div>
        </section>

        <section className="surface-raised p-6 md:p-7">
          <div className="mb-5">
            <h2 className="font-display text-[22px] text-ink">Booking rules</h2>
            <p className="mt-1 text-[13px] text-ink-muted">Controls how time slots are generated on the booking page.</p>
          </div>

          <div className="space-y-5">
            <Field label="Slot interval (minutes)" htmlFor={`${fieldId}-interval`} hint="How frequently start times are offered, e.g. every 30 minutes.">
              <input
                id={`${fieldId}-interval`}
                type="number"
                min={5}
                step={5}
                className="field-input"
                value={settings.slot_interval_minutes ?? 30}
                onChange={(e) => set("slot_interval_minutes", Number(e.target.value))}
              />
            </Field>
            <Field label="Booking notice (hours)" htmlFor={`${fieldId}-notice`} hint="Minimum hours before a class start time. Slots inside that window are hidden.">
              <input
                id={`${fieldId}-notice`}
                type="number"
                min={0}
                step={1}
                className="field-input"
                value={settings.booking_notice_hours ?? 0}
                onChange={(e) => set("booking_notice_hours", Number(e.target.value))}
              />
            </Field>
            <Field label="Time Zone" htmlFor={`${fieldId}-timezone`} hint="Bookings, availability and booking notice use this time zone.">
              <select
                id={`${fieldId}-timezone`}
                className="field-input"
                value={settings.time_zone || DEFAULT_TIME_ZONE}
                onChange={(e) => set("time_zone", e.target.value)}
              >
                {timeZoneOptions(settings.time_zone || DEFAULT_TIME_ZONE).map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <p className="mt-1.5 text-[12px] text-stone-400 leading-relaxed">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}.
                  Choose yours so available times and booking notice are right.{" "}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-medium text-ink underline underline-offset-2"
                  >
                    It's correct
                  </button>
                </p>
              )}
            </Field>
          </div>

          <div className="mt-7 p-4 rounded-xl bg-sand-50 border border-sand-100 text-[13.5px] leading-relaxed text-ink-soft">
            Tip: a 30-minute slot interval works well for most studios. Increase the notice if you want time to confirm reservations.
          </div>
        </section>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
          {error}
        </div>
      )}

      <div className="mt-7 flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className={cn("btn-primary !px-7", saving && "opacity-60 cursor-not-allowed")}
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
          ) : saved ? (
            <><Check className="w-4 h-4" /> Saved</>
          ) : (
            "Save changes"
          )}
        </button>
        {/* Announces the button's "Saved" state to screen readers. */}
        <span role="status" className="sr-only">
          {saved ? "Saved" : ""}
        </span>
      </div>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[12px] text-stone-400 leading-relaxed">{hint}</p>}
    </div>
  );
}
