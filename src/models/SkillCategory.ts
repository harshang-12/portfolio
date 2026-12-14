import mongoose, { Schema } from "mongoose";

const SkillCategorySchema = new Schema(
  {
    title: { type: String, required: true },
    iconName: { type: String },
    color: { type: String },
    skills: [{ type: Schema.Types.ObjectId, ref: "Skill" }],
  },
  { timestamps: true }
);

export default mongoose.models.SkillCategory || mongoose.model("SkillCategory", SkillCategorySchema);
