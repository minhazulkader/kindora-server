
import { Router } from "express";
import {
  getUpcomingEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/events.controller";

const router = Router();

// Public routes
router.get("/", getUpcomingEvents);
router.get("/:id", getEventById);

// Temporary: Authentication protection will be added before final deployment
router.post("/", createEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

export default router;
