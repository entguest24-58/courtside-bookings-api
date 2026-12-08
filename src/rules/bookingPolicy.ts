import { HttpError } from "../errors";
import { Booking, bookings, Member } from "../store";
import {
  BOOKING_WINDOW_DAYS,
  CLOSING_HOUR,
  MAX_HOURS,
  MAX_UPCOMING_BOOKINGS,
  MIN_HOURS,
  OPENING_HOUR,
} from "./clubRules";
import { bookingStart, hoursBetween } from "./time";

/** Checks every booking rule; throws an HttpError naming the first rule broken. */
export function assertCanBook(member: Member, courtId: string, date: string, startHour: number, hours: number, now: Date) {
  if (hours < MIN_HOURS || hours > MAX_HOURS) {
    throw new HttpError(422, "invalid_duration", `Bookings are ${MIN_HOURS} to ${MAX_HOURS} hours long.`);
  }
  if (startHour < OPENING_HOUR || startHour + hours > CLOSING_HOUR) {
    throw new HttpError(422, "outside_opening_hours", `Courts can be booked from ${OPENING_HOUR}:00 and must be free by ${CLOSING_HOUR}:00.`);
  }
  const start = bookingStart(date, startHour);
  if (start.getTime() <= now.getTime()) {
    throw new HttpError(422, "start_in_past", "A booking must start in the future.");
  }
  const windowDays = BOOKING_WINDOW_DAYS[member.tier];
  if (hoursBetween(now, start) > windowDays * 24) {
    throw new HttpError(422, "outside_booking_window", `${member.tier} members can book up to ${windowDays} days ahead.`);
  }
  const upcoming = upcomingBookings(member.id, now);
  if (upcoming.length >= MAX_UPCOMING_BOOKINGS[member.tier]) {
    throw new HttpError(409, "too_many_upcoming_bookings", `${member.tier} members can hold ${MAX_UPCOMING_BOOKINGS[member.tier]} upcoming bookings.`);
  }
  if (overlapsExisting(courtId, date, startHour, hours)) {
    throw new HttpError(409, "court_taken", "That court is already booked for part of this time.");
  }
}

export function upcomingBookings(memberId: string, now: Date): Booking[] {
  return [...bookings.values()].filter(
    (b) => b.memberId === memberId && b.status === "confirmed" && bookingStart(b.date, b.startHour).getTime() > now.getTime(),
  );
}

function overlapsExisting(courtId: string, date: string, startHour: number, hours: number): boolean {
  return [...bookings.values()].some(
    (b) =>
      b.courtId === courtId &&
      b.date === date &&
      b.status === "confirmed" &&
      startHour < b.startHour + b.hours &&
      b.startHour < startHour + hours,
  );
}
