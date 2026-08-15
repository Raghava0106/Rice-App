import mongoose from "mongoose";

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    riceType: {
      type: String,
      enum: ["Basmati", "Sona Masoori", "Ponni", "Idli Rice", "Brown Rice", "Jasmine", "Other"],
      required: true,
    },
    description: { type: String, required: true },
    origin: { type: String, default: "India" },
    imageUrl: { type: String, default: "" },
    variants: [variantSchema],
    exportGrade: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", riceType: "text", description: "text" });

export default mongoose.model("Product", productSchema);
