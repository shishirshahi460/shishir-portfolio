// Database ko backup JSON ma. Chalaune: npm run backup:db
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local chhaina
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI .env.local ma chhaina.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database connection chhaina");

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dir = path.join("backups", stamp);
  fs.mkdirSync(dir, { recursive: true });

  const collections = await db.listCollections().toArray();
  for (const { name } of collections) {
    // Admin ko password hash backup ma nahalne
    if (name === "admins") continue;
    const docs = await db.collection(name).find({}).toArray();
    fs.writeFileSync(
      path.join(dir, `${name}.json`),
      mongoose.mongo.BSON.EJSON.stringify(docs, undefined, 2)
    );
    console.log(`${name}: ${docs.length} documents`);
  }

  await mongoose.disconnect();
  console.log(`\nBackup tayar: ${dir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});