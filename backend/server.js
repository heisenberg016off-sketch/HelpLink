
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");

const app = express();

app.use(helmet());

app.use(cors({
  origin: [
    "https://helplink-pearl.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:5500"
  ]
}));

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to HELPLINK Backend API!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Not connected"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected user profile routes
app.use("/api/user", userRoutes);

// Database connection
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not configured.");
} else {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
      console.log("HELPLINK MongoDB connected!");
    })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
    });
}

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`HELPLINK server running on port ${PORT}`);
});

app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to HELPLINK Backend API!",
    database:
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Not connected"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Database connection
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not configured.");
} else {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
      console.log("HELPLINK MongoDB connected!");
    })
    .catch((error) => {
      console.error("MongoDB connection failed:", error.message);
    });
}

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`HELPLINK server running on port ${PORT}`);
});
