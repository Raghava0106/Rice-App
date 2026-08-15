import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    message: { type: String },
    interestedIn: { type: String },
    source: { type: String, default: "website" },
    contacted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Lead", leadSchema);
