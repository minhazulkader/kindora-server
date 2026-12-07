import "dotenv/config";
import express, { Request, Response } from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { initializeAuth, getAuth } from "./config/auth.js";
import { connectDB } from "./config/db.js";
import { createAuth } from "./config/auth.js";
import eventsRoutes from "./routes/events.routes.js";
import joinsRoutes from "./routes/joins.routes.js";

const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

const PORT = Number(process.env.PORT) || 5000;

app.get("/", (req: Request, res: Response) => {
  res.status(200).send("Kindora Server is Running!");
});

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    initializeAuth();

    // BetterAuth handler
    app.all("/api/auth/*splat", toNodeHandler(getAuth()));

    app.use(express.json());

    app.use("/api/events", eventsRoutes);
    app.use("/api/joins", joinsRoutes);
    app.listen(PORT, () => {
      console.log(`Kindora server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
