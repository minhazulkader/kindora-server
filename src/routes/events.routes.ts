
import { Router } from "express";

import {
  getUpcomingEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/events.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public routes
router.get("/", getUpcomingEvents);
router.get("/:id", getEventById);

// Protected routes
router.post("/", requireAuth, createEvent);
router.put("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);

export default router;
