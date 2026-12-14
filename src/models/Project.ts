import mongoose, { Schema } from "mongoose";

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    category: { type: String, required: true },
    categoryLabel: { type: String },
    image: { type: String },
    description: { type: String },
    tech: [{ type: Schema.Types.ObjectId, ref: "Skill" }],
    liveUrl: { type: String },
    githubUrl: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model("Project", ProjectSchema);
