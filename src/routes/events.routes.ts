
import { Router } from "express";

import {
  getUpcomingEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/events.controller.js";

import { requireJwtAuth } from "../middleware/jwt.middleware.js";

const router = Router();

// Public routes
router.get("/", getUpcomingEvents);
router.get("/:id", getEventById);

// Protected routes - JWT required
router.post("/", requireJwtAuth, createEvent);
router.put("/:id", requireJwtAuth, updateEvent);
router.delete("/:id", requireJwtAuth, deleteEvent);

export default router;
