import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String, required: true },
    amount: { type: Number, required: true }, // subunit (kobo)
    currency: { type: String, default: "NGN" },
    reference: { type: String, required: true, unique: true },
    accessCode: { type: String },
    authorizationUrl: { type: String },
    channel: { type: String },
    status: {
      type: String,
      enum: ["pending", "success", "failed", "abandoned"],
      default: "pending",
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
    provider: { type: String, default: "flutterwave" },
    rawResponse: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

const Payment = mongoose.model("Payment", paymentSchema);

export { Payment };