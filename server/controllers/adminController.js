import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import { removeIfUnused } from "../utils/files.js";

// ---------- Helpers ----------
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const str = (v) => (typeof v === "string" ? v.trim().slice(0, 100) : "");

const getPaging = (req) => ({
  page: Math.max(parseInt(req.query.page) || 1, 1),
  limit: Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50),
});

// Turns [{_id:"open",count:3}] into { open: 3, closed: 0 }
const toMap = (rows, keys) =>
  Object.fromEntries(keys.map((k) => [k, rows.find((r) => r._id === k)?.count || 0]));

// Deletes jobs and their applications; returns the resume files that were attached
const deleteJobsCascade = async (jobIds) => {
  const applications = await Application.find({ job: { $in: jobIds } }).select("resume");
  await Application.deleteMany({ job: { $in: jobIds } });
  await Job.deleteMany({ _id: { $in: jobIds } });
  return applications.map((a) => a.resume);
};

// Removes resume files that nothing uses any more
const cleanupFiles = (files) =>
  Promise.all([...new Set(files.filter(Boolean))].map(removeIfUnused));

// ---------- Dashboard ----------
// @route   GET /api/admin/stats
export const getStats = async (req, res, next) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [roleRows, blocked, newThisWeek, jobRows, appRows, recentUsers, recentJobs] =
      await Promise.all([
        User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        User.countDocuments({ isBlocked: true }),
        User.countDocuments({ createdAt: { $gte: weekAgo } }),
        Job.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
        User.find({ role: { $ne: "admin" } })
          .sort({ createdAt: -1 })
          .limit(5)
          .select("name email role companyName createdAt"),
        Job.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select("title companyName status createdAt"),
      ]);

    const users = toMap(roleRows, ["jobseeker", "recruiter", "admin"]);
    const jobs = toMap(jobRows, ["open", "closed"]);
    const applications = toMap(appRows, ["Applied", "Shortlisted", "Rejected", "Hired"]);

    res.json({
      users: {
        ...users,
        total: users.jobseeker + users.recruiter + users.admin,
        blocked,
        newThisWeek,
      },
      jobs: { ...jobs, total: jobs.open + jobs.closed },
      applications: {
        ...applications,
        total: Object.values(applications).reduce((sum, n) => sum + n, 0),
      },
      recentUsers,
      recentJobs,
    });
  } catch (error) {
    next(error);
  }
};

// ---------- Users ----------
// @route   GET /api/admin/users?search=&role=&status=&page=&limit=
export const getUsers = async (req, res, next) => {
  try {
    const search = str(req.query.search);
    const role = str(req.query.role);
    const status = str(req.query.status);
    const { page, limit } = getPaging(req);

    const filter = {};
    if (["jobseeker", "recruiter", "admin"].includes(role)) filter.role = role;
    if (status === "blocked") filter.isBlocked = true;
    if (status === "active") filter.isBlocked = { $ne: true };
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: regex }, { email: regex }, { companyName: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email role isBlocked companyName createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.json({ users, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/admin/users/:id/block      body: { blocked: true | false }
export const setUserBlocked = async (req, res, next) => {
  try {
    const { blocked } = req.body;
    if (typeof blocked !== "boolean") {
      res.status(400);
      throw new Error("blocked must be true or false");
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    if (user.role === "admin") {
      res.status(400);
      throw new Error("Admin accounts cannot be blocked");
    }

    user.isBlocked = blocked;
    await user.save();

    // A suspended company's open jobs are closed so they disappear from the public list.
    // Unblocking does NOT reopen them; the recruiter can reopen from My Jobs.
    if (blocked && user.role === "recruiter") {
      await Job.updateMany({ recruiter: user._id, status: "open" }, { status: "closed" });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyName: user.companyName,
      isBlocked: user.isBlocked,
      createdAt: user.createdAt,
    });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/admin/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    if (user.role === "admin") {
      res.status(400);
      throw new Error("Admin accounts cannot be deleted here");
    }

    let files = [];

    if (user.role === "recruiter") {
      const jobs = await Job.find({ recruiter: user._id }).select("_id");
      files = await deleteJobsCascade(jobs.map((j) => j._id));
    }

    if (user.role === "jobseeker") {
      const applications = await Application.find({ applicant: user._id }).select("resume");
      files = applications.map((a) => a.resume);
      files.push(user.resume); // the saved profile resume
      await Application.deleteMany({ applicant: user._id });
    }

    await user.deleteOne();
    await cleanupFiles(files); // after the user is gone, so "still in use" checks are accurate

    res.json({ message: "User and related data deleted" });
  } catch (error) {
    next(error);
  }
};

// ---------- Jobs ----------
// @route   GET /api/admin/jobs?search=&status=&page=&limit=
export const getAdminJobs = async (req, res, next) => {
  try {
    const search = str(req.query.search);
    const status = str(req.query.status);
    const { page, limit } = getPaging(req);

    const filter = {};
    if (["open", "closed"].includes(status)) filter.status = status;
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: regex }, { companyName: regex }, { location: regex }];
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .select("-description")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("recruiter", "name email isBlocked"),
      Job.countDocuments(filter),
    ]);

    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((j) => j._id) } } },
      { $group: { _id: "$job", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    res.json({
      jobs: jobs.map((j) => ({
        ...j.toObject(),
        applicantCount: countMap.get(j._id.toString()) || 0,
      })),
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/admin/jobs/:id/status      body: { status: "open" | "closed" }
export const updateJobStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["open", "closed"].includes(status)) {
      res.status(400);
      throw new Error("Status must be open or closed");
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    job.status = status;
    await job.save();
    res.json({ _id: job._id, status: job.status });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/admin/jobs/:id
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    const files = await deleteJobsCascade([job._id]);
    await cleanupFiles(files);

    res.json({ message: "Job and its applications deleted" });
  } catch (error) {
    next(error);
  }
};