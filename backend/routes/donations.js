
const express = require("express");
const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Submit a donation (volunteers only)
router.post(
  "/",
  protect,
  authorize("volunteer"),
  async (req, res) => {
    try {
      const {
        itemName,
        category,
        description,
        condition,
        quantity,
        photoUrl,
        location
      } = req.body;

      if (
        typeof itemName !== "string" ||
        typeof description !== "string" ||
        typeof condition !== "string" ||
        typeof category !== "string" ||
        !location ||
        typeof location.city !== "string" ||
        typeof location.district !== "string" ||
        typeof location.state !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide all required donation details."
        });
      }

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10000
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid quantity."
        });
      }

      const cleanName = itemName.trim();
      const cleanDescription = description.trim();

      if (
        cleanName.length < 2 ||
        cleanName.length > 100 ||
        cleanDescription.length < 2 ||
        cleanDescription.length > 1000
      ) {
        return res.status(400).json({
          success: false,
          message: "Please check the item name and description."
        });
      }

      let cleanPhotoUrl = "";

      if (photoUrl) {
        if (typeof photoUrl !== "string" || photoUrl.length > 2048) {
          return res.status(400).json({
            success: false,
            message: "Invalid photo URL."
          });
        }

        try {
          const parsedUrl = new URL(photoUrl);

          if (parsedUrl.protocol !== "https:") {
            throw new Error("HTTPS required");
          }

          cleanPhotoUrl = parsedUrl.href;
        } catch {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid HTTPS photo URL."
          });
        }
      }

      const donation = await Donation.create({
        itemName: cleanName,
        category,
        description: cleanDescription,
        condition,
        quantity,
        photoUrl: cleanPhotoUrl,
        location: {
          city: location.city.trim(),
          district: location.district.trim(),
          state: location.state.trim()
        },
        donor: req.user._id,
        status: "pending"
      });

      return res.status(201).json({
        success: true,
        message: "Donation submitted for admin review.",
        donation
      });

    } catch (error) {
      console.error("Donation submission error:", error.message);

      return res.status(400).json({
        success: false,
        message: "Unable to submit donation. Please check your details."
      });
    }
  }
);

// View approved donations (public access)
router.get("/public", async (req, res) => {
  try {
    const donations = await Donation.find({
      status: "approved",
      availability: true
    })
      .select("-rejectionReason -reviewedBy")
      .populate("donor", "name role")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.json({
      success: true,
      count: donations.length,
      donations
    });

  } catch (error) {
    console.error("Public donations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load donations."
    });
  }
});

// View pending donations (administrators only)
router.get(
  "/admin/pending",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const donations = await Donation.find({
        status: { $in: ["pending", "under_review"] }
      })
        .populate("donor", "name email")
        .sort({ createdAt: 1 });

      return res.json({
        success: true,
        count: donations.length,
        donations
      });

    } catch (error) {
      console.error("Pending donations error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to load pending donations."
      });
    }
  }
);

// Approve or reject a donation (administrators only)
router.patch(
  "/:id/review",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { decision, rejectionReason } = req.body;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid donation ID."
        });
      }

      if (!["approved", "rejected"].includes(decision)) {
        return res.status(400).json({
          success: false,
          message: "Decision must be approved or rejected."
        });
      }

      if (
        decision === "rejected" &&
        (typeof rejectionReason !== "string" ||
          rejectionReason.trim().length < 3 ||
          rejectionReason.trim().length > 500)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a rejection reason."
        });
      }

      const donation = await Donation.findById(id);

      if (!donation) {
        return res.status(404).json({
          success: false,
          message: "Donation not found."
        });
      }

      if (!["pending", "under_review"].includes(donation.status)) {
        return res.status(409).json({
          success: false,
          message: "This donation has already been reviewed."
        });
      }

      donation.status = decision;
      donation.reviewedBy = req.user._id;
      donation.reviewedAt = new Date();
      donation.rejectionReason =
        decision === "rejected" ? rejectionReason.trim() : "";

      if (decision === "rejected") {
        donation.availability = false;
      }

      await donation.save();

      return res.json({
        success: true,
        message: `Donation ${decision} successfully.`,
        donation
      });

    } catch (error) {
      console.error("Donation review error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Unable to review donation."
      });
    }
  }
);

module.exports = router;
