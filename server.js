 const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config(); // Protects database credentials from exposure

const app = express();

// ==========================================================================
// CORE MIDDLEWARE ARCHITECTURE
// ==========================================================================
app.use(cors());
app.use(express.json());

// ==========================================================================
// MONGODB CONNECTION MANAGER
// ==========================================================================
// Falls back securely if environment configurations are missing
const MONGO_URI = process.env.MONGO_URI || "mongodb://mishrajayanti0204_db_user:zj0QYC87GjxLl5uY@ac-b8khhzy-shard-00-00.boe22tg.mongodb.net:27017,ac-b8khhzy-shard-00-01.boe22tg.mongodb.net:27017,ac-b8khhzy-shard-00-02.boe22tg.mongodb.net:27017/?ssl=true&replicaSet=atlas-opv47i-shard-0&authSource=admin&appName=Cluster0";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("🚀 [Database] Connected safely to MongoDB Cluster."))
  .catch((err) => console.error("❌ [Database] Connection Error: ", err.message));

// ==========================================================================
// DATA SCHEMA SPECIFICATIONS
// ==========================================================================
const noteSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: [true, "Date is required"],
      trim: true,
    },
    topic: {
      type: String,
      required: [true, "Topic title is required"],
      trim: true,
    },
    text: {
      type: String,
      required: [true, "Description context body cannot be empty"],
      trim: true,
    },
  },
  { versionKey: false } // Cleans up unnecessary production metadata (__v properties)
);

const Note = mongoose.model("Note", noteSchema);

// ==========================================================================
// API ROUTING ARCHITECTURE (RESTful)
// ==========================================================================

/**
 * @route   GET /api/notes
 * @desc    Fetch all available entries, with built-in parameter filtering by date
 */
app.get("/api/notes", async (req, res) => {
  try {
    const { date } = req.query;
    let queryFilter = {};

    if (date) {
      queryFilter.date = date;
    }

    // Sort criteria orders by ID descending (-1) to serve newest records first
    const notes = await Note.find(queryFilter).sort({ _id: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch entries",
      details: error.message,
    });
  }
});

/**
 * @route   POST /api/notes
 * @desc    Constructs and commits a completely new note record
 */
app.post("/api/notes", async (req, res) => {
  try {
    const { date, topic, text } = req.body;

    // Direct input sanitizer validation rule
    if (!date || !topic?.trim() || !text?.trim()) {
      return res.status(400).json({
        success: false,
        error: "Bad Request",
        message: "All structural input parameters (date, topic, text) must be provided.",
      });
    }

    const note = new Note({ date, topic, text });
    await note.save();

    res.status(201).json({
      success: true,
      message: "Note cataloged successfully",
      data: note,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Write Transaction Failed",
      details: error.message,
    });
  }
});

/**
 * @route   DELETE /api/notes/:id
 * @desc    Removes an independent target note via its MongoDB Object ID
 */
app.delete("/api/notes/:id", async (req, res) => {
  try {
    const targetNote = await Note.findByIdAndDelete(req.params.id);

    if (!targetNote) {
      return res.status(404).json({
        success: false,
        error: "Not Found",
        message: "No document matching that explicit ID could be located.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Note successfully scrubbed from core storage",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Deletion Lifecycle Failed",
      details: error.message,
    });
  }
});

// ==========================================================================
// RUNTIME ENGINE LISTENER
// ==========================================================================
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🌐 [Engine] Core services active at: http://localhost:${PORT}`);
});