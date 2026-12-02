import express from "express";
import {
  applyToJob,
  getMyApplications,
  withdrawApplication,
  getJobApplicants,
  updateApplicationStatus,
  getRecruiterOverview
} from "../controllers/applicationController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Job seeker
router.get("/my", protect, authorizeRoles("jobseeker"), getMyApplications);
router.post(
  "/:jobId",
  protect,
  authorizeRoles("jobseeker"),
  upload.single("resume"),        // field name must be "resume"
  applyToJob
);
router.delete("/:id", protect, authorizeRoles("jobseeker"), withdrawApplication);

// Recruiter
router.get("/job/:jobId", protect, authorizeRoles("recruiter"), getJobApplicants);
router.put("/:id/status", protect, authorizeRoles("recruiter"), updateApplicationStatus);
router.get("/recruiter/overview", protect, authorizeRoles("recruiter"), getRecruiterOverview);

export default router;