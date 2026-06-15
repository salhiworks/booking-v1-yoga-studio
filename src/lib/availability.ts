import type {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from "@/types/database";
import {
  combineDateAndTime,
  formatHourLabel,
  isSameDay,
  toDbDate,
} from "@/lib/utils";

interface BuildSlotsInput {
  date: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: Appointment[];
  settings: BusinessSettings | null;
}

/**
 * Generate available booking slots for a date and a service.
 *
 * Implements:
 *  - business_hours per weekday
 *  - service duration (services.duration_minutes)
 *  - business_settings.slot_interval_minutes
 *  - business_settings.booking_notice_hours
 *  - blocked_dates skipped entirely
 *  - existing appointments overlap (ignores cancelled)
 *  - overlap rule: new_start < existing_end AND new_end > existing_start
 */
export function buildAvailableSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
}: BuildSlotsInput): TimeSlot[] {
  if (!service) return [];

  const dateStr = toDbDate(date);

  // Skip blocked dates entirely
  if (blockedDates.some((b) => b.blocked_date === dateStr)) {
    return [];
  }

  const weekday = date.getDay();
  const hour = businessHours.find((h) => h.weekday === weekday);
  if (!hour || !hour.is_open) return [];

  const slotInterval = Math.max(5, settings?.slot_interval_minutes ?? 30);
  const noticeHours = Math.max(0, settings?.booking_notice_hours ?? 0);
  const noticeMs = noticeHours * 60 * 60 * 1000;
  const now = new Date();
  const earliestStart = new Date(now.getTime() + noticeMs);

  const dayStart = combineDateAndTime(dateStr, hour.start_time);
  const dayEnd = combineDateAndTime(dateStr, hour.end_time);

  if (Number.isNaN(dayStart.getTime()) || Number.isNaN(dayEnd.getTime())) {
    return [];
  }

  // Filter relevant appointments for this date (ignore cancelled)
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateStr && a.status !== "cancelled"
  );

  const intervalMs = slotInterval * 60 * 1000;
  const durationMs = service.duration_minutes * 60 * 1000;

  const slots: TimeSlot[] = [];

  for (
    let cursor = dayStart.getTime();
    cursor + durationMs <= dayEnd.getTime();
    cursor += intervalMs
  ) {
    const start = new Date(cursor);
    const end = new Date(cursor + durationMs);

    // Respect booking notice
    if (start.getTime() < earliestStart.getTime()) continue;

    // Overlap with any existing appointment
    const conflicts = dayAppointments.some((a) => {
      const aStart = combineDateAndTime(a.appointment_date, a.start_time);
      const aEnd = combineDateAndTime(a.appointment_date, a.end_time);
      return start.getTime() < aEnd.getTime() && end.getTime() > aStart.getTime();
    });
    if (conflicts) continue;

    slots.push({
      start,
      end,
      label: formatHourLabel(start),
    });
  }

  return slots;
}

/** Quick check: is this date generally bookable (open + not blocked + has any future slot today/future)? */
export function isDateBookable({
  date,
  businessHours,
  blockedDates,
}: {
  date: Date;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
}): boolean {
  const dateStr = toDbDate(date);
  if (blockedDates.some((b) => b.blocked_date === dateStr)) return false;
  const hour = businessHours.find((h) => h.weekday === date.getDay());
  if (!hour || !hour.is_open) return false;
  // do not allow past dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const probe = new Date(date);
  probe.setHours(0, 0, 0, 0);
  if (probe < today) return false;
  // allow today even if some slots have passed — same-day picks are validated by notice rule
  if (isSameDay(probe, today)) return true;
  return true;
}
