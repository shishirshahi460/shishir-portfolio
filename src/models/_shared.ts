import { Schema } from "mongoose";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugField = {
  type: String,
  required: true,
  trim: true,
  lowercase: true,
  maxlength: 120,
  match: [SLUG_REGEX, "Slug lowercase letter, number ra dash matra hunu parchha"] as [RegExp, string],
};

export const httpUrl = {
  validator: (value: string) => !value || /^https?:\/\/\S+$/i.test(value),
  message: "Valid http(s) URL hunu parchha",
};

export const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true, validate: httpUrl },
    publicId: { type: String, trim: true },
    alt: { type: String, trim: true, maxlength: 200, default: "" },
    width: { type: Number, min: 1 },
    height: { type: Number, min: 1 },
  },
  { _id: false }
);

export const linkSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false }
);

export const socialSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    url: { type: String, required: true, trim: true, maxlength: 500, validate: httpUrl },
    icon: { type: String, trim: true, maxlength: 40 },
  },
  { _id: false }
);
