import mongoose, { Schema } from "mongoose";

const ExperienceSchema = new Schema(
  {
    id: { type: String, required: true },
    role: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String },
    period: { type: String, required: true },
    tags: [{ type: Schema.Types.ObjectId, ref: "Skill" }],
    description: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Experience || mongoose.model("Experience", ExperienceSchema);
