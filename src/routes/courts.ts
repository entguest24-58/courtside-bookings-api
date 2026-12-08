import { Router } from "express";
import { courts } from "../store";

export const courtsRouter = Router();

courtsRouter.get("/", (_req, res) => {
  res.json([...courts.values()]);
});
