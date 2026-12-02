import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Checks that the request has a valid token
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not authorized, no token");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error("User no longer exists");
    }
    if (user.isBlocked) {
      res.status(401);
      throw new Error("Your account has been suspended. Please contact support.");
    }

    req.user = user; // available in every controller after this
    next();
  } catch (error) {
    // Expired / tampered tokens land here too
    if (res.statusCode === 200) res.status(401);
    next(error);
  }
};

// Restricts a route to specific roles: authorizeRoles("recruiter")
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`Access denied: ${req.user.role}s cannot do this`)
      );
    }
    next();
  };
};