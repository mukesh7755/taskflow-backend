import express from "express";
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  getTaskAnalytics,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(protect, getTasks).post(protect, createTask);

router.route("/analytics").get(protect, getTaskAnalytics);

router.route("/:id").put(protect, updateTask).delete(protect, deleteTask);

export default router;
