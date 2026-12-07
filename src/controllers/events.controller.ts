
import { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

type AuthUser = {
  id: string;
  email: string;
};

const getAuthenticatedUser = (res: Response): AuthUser | null => {
  const user = res.locals.user as AuthUser | undefined;

  if (!user?.id || !user?.email) {
    return null;
  }

  return user;
};

const getValidObjectId = (id: string | string[]): ObjectId | null => {
  if (typeof id !== "string" || !ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
};

const getEventsCollection = () => {
  return getDB().collection("events");
};

// Get all upcoming events
export const getUpcomingEvents = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const events = await getEventsCollection()
      .find({ date: { $gte: new Date().toISOString() } })
      .sort({ date: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    console.error("Get events error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch events",
    });
  }
};

// Get single event by ID
export const getEventById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const eventId = getValidObjectId(req.params.id);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const event = await getEventsCollection().findOne({
      _id: eventId,
    });

    if (!event) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Get event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch event",
    });
  }
};

// Create new event
export const createEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = getAuthenticatedUser(res);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const { title, description, type, image, location, date } = req.body;

    if (!title || !description || !type || !image || !location || !date) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
      return;
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
      res.status(400).json({
        success: false,
        message: "Event date must be in the future",
      });
      return;
    }

    const event = {
      title: String(title).trim(),
      description: String(description).trim(),
      type: String(type).trim(),
      image: String(image).trim(),
      location: String(location).trim(),
      date: eventDate.toISOString(),
      creatorId: user.id,
      creatorEmail: user.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };

    const result = await getEventsCollection().insertOne(event);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: {
        _id: result.insertedId,
        ...event,
      },
    });
  } catch (error) {
    console.error("Create event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create event",
    });
  }
};

// Update event - Only the creator can update
export const updateEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = getAuthenticatedUser(res);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const eventId = getValidObjectId(req.params.id);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const allowedFields = [
      "title",
      "description",
      "type",
      "image",
      "location",
      "date",
    ];

    const updates: Record<string, string> = {};

    for (const field of allowedFields) {
      const value = req.body[field];

      if (value !== undefined) {
        if (typeof value !== "string" || !value.trim()) {
          res.status(400).json({
            success: false,
            message: `Invalid value for ${field}`,
          });
          return;
        }

        updates[field] = value.trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    if (updates.date) {
      const eventDate = new Date(updates.date);

      if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
        res.status(400).json({
          success: false,
          message: "Event date must be in the future",
        });
        return;
      }

      updates.date = eventDate.toISOString();
    }

    const result = await getEventsCollection().updateOne(
      {
        _id: eventId,
        $or: [
          { creatorId: user.id },
          { creatorEmail: user.email.toLowerCase() },
        ],
      },
      { $set: updates },
    );

    if (result.matchedCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
    });
  } catch (error) {
    console.error("Update event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update event",
    });
  }
};

// Delete event - Only the creator can delete
export const deleteEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = getAuthenticatedUser(res);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const eventId = getValidObjectId(req.params.id);

    if (!eventId) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await getEventsCollection().deleteOne({
      _id: eventId,
      $or: [
        { creatorId: user.id },
        { creatorEmail: user.email.toLowerCase() },
      ],
    });

    if (result.deletedCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Delete event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete event",
    });
  }
};


// Get events created by the logged-in user
export const getMyEvents = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = res.locals.user;

    if (!user?.id || !user?.email) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const myEvents = await getDB()
      .collection("events")
      .find({
        $or: [
          { creatorId: user.id },
          { creatorEmail: user.email.toLowerCase() },
        ],
      })
      .sort({ date: 1 })
      .toArray();

    res.status(200).json({
      success: true,
      data: myEvents,
    });
  } catch (error) {
    console.error("Get my events error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch your events",
    });
  }
};
