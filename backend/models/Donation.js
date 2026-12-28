
const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    category: {
      type: String,
      required: true,
      enum: [
        "clothing",
        "books",
        "school_supplies",
        "groceries",
        "blankets",
        "pet_supplies",
        "daily_essentials",
        "reusable_materials",
        "other"
      ]
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    condition: {
      type: String,
      required: true,
      enum: [
        "new",
        "like_new",
        "good",
        "usable"
      ]
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 10000
    },

    photoUrl: {
      type: String,
      default: "",
      maxlength: 2048
    },

    location: {
      city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
      },

      district: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
      },

      state: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
      }
    },

    availability: {
      type: Boolean,
      default: true
    },

    status: {
      type: String,
      enum: [
        "pending",
        "under_review",
        "approved",
        "rejected",
        "donated"
      ],
      default: "pending"
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    reviewedAt: {
      type: Date,
      default: null
    },

    rejectionReason: {
      type: String,
      default: "",
      maxlength: 500
    },

    expiresAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ category: 1, "location.city": 1 });

module.exports = mongoose.model("Donation", donationSchema);
