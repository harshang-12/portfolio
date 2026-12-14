import mongoose, { Schema } from "mongoose";

const EducationSchema = new Schema({
  degree: { type: String },
  school: { type: String },
  location: { type: String },
  graduationYear: { type: String },
});

const PersonalInfoSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    titles: [{ type: String }],
    location: { type: String },
    locationShort: { type: String },
    experienceYears: { type: String },
    email: { type: String },
    phone: { type: String },
    linkedin: { type: String },
    github: { type: String },
    profileImage: { type: String },
    bio: { type: String },
    aboutMe: [{ type: String }],
    services: [{ type: String }],
    softSkills: [{ type: String }],
    languages: [{ type: String }],
    interests: [{ type: String }],
    education: [EducationSchema],
  },
  { timestamps: true }
);

export default mongoose.models.PersonalInfo || mongoose.model("PersonalInfo", PersonalInfoSchema);
