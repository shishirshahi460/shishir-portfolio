import { Schema, model, models, type InferSchemaType } from "mongoose";
import { imageSchema, httpUrl } from "./_shared";

const schema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 120 },
    issueDate: { type: Date },
    expiryDate: { type: Date },
    credentialId: { type: String, trim: true, maxlength: 120 },
    credentialUrl: { type: String, trim: true, maxlength: 500, validate: httpUrl },
    image: imageSchema,
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

schema.index({ visible: 1, issueDate: -1 });

export type CertificationDoc = InferSchemaType<typeof schema>;
export const Certification = models.Certification || model("Certification", schema);
