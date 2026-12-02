import express from "express";
import { updateProfile, uploadResume, deleteResume } from "../controllers/userController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.put("/profile", protect, updateProfile);

router.post(
  "/resume",
  protect,
  authorizeRoles("jobseeker"),
  upload.single("resume"),
  uploadResume
);
router.delete("/resume", protect, authorizeRoles("jobseeker"), deleteResume);

export default router;