import mongoose, { Schema } from "mongoose";

const RoadmapSchema = new Schema(
  {
    id: { type: Number, required: true },
    phase: { type: String, required: true },
    title: { type: String, required: true },
    status: { type: String, enum: ["completed", "current", "upcoming"], required: true },
    iconName: { type: String },
    summary: { type: String },
    technologies: [{ type: Schema.Types.ObjectId, ref: "Skill" }],
    skillsAcquired: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.models.Roadmap || mongoose.model("Roadmap", RoadmapSchema);
