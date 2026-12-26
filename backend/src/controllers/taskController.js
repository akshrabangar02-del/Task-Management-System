const Task = require("../models/Task");

// GET /api/tasks - return all tasks, newest first.
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch tasks." });
  }
};

// POST /api/tasks - create a task.
exports.createTask = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    if (!title) return res.status(400).json({ message: "Title is required." });

    const task = await Task.create({
      title,
      description: req.body.description || "",
      status: req.body.status || "Pending"
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: error.message || "Unable to create task." });
  }
};

// PUT /api/tasks/:id - update a task.
exports.updateTask = async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    if (!title) return res.status(400).json({ message: "Title is required." });

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description: req.body.description || "",
        status: req.body.status || "Pending"
      },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json(task);
  } catch (error) {
    const status = error.name === "CastError" ? 400 : 400;
    res.status(status).json({ message: error.message || "Unable to update task." });
  }
};

// DELETE /api/tasks/:id - delete a task.
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted successfully." });
  } catch (error) {
    res.status(400).json({ message: "Invalid task ID." });
  }
};
