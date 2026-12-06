
import "dotenv/config";
import eventsRoutes from "./routes/events.routes";
import express, { Request, Response } from "express";
import cors from "cors";
import { connectDB } from "./config/db";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/events", eventsRoutes);
const PORT = Number(process.env.PORT) || 5000;

// Health check route
app.get("/", (req: Request, res: Response) => {
  res.status(200).send("Kindora Server is Running!");
});

// Start server
const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Kindora server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
