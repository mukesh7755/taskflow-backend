import Task from "../models/Task.js";

export const createTask = async (req, res) => {
  const task = await Task.create({
    ...req.body,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: task,
  });
};

export const getTasks = async (req, res) => {
  const { status, search, page = 1, limit = 5 } = req.query;

  let query = { user: req.user._id };

  if (status) query.status = status;
  if (search) query.title = { $regex: search, $options: "i" };

  const tasks = await Task.find(query)
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  const total = await Task.countDocuments(query);

  res.json({
    success: true,
    total,
    page: Number(page),
    pages: Math.ceil(total / limit),
    data: tasks,
  });
};

export const updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task)
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });

  if (task.user.toString() !== req.user._id.toString())
    return res.status(401).json({
      success: false,
      message: "Not authorized",
    });

  const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  res.json({
    success: true,
    data: updated,
  });
};

export const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task)
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });

  if (task.user.toString() !== req.user._id.toString())
    return res.status(401).json({
      success: false,
      message: "Not authorized",
    });

  await task.deleteOne();

  res.json({
    success: true,
    message: "Task deleted",
  });
};

export const getTaskAnalytics = async (req, res) => {
  const userId = req.user._id;

  const total = await Task.countDocuments({ user: userId });
  const completed = await Task.countDocuments({ user: userId, status: "done" });
  const pending = await Task.countDocuments({ user: userId, status: "todo" });
  const inProgress = await Task.countDocuments({
    user: userId,
    status: "in-progress",
  });

  res.json({
    success: true,
    data: {
      total,
      completed,
      pending,
      inProgress,
    },
  });
};
