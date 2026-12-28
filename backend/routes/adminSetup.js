
const express = require("express");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");
const User = require("../models/User");

const router = express.Router();

const setupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many setup attempts. Try again later."
  }
});

router.post("/", setupLimiter, async (req, res) => {
  try {
    const setupKey = req.headers["x-admin-setup-key"];
    const expectedKey = process.env.ADMIN_SETUP_KEY;

    if (
      typeof setupKey !== "string" ||
      typeof expectedKey !== "string" ||
      !expectedKey ||
      Buffer.byteLength(setupKey) !== Buffer.byteLength(expectedKey) ||
      !crypto.timingSafeEqual(
        Buffer.from(setupKey),
        Buffer.from(expectedKey)
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Invalid setup authorization."
      });
    }

    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "An administrator account already exists."
      });
    }

    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid account details."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 2 to 80 characters."
      });
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanEmail.length > 254
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address."
      });
    }

    if (password.length < 12 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must contain 12 to 72 characters."
      });
    }

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered."
      });
    }

    await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: "admin",
      isVerified: true
    });

    return res.status(201).json({
      success: true,
      message: "First administrator account created successfully. You can now log in."
    });

  } catch (error) {
    console.error("Admin setup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create administrator account."
    });
  }
});

module.exports = router;
