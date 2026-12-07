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

// Join an event
export const joinEvent = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = getAuthenticatedUser(res);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const eventId = req.params.id;

    if (typeof eventId !== "string" || !ObjectId.isValid(eventId)) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const db = getDB();

    const event = await db.collection("events").findOne({
      _id: new ObjectId(eventId),
    });

    if (!event) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    const joinsCollection = db.collection("joins");

    const existingJoin = await joinsCollection.findOne({
      eventId: new ObjectId(eventId),
      userId: user.id,
    });

    if (existingJoin) {
      res.status(409).json({
        success: false,
        message: "You have already joined this event",
      });
      return;
    }

    const joinData = {
      eventId: new ObjectId(eventId),
      userId: user.id,
      userEmail: user.email.toLowerCase(),
      joinedAt: new Date().toISOString(),
    };

    const result = await joinsCollection.insertOne(joinData);

    res.status(201).json({
      success: true,
      message: "Event joined successfully",
      data: {
        _id: result.insertedId,
        ...joinData,
      },
    });
  } catch (error) {
    console.error("Join event error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to join event",
    });
  }
};

// Get logged-in user's joined events
export const getJoinedEvents = async (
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

    const joinedEvents = await getDB()
      .collection("joins")
      .aggregate([
        {
          $match: {
            userId: user.id,
          },
        },
        {
          $lookup: {
            from: "events",
            localField: "eventId",
            foreignField: "_id",
            as: "event",
          },
        },
        {
          $unwind: "$event",
        },
        {
          $sort: {
            "event.date": 1,
          },
        },
      ])
      .toArray();

    res.status(200).json({
      success: true,
      data: joinedEvents,
    });
  } catch (error) {
    console.error("Get joined events error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch joined events",
    });
  }
};
