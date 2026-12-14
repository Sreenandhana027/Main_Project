const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    companyName: {
      type: String,
      default: "PrepVault",
    },
    location: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      default: "",
    },
    salary: {
      type: String,
      default: "",
    },
    createdByRole: {
      type: String,
      default: "admin",
    },
    readBy: [
      {
        type: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
