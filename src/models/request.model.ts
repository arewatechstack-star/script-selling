import mongoose from "mongoose";

const requestSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    message: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "resolved", "expired"],
      default: "pending",
    },

    expectedBy: {
      type: Date,
    },

    adminNotified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const ProjectRequest = mongoose.model("ProjectRequest", requestSchema);

export default ProjectRequest;
