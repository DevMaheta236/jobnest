import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";

const { MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

const run = async () => {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env first.");
    process.exit(1);
  }
  if (ADMIN_PASSWORD.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters.");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(
      existing.role === "admin"
        ? `Admin already exists: ${email}`
        : `A ${existing.role} account already uses ${email}. Choose a different ADMIN_EMAIL.`
    );
  } else {
    // The pre-save hook from Phase 2 hashes the password automatically
    await User.create({
      name: ADMIN_NAME?.trim() || "Administrator",
      email,
      password: ADMIN_PASSWORD,
      role: "admin",
    });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.disconnect();
};

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});