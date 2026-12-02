import { Schema, model, models, type InferSchemaType } from "mongoose";
import { slugField, imageSchema } from "./_shared";

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { ...slugField, unique: true },
    summary: { type: String, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 3000 },
    icon: { type: String, trim: true, maxlength: 60 },
    image: imageSchema,
    features: [{ type: String, trim: true, maxlength: 120 }],
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.index({ visible: 1, order: 1 });

export type ServiceDoc = InferSchemaType<typeof schema>;
export const Service = models.Service || model("Service", schema);
