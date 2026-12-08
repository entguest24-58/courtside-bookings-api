import { z } from "zod";
import { HttpError } from "../errors";
import { courts, members } from "../store";

export const BookingInput = z.object({
  memberId: z.string(),
  courtId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  startHour: z.number().int().min(0).max(23),
  hours: z.number().int(),
});

export function resolve(input: z.infer<typeof BookingInput>) {
  const member = members.get(input.memberId);
  if (!member) throw new HttpError(404, "member_not_found", "No such member.");
  const court = courts.get(input.courtId);
  if (!court) throw new HttpError(404, "court_not_found", "No such court.");
  return { member, court };
}
