import express from "express";
import {
  getStats,
  getUsers,
  setUserBlocked,
  deleteUser,
  getAdminJobs,
  updateJobStatus,
  deleteJob,
} from "../controllers/adminController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Every route in this file requires a logged-in admin
router.use(protect, authorizeRoles("admin"));

router.get("/stats", getStats);

router.get("/users", getUsers);
router.put("/users/:id/block", setUserBlocked);
router.delete("/users/:id", deleteUser);

router.get("/jobs", getAdminJobs);
router.put("/jobs/:id/status", updateJobStatus);
router.delete("/jobs/:id", deleteJob);

export default router;