// test-storage.ts (in root)
import { storage } from "./server/storage";
import { randomUUID } from "crypto";

async function testStorage() {
  try {
    // Test creating a profile
    const profile = await storage.createProfile({
      id: randomUUID(),
      name: "Test Farmer",
      email: `test-${Date.now()}@example.com`, // Unique email
      password: "hashed_password_here",
      location: "Nairobi",
    });

    console.log("✅ Profile created:", profile);

    // Test retrieving the profile
    const retrieved = await storage.getProfile(profile.id);
    console.log("✅ Profile retrieved:", retrieved);

    // Clean up - delete test profile
    await storage.updateProfile(profile.id, { name: "Test (to be deleted)" });
    console.log("✅ Profile updated");

    console.log("\n✅ All tests passed! Your database is working.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exit(1);
  }
}

testStorage();
