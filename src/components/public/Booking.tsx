import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Calendar as CalendarIcon, Clock, User, Mail, Phone, MessageSquare, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { buildAvailableSlots, isDateBookable } from "@/lib/availability";
import {
  addDays,
  cn,
  combineDateAndTime,
  formatDateLong,
  formatDateShort,
  formatDuration,
  formatHourLabel,
  formatPrice,
  isSameDay,
  toDbDate,
  toDbTime,
} from "@/lib/utils";
import { bookingImage } from "@/lib/images";
import { businessNow, businessToday, DEFAULT_TIME_ZONE, resolveTimeZone } from "@/lib/businessTime";
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "@/types/database";

type Step = 1 | 2 | 3 | 4;

interface Props {
  services: Service[];
  settings: BusinessSettings | null;
  loadError: "setup" | "failed" | null;
  onRetryLoad: () => void;
  preselectedService: Service | null;
  onClearPreselect: () => void;
}

const SETUP_TITLE = "Online booking isn't set up yet.";
const SETUP_SQL = "Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.";
const UPDATE_TITLE = "Online booking needs a database update.";
const UPDATE_SQL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';
const SETUP_TIME_ZONE = "Site owner: choose your business time zone in the dashboard Settings.";
const LOAD_FAILED = "We couldn't load the available times. Please try again.";

interface SetupNotice {
  title: string;
  detail: string;
}

