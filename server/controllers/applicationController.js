import fs from "fs";
import path from "path";
import Application from "../models/Application.js";
import Job from "../models/Job.js";

const STATUSES = ["Applied", "Shortlisted", "Rejected", "Hired"];

// Deletes a stored resume file (only files inside /uploads/)
const removeFile = (filePath) => {
  if (!filePath || !filePath.startsWith("/uploads/")) return;
  fs.unlink(path.join(process.cwd(), filePath), () => {}); // ignore errors
};

// @route   POST /api/applications/:jobId
// @access  Job Seeker
export const applyToJob = async (req, res, next) => {
  let application;
  const uploadedPath = req.file ? `/uploads/resumes/${req.file.filename}` : null;

  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    if (job.status !== "open") {
      res.status(400);
      throw new Error("This job is no longer accepting applications");
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (job.deadline && job.deadline < startOfToday) {
      res.status(400);
      throw new Error("The application deadline for this job has passed");
    }

    const existing = await Application.findOne({
      job: job._id,
      applicant: req.user._id,
    });
    if (existing) {
      res.status(400);
      throw new Error("You have already applied to this job");
    }

    // Use the uploaded file, or fall back to the resume saved on the profile
    const resume = uploadedPath || req.user.resume;
    if (!resume) {
      res.status(400);
      throw new Error("Please upload a resume to apply");
    }

    application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      resume,
      coverLetter: req.body.coverLetter,
    });

    res.status(201).json(application);
  } catch (error) {
    // Don't leave an orphan file behind if the application wasn't saved
    if (!application) removeFile(uploadedPath);
    next(error);
  }
};

// @route   GET /api/applications/my
// @access  Job Seeker
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate("job", "title companyName location jobType workMode status")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/applications/:id
// @access  Job Seeker (own application, status "Applied" only)
export const withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application || application.applicant.toString() !== req.user._id.toString()) {
      res.status(404);
      throw new Error("Application not found");
    }

    if (application.status !== "Applied") {
      res.status(400);
      throw new Error(`Cannot withdraw an application that is already ${application.status}`);
    }

    // Delete the file only if it was uploaded just for this application
    if (application.resume !== req.user.resume) removeFile(application.resume);

    await application.deleteOne();
    res.json({ message: "Application withdrawn" });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/applications/job/:jobId?status=Shortlisted
// @access  Recruiter (job owner)
export const getJobApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (job.recruiter.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only view applicants for your own jobs");
    }

    const filter = { job: job._id };
    if (req.query.status && STATUSES.includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const applications = await Application.find(filter)
      .populate(
        "applicant",
        "name email phone location headline skills experience education"
      )
      .sort({ createdAt: -1 });

    res.json({
      job: {
        _id: job._id,
        title: job.title,
        companyName: job.companyName,
        status: job.status,
      },
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/applications/:id/status
// @access  Recruiter (job owner)
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${STATUSES.join(", ")}`);
    }

    const application = await Application.findById(req.params.id).populate(
      "job",
      "recruiter title"
    );

    if (!application || !application.job) {
      res.status(404);
      throw new Error("Application not found");
    }
    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only update applicants of your own jobs");
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/applications/recruiter/overview
// @access  Recruiter
export const getRecruiterOverview = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).select("_id");
    const jobIds = jobs.map((j) => j._id);

    const [byStatus, recent] = await Promise.all([
      Application.aggregate([
        { $match: { job: { $in: jobIds } } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Application.find({ job: { $in: jobIds } })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("applicant", "name headline")
        .populate("job", "title"),
    ]);

    const counts = { Applied: 0, Shortlisted: 0, Rejected: 0, Hired: 0 };
    byStatus.forEach((s) => {
      counts[s._id] = s.count;
    });
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

    res.json({ counts, total, recent });
  } catch (error) {
    next(error);
  }
};