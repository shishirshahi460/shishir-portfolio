import { Schema, model, models, type InferSchemaType } from "mongoose";

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Valid email hunu parchha"],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "editor"], default: "admin" },
    isActive: { type: Boolean, default: true },
    failedLoginCount: { type: Number, default: 0 },
    lockUntil: { type: Date },
    lastLoginAt: { type: Date },
    // Yo bhanda aghi ko session invalid (password reset garda set huncha)
    sessionsValidAfter: { type: Date },
  },
  { timestamps: true }
);

export type AdminDoc = InferSchemaType<typeof schema>;
export const Admin = models.Admin || model("Admin", schema);