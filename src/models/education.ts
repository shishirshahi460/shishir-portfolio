import { Schema, model, models, type InferSchemaType } from "mongoose";

const schema = new Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    degree: { type: String, required: true, trim: true, maxlength: 160 },
    field: { type: String, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    startDate: { type: Date },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 2000 },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.index({ visible: 1, order: 1 });

export type EducationDoc = InferSchemaType<typeof schema>;
export const Education = models.Education || model("Education", schema);
