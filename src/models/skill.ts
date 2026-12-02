import { Schema, model, models, type InferSchemaType } from "mongoose";

export const SKILL_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "languages",
  "tools",
  "design",
  "marketing",
] as const;

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, enum: SKILL_CATEGORIES, required: true },
    // 0 dekhi 100 (proficiency)
    level: { type: Number, min: 0, max: 100, default: 70 },
    icon: { type: String, trim: true, maxlength: 60 },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.index({ category: 1, order: 1 });
schema.index({ name: 1, category: 1 }, { unique: true });

export type SkillDoc = InferSchemaType<typeof schema>;
export const Skill = models.Skill || model("Skill", schema);
