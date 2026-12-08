import { Router } from "express";
import { z } from "zod";
import { HttpError } from "../errors";
import { bookings, members, nextId } from "../store";

const MemberInput = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  tier: z.enum(["standard", "premium"]).default("standard"),
});

export const membersRouter = Router();

membersRouter.post("/", (req, res) => {
  const input = MemberInput.parse(req.body);
  const email = input.email.toLowerCase();
  if ([...members.values()].some((m) => m.email === email)) {
    throw new HttpError(409, "email_taken", "A member with this email already exists.");
  }
  const member = { id: nextId("mem"), ...input, email, createdAt: new Date().toISOString() };
  members.set(member.id, member);
  res.status(201).json(member);
});

membersRouter.get("/:id", (req, res) => {
  const member = members.get(req.params.id);
  if (!member) throw new HttpError(404, "member_not_found", "No such member.");
  res.json(member);
});

membersRouter.get("/:id/bookings", (req, res) => {
  if (!members.has(req.params.id)) throw new HttpError(404, "member_not_found", "No such member.");
  res.json([...bookings.values()].filter((b) => b.memberId === req.params.id));
});
