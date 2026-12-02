import { Schema, model, models, type InferSchemaType } from "mongoose";
import { imageSchema, socialSchema, httpUrl } from "./_shared";

const schema = new Schema(
  {
    key: { type: String, default: "main", unique: true, immutable: true },
    fullName: { type: String, required: true, trim: true, maxlength: 80 },
    title: { type: String, trim: true, maxlength: 120 },
    headline: { type: String, trim: true, maxlength: 200 },
    shortBio: { type: String, trim: true, maxlength: 500 },
    about: [{ type: String, trim: true, maxlength: 3000 }],
    email: { type: String, trim: true, lowercase: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 30 },
    location: { type: String, trim: true, maxlength: 120 },
    availability: { type: String, trim: true, maxlength: 160 },
    avatar: imageSchema,
    heroImage: imageSchema,
    resume: {
      url: { type: String, trim: true, validate: httpUrl },
      publicId: { type: String, trim: true },
      fileName: { type: String, trim: true, maxlength: 160 },
      updatedAt: { type: Date },
    },
    socials: [socialSchema],
    interests: [{ type: String, trim: true, maxlength: 60 }],
  },
  { timestamps: true }
);

export type ProfileDoc = InferSchemaType<typeof schema>;
export const Profile = models.Profile || model("Profile", schema);
