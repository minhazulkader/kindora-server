const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion } = require("mongodb");

const app = express();

app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;

const client = new MongoClient(process.env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("kindoraDB");
    const eventsCollection = db.collection("events");

    app.get("/", (req, res) => {
      res.send("Kindora Server is Running!");
    });

    // Get all upcoming events
    app.get("/api/events", async (req, res) => {
      try {
        const events = await eventsCollection
          .find({ date: { $gte: new Date().toISOString() } })
          .sort({ date: 1 })
          .toArray();

        res.send(events);
      } catch (error) {
        res.status(500).send({ message: "Failed to fetch events" });
      }
    });

    app.get("/api/events/:id", async (req, res) => {
      try {
        const { ObjectId } = require("mongodb");
        const event = await eventsCollection.findOne({
          _id: new ObjectId(req.params.id),
        });

        if (!event) {
          return res.status(404).send({ message: "Event not found" });
        }

        res.send(event);
      } catch (error) {
        res.status(400).send({ message: "Invalid event ID" });
      }
    });

    // Create event
    app.post("/api/events", async (req, res) => {
      try {
        const event = req.body;
        const result = await eventsCollection.insertOne(event);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "Failed to create event" });
      }
    });

    app.listen(port, () => {
      console.log(`Kindora server running on port ${port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}

run();
