import { Schema, model, models, type InferSchemaType } from "mongoose";
import { imageSchema, linkSchema, socialSchema } from "./_shared";

const navItemSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    href: { type: String, required: true, trim: true, maxlength: 200 },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const schema = new Schema(
  {
    key: { type: String, default: "main", unique: true, immutable: true },
    siteTitle: { type: String, trim: true, maxlength: 80, default: "Shishir Shahi" },
    titleTemplate: { type: String, trim: true, maxlength: 80, default: "%s | Shishir Shahi" },
    description: { type: String, trim: true, maxlength: 300 },
    keywords: [{ type: String, trim: true, maxlength: 40 }],
    logo: imageSchema,
    favicon: imageSchema,
    ogImage: imageSchema,
    navigation: [navItemSchema],
    socials: [socialSchema],
    footer: {
      text: { type: String, trim: true, maxlength: 300 },
      links: [linkSchema],
    },
    appearance: {
      defaultTheme: { type: String, enum: ["dark", "light", "system"], default: "dark" },
      accentColor: { type: String, trim: true, match: [/^#[0-9a-fA-F]{6}$/, "Hex color hunu parchha"] },
    },
    seo: {
      googleVerification: { type: String, trim: true, maxlength: 120 },
      noindex: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export type SiteSettingsDoc = InferSchemaType<typeof schema>;
export const SiteSettings = models.SiteSettings || model("SiteSettings", schema);
