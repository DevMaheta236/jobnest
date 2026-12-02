import express from "express";
import {
  createJob, getJobs, getJobById, getMyJobs, updateJob, deleteJob,
} from "../controllers/jobController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getJobs);
router.post("/", protect, authorizeRoles("recruiter"), createJob);

// IMPORTANT: this must come BEFORE "/:id"
router.get("/my-jobs", protect, authorizeRoles("recruiter"), getMyJobs);

router.get("/:id", getJobById);
router.put("/:id", protect, authorizeRoles("recruiter"), updateJob);
router.delete("/:id", protect, authorizeRoles("recruiter"), deleteJob);

export default router;