interface FormData {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

const emptyForm: FormData = { full_name: "", email: "", phone: "", notes: "" };

export function Booking({ services, settings, loadError, onRetryLoad, preselectedService, onClearPreselect }: Props) {
  // The studio's time zone (null: the settings row has a missing or invalid time_zone).
  const timeZone = resolveTimeZone(settings);
  const [step, setStep] = useState<Step>(1);
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState<Date | null>(null);
  const [slot, setSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<null | {
    full_name: string;
    email: string;
    phone: string;
    serviceName: string;
    dateLabel: string;
    timeLabel: string;
    notes: string;
  }>(null);

  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [refError, setRefError] = useState<"setup" | "failed" | null>(null);
  const [refReload, setRefReload] = useState(0);
  const [calendarMonth, setCalendarMonth] = useState(() => businessToday(timeZone ?? DEFAULT_TIME_ZONE));

  // The calendar starts on the studio's current month once its time zone is known.
  useEffect(() => {
    if (timeZone) setCalendarMonth(businessToday(timeZone));
  }, [timeZone]);

  // Pre-select service if user clicked Reserve on a card
  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
      setStep(2);
      onClearPreselect();
      // Scroll to booking
      setTimeout(() => {
        const el = document.getElementById("book");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    }
  }, [preselectedService, onClearPreselect]);

  // Load business hours and blocked dates once (publicly readable for availability)
  useEffect(() => {
    setRefError(null);
    (async () => {
      const [hoursRes, blockedRes] = await Promise.all([
        supabase.from("business_hours").select("*").order("weekday"),
        supabase.from("blocked_dates").select("*"),
      ]);
      const errors = [hoursRes.error, blockedRes.error];
      // A missing table means a new, empty Supabase project.
      setRefError(
        errors.some((e) => e?.code === "PGRST205" || e?.code === "42P01")
          ? "setup"
          : errors.some(Boolean)
          ? "failed"
          : null
      );
      setBusinessHours(hoursRes.data ?? []);
      setBlockedDates(blockedRes.data ?? []);
    })();
  }, [refReload]);

  // Production never shows an empty or made-up schedule when loading failed: offer "try again".
  const loadFailed = import.meta.env.PROD && (!!loadError || !!refError);
  const setupMissing = loadFailed && (loadError === "setup" || refError === "setup");
  const retryLoad = () => {
    if (loadError) onRetryLoad();
    if (refError) setRefReload((n) => n + 1);
  };

  // Shown instead of the class times when the time zone setting is unusable.
  const setupNotice: SetupNotice | null =
    timeZone === null
      ? settings?.time_zone === undefined
        ? { title: UPDATE_TITLE, detail: UPDATE_SQL }
        : { title: SETUP_TITLE, detail: SETUP_TIME_ZONE }
      : null;

  // Group classes: several students may request the same class, so existing
  // requests never remove a class time. Visitors cannot read bookings at all.

  const availableSlots = useMemo<TimeSlot[]>(() => {
    if (!service || !date || !timeZone) return [];
    return buildAvailableSlots({
      date,
      service,
      businessHours,
      blockedDates,
      settings,
      now: businessNow(timeZone),
    });
  }, [service, date, businessHours, blockedDates, settings, timeZone]);

  const canContinue = useMemo(() => {
    if (step === 1) return !!service;
    if (step === 2) return !!date && !!slot;
    if (step === 3) {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
      return form.full_name.trim().length > 1 && validEmail && form.phone.trim().length >= 6;
    }
    return false;
  }, [step, service, date, slot, form]);

  function reset() {
    setStep(1);
    setService(null);
    setDate(null);
    setSlot(null);
    setForm(emptyForm);
    setError(null);
    setSuccess(null);
  }

  async function submitBooking() {
    if (!service || !date || !slot) return;
    setSubmitting(true);
    setError(null);
    try {
      const appointment_date = toDbDate(date);
      const start_time = toDbTime(slot.start);
      const end_time = toDbTime(slot.end);

      // IMPORTANT: insert only, no .select(). Public users cannot read appointments back.
      const { error: insertError } = await supabase.from("appointments").insert({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service_id: service.id,
        appointment_date,
        start_time,
        end_time,
        status: "pending",
        notes: form.notes.trim() || null,
      });

      if (insertError) {
        if (insertError.code === "23P01") {
          setError(insertError.message || "That time was just booked. Please choose another time.");
          setSlot(null);
          setStep(2);
          return;
        }
        setError(insertError.message || "We couldn't reserve that time. Please try again.");
        return;
      }

      setSuccess({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        serviceName: service.name,
        dateLabel: formatDateLong(date),
        timeLabel: `${formatHourLabel(slot.start)} – ${formatHourLabel(slot.end)}`,
        notes: form.notes.trim(),
      });
      setStep(4);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="book" className="relative py-24 lg:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 via-ivory-100 to-ivory-50" />
      <div className="absolute -z-10 inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />

      <div className="container-edge">
        <div className="max-w-3xl mb-12 lg:mb-16">
          <div className="eyebrow mb-5">Schedule</div>
          <h2 className="font-display text-[40px] sm:text-[52px] leading-[1.05] tracking-tight text-ink text-balance">
            Reserve your <span className="italic text-sage-500">yoga class.</span>
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-ink-muted">
            Four small steps. The studio will confirm your spot by email.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left summary panel */}
          <aside className="lg:col-span-4 order-2 lg:order-1">
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="surface-raised overflow-hidden">
                <div className="relative aspect-[4/3]">
                  <img
                    src={bookingImage}
                    alt="Calm yoga studio with mats and props in soft light"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-[22px] text-ink">Your reservation</h3>
                  <div className="mt-5 space-y-3.5 text-[14px]">
                    <SummaryRow icon={<CalendarIcon className="w-4 h-4" />} label="Class">
                      <span className={!service ? "text-stone-300" : "text-ink"}>
                        {service?.name ?? "Not selected"}
                      </span>
                    </SummaryRow>
                    <SummaryRow icon={<Clock className="w-4 h-4" />} label="Date & time">
                      <span className={!date || !slot ? "text-stone-300" : "text-ink"}>
                        {date && slot
                          ? `${formatDateShort(date)} · ${slot.label}`
                          : "Not selected"}
                      </span>
                    </SummaryRow>
                    <SummaryRow icon={<User className="w-4 h-4" />} label="Duration">
                      <span className={!service ? "text-stone-300" : "text-ink"}>
                        {service ? formatDuration(service.duration_minutes) : "—"}
                      </span>
                    </SummaryRow>
                    <div className="pt-3 mt-3 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider2 text-stone-400">
                        Total
                      </span>
                      <span className="font-display text-[22px] text-ink">
                        {service ? formatPrice(service.price) : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="surface p-5 text-[13px] leading-relaxed text-ink-muted">
                <p className="text-ink font-medium mb-1.5">A note on arrival</p>
                Arrive a few minutes early so you can settle in. Mats and props
                are always provided.
              </div>
            </div>
          </aside>

          {/* Right step area */}
          <div className="lg:col-span-8 order-1 lg:order-2">
            <Stepper step={step} />

            <div className="mt-7 surface-raised p-6 md:p-9 min-h-[480px] flex flex-col">
              {setupMissing && (
                <div className="my-auto text-center">
                  <p className="text-ink font-medium">{SETUP_TITLE}</p>
                  <p className="mt-2 text-[13.5px] text-ink-muted">{SETUP_SQL}</p>
                </div>
              )}
              {loadFailed && !setupMissing && (
                <div className="my-auto text-center">
                  <p className="text-ink font-medium">{LOAD_FAILED}</p>
                  <button onClick={retryLoad} className="btn-primary mt-5">
                    Try again
                  </button>
                </div>
              )}
              {!loadFailed && step === 1 && (
                <Step1
                  services={services}
                  selectedId={service?.id ?? null}
                  onSelect={(s) => setService(s)}
                />
              )}
              {!loadFailed && step === 2 && (
                <Step2
                  service={service!}
                  date={date}
                  setDate={(d) => {
                    setDate(d);
                    setSlot(null);
                  }}
                  slot={slot}
                  setSlot={setSlot}
                  businessHours={businessHours}
                  blockedDates={blockedDates}
                  availableSlots={availableSlots}
                  loadingSlots={loadingSlots}
                  calendarMonth={calendarMonth}
                  setCalendarMonth={setCalendarMonth}
                  today={businessToday(timeZone ?? DEFAULT_TIME_ZONE)}
                  setupNotice={setupNotice}
                  notice={error}
                />
              )}
              {!loadFailed && step === 3 && (
                <Step3
                  form={form}
                  setForm={setForm}
                  error={error}
                />
              )}
              {step === 4 && success && <Step4 success={success} onAgain={reset} />}

              {!loadFailed && step !== 4 && (
                <div className="mt-auto pt-8 flex items-center justify-between gap-3 border-t border-stone-100">
                  <button
                    onClick={() => {
                      if (step === 1) return;
                      setError(null);
                      setStep((s) => (s - 1) as Step);
                    }}
                    disabled={step === 1}
                    className={cn(
                      "inline-flex items-center gap-2 text-[13px] text-ink-muted hover:text-ink transition",
                      step === 1 && "opacity-40 cursor-not-allowed"
                    )}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>

                  {step < 3 && (
                    <button
                      onClick={() => {
                        setError(null);
                        setStep((s) => (s + 1) as Step);
                      }}
                      disabled={!canContinue}
                      className={cn(
                        "btn-primary",
                        !canContinue && "opacity-40 cursor-not-allowed hover:bg-ink"
                      )}
                    >
                      Continue <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {step === 3 && (
                    <button
                      onClick={submitBooking}
                      disabled={!canContinue || submitting}
                      className={cn(
                        "btn-sage",
                        (!canContinue || submitting) && "opacity-60 cursor-not-allowed"
                      )}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Sending request…
                        </>
                      ) : (
                        <>
                          Request reservation <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Stepper ---------- */

function Stepper({ step }: { step: Step }) {
  const items = [
    { n: 1, label: "Class" },
    { n: 2, label: "Date & time" },
    { n: 3, label: "Your details" },
    { n: 4, label: "Requested" },
  ];
  return (
    <ol className="flex items-center w-full">
      {items.map((it, i) => {
        const isActive = step === it.n;
        const isDone = step > it.n;
        return (
          <li key={it.n} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "w-9 h-9 rounded-full flex items-center justify-center text-[13px] border transition-all duration-300",
                  isActive && "bg-ink text-ivory-50 border-ink shadow-soft",
                  isDone && "bg-sage-500 text-ivory-50 border-sage-500",
                  !isActive && !isDone && "bg-ivory-50 text-stone-400 border-stone-200"
                )}
              >
                {isDone ? <Check className="w-4 h-4" /> : it.n}
              </span>
              <span
                className={cn(
                  "hidden sm:block text-[12px] uppercase tracking-wider2",
                  isActive ? "text-ink" : "text-stone-400"
                )}
              >
                {it.label}
              </span>
            </div>
            {i < items.length - 1 && (
              <span className={cn(
                "flex-1 h-px mx-4 transition-colors",
                isDone ? "bg-sage-300" : "bg-stone-200"
              )} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-sage-500 mt-0.5">{icon}</span>
      <div className="flex-1 flex flex-col">
        <span className="text-[10px] uppercase tracking-wider2 text-stone-400">{label}</span>
        <span className="mt-0.5 leading-snug">{children}</span>
      </div>
    </div>
  );
}

/* ---------- Step 1 ---------- */

function Step1({
  services,
  selectedId,
  onSelect,
}: {
  services: Service[];
  selectedId: string | null;
  onSelect: (s: Service) => void;
}) {
  return (
    <div className="animate-fadeUp">
      <h3 className="font-display text-[26px] text-ink">Choose your practice</h3>
      <p className="mt-2 text-ink-muted text-[14.5px]">
        Pick the class or session you'd like to reserve.
      </p>

      <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {services.length === 0 && (
          <div className="col-span-full surface p-6 text-center text-ink-muted">
            Class schedule is being updated. Please check back soon.
          </div>
        )}
        {services.map((s) => {
          const selected = selectedId === s.id;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s)}
              className={cn(
                "text-left rounded-2xl p-5 border transition-all duration-200 group",
                selected
                  ? "border-sage-400 bg-sage-50/70 shadow-soft"
                  : "border-stone-200 bg-ivory-50 hover:border-stone-300 hover:shadow-soft"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="font-display text-[19px] text-ink truncate">{s.name}</div>
                  {s.description && (
                    <p className="mt-1 text-[13.5px] text-ink-muted line-clamp-2">
                      {s.description}
                    </p>
                  )}
                </div>
                <span className={cn(
                  "w-5 h-5 rounded-full border flex items-center justify-center shrink-0",
                  selected ? "bg-sage-500 border-sage-500 text-ivory-50" : "border-stone-300"
                )}>
                  {selected && <Check className="w-3 h-3" />}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-3 text-[12px] text-stone-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(s.duration_minutes)}
                </span>
                <span className="w-1 h-1 rounded-full bg-stone-300" />
                <span className="text-ink-soft">{formatPrice(s.price)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Step 2 ---------- */

function Step2({
  service,
  date,
  setDate,
  slot,
  setSlot,
  businessHours,
  blockedDates,
  availableSlots,
  loadingSlots,
  calendarMonth,
  setCalendarMonth,
  today,
  setupNotice,
  notice,
}: {
  service: Service;
  date: Date | null;
  setDate: (d: Date) => void;
  slot: TimeSlot | null;
  setSlot: (s: TimeSlot) => void;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  availableSlots: TimeSlot[];
  loadingSlots: boolean;
  calendarMonth: Date;
  setCalendarMonth: (d: Date) => void;
  today: Date;
  setupNotice: SetupNotice | null;
  notice?: string | null;
}) {
  return (
    <div className="animate-fadeUp grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h3 className="font-display text-[26px] text-ink">Pick a date</h3>
        <p className="mt-2 text-ink-muted text-[14.5px]">
          For your {service.name} session ({formatDuration(service.duration_minutes)}).
        </p>
        <div className="mt-5">
          <MiniCalendar
            month={calendarMonth}
            onMonthChange={setCalendarMonth}
            selected={date}
            onSelect={setDate}
            businessHours={businessHours}
            blockedDates={blockedDates}
            today={today}
          />
        </div>
      </div>

      <div>
        <h3 className="font-display text-[26px] text-ink">Available times</h3>
        <p className="mt-2 text-ink-muted text-[14.5px]">
          {date ? formatDateLong(date) : "Select a date to see open times."}
        </p>

        {notice && (
          <div role="alert" className="mt-5 rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
            {notice}
          </div>
        )}
        <div className="mt-5 min-h-[280px]">
          {setupNotice ? (
            <div className="surface p-8 text-center">
              <p className="text-ink font-medium">{setupNotice.title}</p>
              <p className="mt-2 text-[13.5px] text-ink-muted">{setupNotice.detail}</p>
            </div>
          ) : !date ? (
            <div className="h-full flex items-center justify-center text-stone-300 text-[14px] surface p-10">
              No date selected
            </div>
          ) : loadingSlots ? (
            <div className="h-full flex items-center justify-center text-ink-muted text-[14px] surface p-10">
              <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading available times…
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="surface p-8 text-center">
              <p className="text-ink font-medium">No openings on this date</p>
              <p className="mt-2 text-[13.5px] text-ink-muted">
                Try a different day — most weekdays have morning and evening
                classes available.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {availableSlots.map((s) => {
                const selected = slot && s.start.getTime() === slot.start.getTime();
                return (
                  <button
                    key={s.start.toISOString()}
                    onClick={() => setSlot(s)}
                    className={cn(
                      "rounded-xl px-3 py-3 text-[13.5px] border transition-all",
                      selected
                        ? "bg-ink text-ivory-50 border-ink"
                        : "bg-ivory-50 text-ink border-stone-200 hover:border-stone-300 hover:bg-stone-50"
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Step 3 ---------- */

function Step3({
  form,
  setForm,
  error,
}: {
  form: FormData;
  setForm: (f: FormData) => void;
  error: string | null;
}) {
  function set<K extends keyof FormData>(k: K, v: FormData[K]) {
    setForm({ ...form, [k]: v });
  }
  return (
    <div className="animate-fadeUp">
      <h3 className="font-display text-[26px] text-ink">Your details</h3>
      <p className="mt-2 text-ink-muted text-[14.5px]">
        Just a few details so the studio can confirm your spot.
      </p>

      <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="booking-name" className="field-label">Full name</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              id="booking-name"
              className="field-input pl-10"
              placeholder="Maya Patel"
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-email" className="field-label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              id="booking-email"
              type="email"
              className="field-input pl-10"
              placeholder="maya@example.com"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </div>
        </div>
        <div>
          <label htmlFor="booking-phone" className="field-label">Phone</label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              id="booking-phone"
              className="field-input pl-10"
              placeholder="(555) 123-4567"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="booking-notes" className="field-label">Notes (optional)</label>
          <div className="relative">
            <MessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
            <textarea
              id="booking-notes"
              className="field-textarea pl-10"
              placeholder="Anything we should know — injuries, first class, props you'd like…"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-xl border border-clay-200 bg-clay-50 text-clay-500 px-4 py-3 text-[13.5px]">
          {error}
        </div>
      )}
    </div>
  );
}

/* ---------- Step 4 ---------- */

interface SuccessSummary {
  full_name: string;
  email: string;
  phone: string;
  serviceName: string;
  dateLabel: string;
  timeLabel: string;
  notes: string;
}

function Step4({
  success,
  onAgain,
}: {
  success: SuccessSummary;
  onAgain: () => void;
}) {
  return (
    <div className="animate-fadeUp flex-1 flex flex-col items-center text-center justify-center py-8">
      <div className="w-16 h-16 rounded-full bg-sage-100 text-sage-500 flex items-center justify-center mb-6 animate-breathe">
        <Check className="w-7 h-7" />
      </div>
      <h3 className="font-display text-[36px] sm:text-[44px] leading-tight text-ink">
        Your request is in.
      </h3>
      <p role="status" className="mt-3 text-ink-muted max-w-md">
        Thank you, {success.full_name.split(" ")[0]}. Your request has been
        received — the studio will confirm your spot by email at {success.email}.
      </p>

      <div className="mt-8 w-full max-w-md surface p-6 text-left">
        <Row label="Class" value={success.serviceName} />
        <Row label="Date" value={success.dateLabel} />
        <Row label="Time" value={success.timeLabel} />
        <Row label="Phone" value={success.phone} />
        {success.notes && <Row label="Notes" value={success.notes} />}
      </div>

      <button onClick={onAgain} className="mt-8 btn-outline">
        Reserve another class
      </button>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-stone-100 last:border-none">
      <span className="text-[11px] uppercase tracking-wider2 text-stone-400">{label}</span>
      <span className="text-[14px] text-ink text-right">{value}</span>
    </div>
  );
}

/* ---------- Mini calendar ---------- */

function MiniCalendar({
  month,
  onMonthChange,
  selected,
  onSelect,
  businessHours,
  blockedDates,
  today,
}: {
  month: Date;
  onMonthChange: (d: Date) => void;
  selected: Date | null;
  onSelect: (d: Date) => void;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  /** Midnight of the studio's current day (businessToday). */
  today: Date;
}) {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const lastOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);

  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = lastOfMonth.getDate();

  const cells: Array<Date | null> = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), d));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const canGoPrev = !(
    month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  );

  return (
    <div className="surface p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() =>
            canGoPrev &&
            onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
          }
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:bg-stone-100 transition",
            !canGoPrev && "opacity-30 cursor-not-allowed hover:bg-transparent"
          )}
          disabled={!canGoPrev}
          aria-label="Previous month"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="font-display text-[18px] text-ink">
          {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>
        <button
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
          }
          className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:bg-stone-100 transition"
          aria-label="Next month"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="text-center text-[10px] uppercase tracking-wider2 text-stone-400 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} />;
          const isPast = cell < today;
          const bookable = !isPast && isDateBookable({ date: cell, businessHours, blockedDates, now: today });
          const isSelected = !!selected && isSameDay(cell, selected);
          const isToday = isSameDay(cell, today);
          return (
            <button
              key={i}
              onClick={() => bookable && onSelect(cell)}
              disabled={!bookable}
              className={cn(
                "aspect-square rounded-lg text-[13px] flex items-center justify-center relative transition-all",
                isSelected && "bg-ink text-ivory-50 shadow-soft",
                !isSelected && bookable && "text-ink hover:bg-sage-50",
                !bookable && "text-stone-300 cursor-not-allowed",
                isToday && !isSelected && "ring-1 ring-sage-300"
              )}
            >
              {cell.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
