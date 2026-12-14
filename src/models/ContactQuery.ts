import mongoose, { Schema } from "mongoose";

const ContactQuerySchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.ContactQuery || mongoose.model("ContactQuery", ContactQuerySchema);
