import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// Helper: the user data we send back (never the password)
const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  companyName: user.companyName,
  skills: user.skills,
  resume: user.resume,
});

// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, companyName } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400);
      throw new Error("Name, email, password and role are required");
    }

    if (!["jobseeker", "recruiter"].includes(role)) {
      res.status(400);
      throw new Error("Role must be jobseeker or recruiter");
    }

    if (role === "recruiter" && !companyName) {
      res.status(400);
      throw new Error("Company name is required for recruiters");
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400);
      throw new Error("An account with this email already exists");
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      companyName: role === "recruiter" ? companyName : undefined,
    });

    res.status(201).json({
      ...userResponse(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    // password has select:false, so we must ask for it explicitly
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      "+password"
    );

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }
    if (user.isBlocked) {
      res.status(403);
      throw new Error("Your account has been suspended. Please contact support.");
    }

    res.json({
      ...userResponse(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/auth/me
// @access  Private (any logged-in user)
export const getMe = async (req, res) => {
  res.json(req.user); // set by the protect middleware
};