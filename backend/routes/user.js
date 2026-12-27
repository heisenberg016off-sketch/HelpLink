
const express = require("express");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Get logged-in user's profile
router.get("/profile", protect, async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Profile retrieved successfully.",
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    });
  } catch (error) {
    console.error("Profile error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve profile."
    });
  }
});

module.exports = router;
