import express, { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { membersRouter } from "./routes/members";
import { courtsRouter } from "./routes/courts";
import { quotesRouter } from "./routes/quotes";
import { bookingsRouter } from "./routes/bookings";
import { HttpError } from "./errors";

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/members", membersRouter);
  app.use("/courts", courtsRouter);
  app.use("/quotes", quotesRouter);
  app.use("/bookings", bookingsRouter);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ZodError) {
      return res.status(400).json({ error: "validation_failed", details: err.issues });
    }
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.code, message: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: "internal_error" });
  });
  return app;
}
