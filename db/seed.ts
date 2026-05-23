import { seedTracks } from "../api/queries/tracks";

async function main() {
  console.log("Seeding tracks...");
  await seedTracks();
  console.log("Done!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
