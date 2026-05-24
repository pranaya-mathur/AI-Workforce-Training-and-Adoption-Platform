import { seedPlatform } from "../src/lib/seed";

seedPlatform().then((result) => {
  if (result.success) {
    console.log("✅ AetherAI platform seeded successfully");
    process.exit(0);
  }
  console.error("❌ Seed failed:", result.error);
  process.exit(1);
});
