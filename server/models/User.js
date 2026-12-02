import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // ---------- Common fields (both roles) ----------
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // never returned in queries unless asked for
    },
    role: {
      type: String,
      enum: ["jobseeker", "recruiter","admin"],
      required: true,
    },
    isBlocked: { type: Boolean, default: false },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },

    // ---------- Job Seeker fields ----------
    headline: { type: String, trim: true },   // e.g. "MERN Stack Developer"
    bio: { type: String, maxlength: 500 },
    skills: [{ type: String, trim: true }],
    experience: { type: String },              // e.g. "2 years"
    education: { type: String },
    resume: { type: String },                  // file path, set in upload phase

    // ---------- Recruiter fields ----------
    companyName: { type: String, trim: true },
    companyWebsite: { type: String, trim: true },
    companyDescription: { type: String, maxlength: 1000 },
    companyLogo: { type: String },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Hash the password before saving (only if it changed)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare a typed password with the stored hash (used at login)
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);