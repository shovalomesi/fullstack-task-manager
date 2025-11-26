const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Task = require("./models/task");

const app = express();

app.use(cors());
app.use(express.json());

// ===== MongoDB connection =====

const MONGODB_URI = "mongodb+srv://shomesi_db_user:So140993!@cluster0.ukyrxwt.mongodb.net/?appName=Cluster0";

mongoose
  .connect(MONGODB_URI, { dbName: "tasks_db" })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ===== Routes =====

// GET /tasks - get all tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find({});
    res.json(tasks);
  } catch (err) {
    console.error("GET /tasks error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /tasks - create a new task
app.post("/tasks", async (req, res) => {
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }

  try {
    const task = new Task({ title });
    const saved = await task.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("POST /tasks error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// PUT /tasks/:id - update task title
app.put("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { title, completed },
      { new: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(updatedTask);

  } catch (err) {
    console.error("Error updating task:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /tasks/:id - delete task
app.delete("/tasks/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const deleted = await Task.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted" });
  } catch (err) {
    console.error("DELETE /tasks/:id error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
