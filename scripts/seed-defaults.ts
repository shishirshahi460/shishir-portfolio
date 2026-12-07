// Code ma bhayeko default skills, services ra education lai database ma halne
// (khali collection ma matra). Chalaune: npm run seed:defaults
import mongoose, { type Model } from "mongoose";
import { Education, Service, Skill } from "../src/models";
import { defaultEducation, defaultServices, defaultSkills } from "../src/data/defaults";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local chhaina
}

type Mdl = Model<Record<string, unknown>>;

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI .env.local ma chhaina.");
    process.exit(1);
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

  const SkillModel = Skill as unknown as Mdl;
  const ServiceModel = Service as unknown as Mdl;
  const EducationModel = Education as unknown as Mdl;

  if ((await SkillModel.countDocuments()) === 0) {
    await SkillModel.insertMany(
      defaultSkills.map((s, order) => ({
        name: s.name,
        category: s.category,
        level: 70,
        order,
        visible: true,
      }))
    );
    console.log(`Skills: ${defaultSkills.length} ota halyo`);
  } else {
    console.log("Skills: pahilai chha, chhodiyo");
  }

  if ((await ServiceModel.countDocuments()) === 0) {
    await ServiceModel.insertMany(
      defaultServices.map((s, order) => ({
        title: s.title,
        slug: s.slug,
        summary: s.summary,
        features: s.features,
        order,
        visible: true,
      }))
    );
    console.log(`Services: ${defaultServices.length} ota halyo`);
  } else {
    console.log("Services: pahilai chha, chhodiyo");
  }

  if ((await EducationModel.countDocuments()) === 0) {
    await EducationModel.insertMany(
      defaultEducation.map((e, order) => ({
        institution: e.institution,
        degree: e.degree,
        startDate: e.startDate ? new Date(e.startDate) : undefined,
        endDate: e.endDate ? new Date(e.endDate) : undefined,
        current: Boolean(e.current),
        order,
        visible: true,
      }))
    );
    console.log(`Education: ${defaultEducation.length} ota halyo`);
  } else {
    console.log("Education: pahilai chha, chhodiyo");
  }

  await mongoose.disconnect();
  console.log("\nSakiyo. Aba admin bata edit garna milchha.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});