import type { Model } from "mongoose";
import type { ModelName } from "@/lib/resources";
import {
  Category,
  Certification,
  Education,
  Experience,
  Profile,
  Project,
  Service,
  SiteSettings,
  Skill,
} from "./index";

type AnyModel = Model<Record<string, unknown>>;

const MODELS: Record<ModelName, unknown> = {
  Project,
  Skill,
  Service,
  Experience,
  Education,
  Certification,
  Profile,
  SiteSettings,
};

export function getModel(name: ModelName) {
  return MODELS[name] as AnyModel;
}

export const categoryModel = Category as unknown as AnyModel;