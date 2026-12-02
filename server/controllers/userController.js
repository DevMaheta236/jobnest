import User from "../models/User.js";
import { removeFile, removeIfUnused } from "../utils/files.js";

const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean).slice(0, 20);
  }
  if (typeof skills === "string") {
    return skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 20);
  }
  return undefined;
};



// @route   PUT /api/users/profile
// @access  Private (any role)
export const updateProfile = async (req, res, next) => {
  try {
    const user = req.user;

    // Each role may only change its own set of fields.
    // email, role and password can NOT be changed here.
    const common = ["name", "phone", "location"];
    const seekerFields = ["headline", "bio", "experience", "education"];
    const recruiterFields = ["companyName", "companyWebsite", "companyDescription"];

    const roleFields =
      user.role === "jobseeker" ? seekerFields :
      user.role === "recruiter" ? recruiterFields : [];

    const allowed = [...common, ...roleFields];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) user[field] = req.body[field];
    });

    if (user.role === "jobseeker" && req.body.skills !== undefined) {
      user.skills = normalizeSkills(req.body.skills);
    }

    if (!user.name || !user.name.trim()) {
      res.status(400);
      throw new Error("Name is required");
    }
    if (user.role === "recruiter" && (!user.companyName || !user.companyName.trim())) {
      res.status(400);
      throw new Error("Company name is required");
    }

    const updated = await user.save(); // schema validation runs again
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/users/resume
// @access  Job Seeker
export const uploadResume = async (req, res, next) => {
  let saved = false;
  try {
    if (!req.file) {
      res.status(400);
      throw new Error("Please choose a resume file");
    }

    const oldPath = req.user.resume;
    req.user.resume = `/uploads/resumes/${req.file.filename}`;
    await req.user.save();
    saved = true;

    await removeIfUnused(oldPath); // clean up the replaced file
    res.json({ resume: req.user.resume });
  } catch (error) {
    if (!saved && req.file) removeFile(`/uploads/resumes/${req.file.filename}`);
    next(error);
  }
};

// @route   DELETE /api/users/resume
// @access  Job Seeker
export const deleteResume = async (req, res, next) => {
  try {
    const oldPath = req.user.resume;
    req.user.resume = undefined;
    await req.user.save();

    await removeIfUnused(oldPath);
    res.json({ message: "Resume removed" });
  } catch (error) {
    next(error);
  }
};