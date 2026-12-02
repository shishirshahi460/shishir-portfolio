import { Schema, model, models, type InferSchemaType } from "mongoose";

const schema = new Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "freelance", "internship", "contract", "volunteer"],
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
    description: { type: String, trim: true, maxlength: 3000 },
    achievements: [{ type: String, trim: true, maxlength: 300 }],
    technologies: [{ type: String, trim: true, maxlength: 40 }],
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.pre("validate", function () {
  if (!this.current && this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date start date bhanda pachi hunu parchha");
  }
});

schema.index({ visible: 1, startDate: -1 });

export type ExperienceDoc = InferSchemaType<typeof schema>;
export const Experience = models.Experience || model("Experience", schema);
