// Admin banaune / password reset garne (terminal ma hidden prompt)
// Chalaune: npm run admin:create
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local chhaina
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI .env.local ma chhaina.");
  process.exit(1);
}

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    let muted = false;
    const output = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) process.stdout.write(chunk, encoding);
        callback();
      },
    });
    const rl = createInterface({ input: process.stdin, output, terminal: true });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    muted = hidden;
  });
}

const name = (await ask("Admin name: ")).trim();
const email = (await ask("Admin email: ")).trim().toLowerCase();

if (name.length < 2) {
  console.error("Name chhoto chha.");
  process.exit(1);
}
if (!/^\S+@\S+\.\S+$/.test(email)) {
  console.error("Valid email chaincha.");
  process.exit(1);
}

const password = await ask("Password (kam se kam 12 akshar): ", true);
const confirm = await ask("Password feri: ", true);

if (password !== confirm) {
  console.error("Password milena.");
  process.exit(1);
}
if (password.length < 12 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
  console.error("Password 12+ akshar, ra akshar ra number dubai hunu parchha.");
  process.exit(1);
}
if (password.toLowerCase().includes(email.split("@")[0])) {
  console.error("Password ma email ko naam nahalnus.");
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);

await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
const admins = mongoose.connection.collection("admins");
const now = new Date();

await admins.updateOne(
  { email },
  {
    $set: {
      name,
      email,
      passwordHash,
      role: "admin",
      isActive: true,
      failedLoginCount: 0,
      sessionsValidAfter: now, // purano sabai session invalid
      updatedAt: now,
    },
    $unset: { lockUntil: "" },
    $setOnInsert: { createdAt: now },
  },
  { upsert: true }
);

await mongoose.disconnect();
console.log(`\nAdmin tayar: ${email}`);
console.log("Purano sabai login session band bhayo.");