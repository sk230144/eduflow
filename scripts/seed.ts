import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI!;

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  passwordHash: String,
  role: String,
  avatar: String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const password = await bcrypt.hash("password123", 12);

  const users = [
    { name: "Admin User", email: "admin@eduflow.dev", passwordHash: password, role: "admin" },
    { name: "Instructor User", email: "instructor@eduflow.dev", passwordHash: password, role: "instructor" },
    { name: "Learner User", email: "learner@eduflow.dev", passwordHash: password, role: "learner" },
  ];

  for (const u of users) {
    await User.findOneAndUpdate({ email: u.email }, u, { upsert: true, new: true });
    console.log(`✓ Seeded ${u.role}: ${u.email}`);
  }

  await mongoose.disconnect();
  console.log("Done!");
}

seed().catch((e) => { console.error(e); process.exit(1); });
