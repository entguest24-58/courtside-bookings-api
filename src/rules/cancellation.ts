import { HttpError } from "../errors";
import { Booking } from "../store";
import { FULL_REFUND_NOTICE_HOURS, LATE_CANCEL_REFUND } from "./clubRules";
import { round2 } from "./pricing";
import { bookingStart, hoursBetween } from "./time";

/** Refund for cancelling now: full with enough notice, half when late, none once play has started. */
export function refundFor(booking: Booking, now: Date): number {
  if (booking.status === "cancelled") {
    throw new HttpError(409, "already_cancelled", "This booking is already cancelled.");
  }
  const notice = hoursBetween(now, bookingStart(booking.date, booking.startHour));
  if (notice <= 0) {
    throw new HttpError(409, "booking_started", "A booking cannot be cancelled once it has started.");
  }
  if (notice >= FULL_REFUND_NOTICE_HOURS) return booking.price;
  return round2(booking.price * LATE_CANCEL_REFUND);
}
