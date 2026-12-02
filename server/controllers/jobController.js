import Job from "../models/Job.js";
import Application from "../models/Application.js";

// ---------- Helpers ----------

// Makes user search text safe to use inside a regular expression
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Accepts ["React","Node"] or "React, Node" and returns a clean array
const normalizeSkills = (skills) => {
  if (Array.isArray(skills)) {
    return skills.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof skills === "string") {
    return skills.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return undefined;
};

const isOwner = (job, user) => job.recruiter.toString() === user._id.toString();

// ---------- Controllers ----------

// @route   POST /api/jobs
// @access  Recruiter
export const createJob = async (req, res, next) => {
  try {
    const {
      title, description, companyName, location, jobType, workMode,
      salaryMin, salaryMax, experienceRequired, skills, openings, deadline,
    } = req.body;

    if (!title || !description || !location) {
      res.status(400);
      throw new Error("Title, description and location are required");
    }

    if (salaryMin != null && salaryMax != null && Number(salaryMax) < Number(salaryMin)) {
      res.status(400);
      throw new Error("Maximum salary cannot be less than minimum salary");
    }

    const job = await Job.create({
      recruiter: req.user._id,                       // taken from the token, never from the body
      title,
      description,
      companyName: companyName || req.user.companyName,
      location,
      jobType,
      workMode,
      salaryMin,
      salaryMax,
      experienceRequired,
      skills: normalizeSkills(skills),
      openings,
      deadline,
    });

    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/jobs?keyword=&location=&jobType=&workMode=&minSalary=&sort=&page=&limit=
// @access  Public
export const getJobs = async (req, res, next) => {
  try {
    const { keyword, location, jobType, workMode, minSalary, sort } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    // Only show open jobs whose deadline has not passed
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const conditions = [
      { status: "open" },
      {
        $or: [
          { deadline: { $exists: false } },
          { deadline: null },
          { deadline: { $gte: startOfToday } },
        ],
      },
    ];

    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword.trim()), "i");
      conditions.push({
        $or: [{ title: regex }, { companyName: regex }, { skills: regex }],
      });
    }
    if (location) {
      conditions.push({ location: new RegExp(escapeRegex(location.trim()), "i") });
    }
    if (jobType) conditions.push({ jobType });
    if (workMode) conditions.push({ workMode });
    if (minSalary) conditions.push({ salaryMax: { $gte: Number(minSalary) } });

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      salary: { salaryMax: -1 },
    };

    const filter = { $and: conditions };

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .select("-description")                       // keep list responses light
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((page - 1) * limit)
        .limit(limit),
      Job.countDocuments(filter),
    ]);

    res.json({ jobs, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "recruiter",
      "name companyName companyWebsite companyDescription companyLogo"
    );

    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    res.json(job);
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/jobs/my-jobs
// @access  Recruiter
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });

    // Count applicants for each of these jobs in one query
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: "$job", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    const result = jobs.map((job) => ({
      ...job.toObject(),
      applicantCount: countMap.get(job._id.toString()) || 0,
    }));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/jobs/:id
// @access  Recruiter (owner only)
export const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (!isOwner(job, req.user)) {
      res.status(403);
      throw new Error("You can only edit your own jobs");
    }

    // Only these fields can be changed (blocks tampering with `recruiter`, etc.)
    const allowed = [
      "title", "description", "companyName", "location", "jobType", "workMode",
      "salaryMin", "salaryMax", "experienceRequired", "openings", "deadline", "status",
    ];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    if (req.body.skills !== undefined) job.skills = normalizeSkills(req.body.skills);

    if (job.salaryMin != null && job.salaryMax != null && job.salaryMax < job.salaryMin) {
      res.status(400);
      throw new Error("Maximum salary cannot be less than minimum salary");
    }

    const updated = await job.save(); // runs schema validation again
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/jobs/:id
// @access  Recruiter (owner only)
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (!isOwner(job, req.user)) {
      res.status(403);
      throw new Error("You can only delete your own jobs");
    }

    await Application.deleteMany({ job: job._id }); // no orphaned applications
    await job.deleteOne();

    res.json({ message: "Job and its applications deleted" });
  } catch (error) {
    next(error);
  }
};