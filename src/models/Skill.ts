import mongoose, { Schema } from "mongoose";

const SkillSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    iconName: { type: String }, // lucide fallback icon name
    slug: { type: String },    // simple icons slug e.g. "react"
    color: { type: String },   // brand color hex e.g. "61DAFB"
    image: { type: String },   // uploaded image/icon path e.g. "/public/react-1234567890.png"
  },
  { timestamps: true }
);

export default mongoose.models.Skill || mongoose.model("Skill", SkillSchema);
