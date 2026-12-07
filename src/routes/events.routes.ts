
import { Router } from "express";

import {
  getUpcomingEvents,
  getEventById,
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/events.controller.js";

import { requireJwtAuth } from "../middleware/jwt.middleware.js";

const router = Router();

// Public routes
router.get("/", getUpcomingEvents);

// Protected routes - JWT required
// Keep /my-events before /:id
router.get("/my-events", requireJwtAuth, getMyEvents);

router.post("/", requireJwtAuth, createEvent);
router.put("/:id", requireJwtAuth, updateEvent);
router.delete("/:id", requireJwtAuth, deleteEvent);

// Public event details
router.get("/:id", getEventById);

export default router;
