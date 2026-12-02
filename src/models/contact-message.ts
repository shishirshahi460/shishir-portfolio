import { Schema, model, models, type InferSchemaType } from "mongoose";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Valid email hunu parchha"],
    },
    subject: { type: String, required: true, trim: true, maxlength: 150 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    isRead: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["new", "in_progress", "replied", "closed"],
      default: "new",
    },
    notes: { type: String, trim: true, maxlength: 2000 },
    // IP ko hash matra (asal IP save nagarne)
    ipHash: { type: String, trim: true, maxlength: 128 },
    userAgent: { type: String, trim: true, maxlength: 300 },
    source: { type: String, trim: true, maxlength: 40, default: "contact-form" },
  },
  { timestamps: true }
);

schema.index({ isRead: 1, createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });

export type ContactMessageDoc = InferSchemaType<typeof schema>;
export const ContactMessage = models.ContactMessage || model("ContactMessage", schema);
