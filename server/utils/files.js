import fs from "fs";
import path from "path";
import Application from "../models/Application.js";
import User from "../models/User.js";

const uploadsRoot = path.resolve(process.cwd(), "uploads");

// Deletes a stored file. Refuses anything outside the /uploads folder.
export const removeFile = (filePath) => {
  if (!filePath || !filePath.startsWith("/uploads/")) return;
  const full = path.resolve(process.cwd(), "." + filePath);
  if (!full.startsWith(uploadsRoot + path.sep)) return;
  fs.unlink(full, () => {}); // ignore errors (file may already be gone)
};

// Deletes the file only if no application and no profile still points to it
export const removeIfUnused = async (filePath) => {
  if (!filePath) return;
  const [usedByApplication, usedByProfile] = await Promise.all([
    Application.exists({ resume: filePath }),
    User.exists({ resume: filePath }),
  ]);
  if (!usedByApplication && !usedByProfile) removeFile(filePath);
};