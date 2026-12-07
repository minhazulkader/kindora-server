
import { Router } from "express";

import {
  joinEvent,
  getJoinedEvents,
} from "../controllers/joins.controller.js";

import { requireJwtAuth } from "../middleware/jwt.middleware.js";

const router = Router();

// Join an event - JWT required
router.post("/:id", requireJwtAuth, joinEvent);

// Get logged-in user's joined events - JWT required
router.get("/", requireJwtAuth, getJoinedEvents);

export default router;
