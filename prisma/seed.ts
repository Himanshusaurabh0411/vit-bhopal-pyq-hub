import { PrismaClient } from "@prisma/client";
import { discoveryProfiles, viewerProfile } from "@vibe/shared";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const allProfiles = [viewerProfile, ...discoveryProfiles];
  const passwordHash = await hash("VibePass123!", 12);

  for (const profile of allProfiles) {
    await prisma.user.upsert({
      where: { email: `${profile.name.toLowerCase()}@vibe.local` },
      update: {},
      create: {
        email: `${profile.name.toLowerCase()}@vibe.local`,
        passwordHash,
        name: profile.name,
        emailVerified: new Date(),
        isOnboarded: true,
        profile: {
          create: {
            handle: profile.name.toLowerCase(),
            displayName: profile.name,
            birthday: new Date(new Date().getFullYear() - profile.age, 0, 1),
            city: profile.city,
            country: "US",
            profession: profile.profession,
            education: profile.education,
            bio: profile.bio,
            instagram: profile.socialLinks.instagram,
            spotify: profile.socialLinks.spotify,
            linkedin: profile.socialLinks.linkedin,
            website: profile.socialLinks.website,
            completion: profile.profileCompletion,
            verificationStatus: profile.verified ? "VERIFIED" : "UNVERIFIED",
            goals: profile.goals.map((goal) => goal.toUpperCase()) as never,
            photos: {
              create: profile.photos.map((url, index) => ({
                url,
                position: index,
                isPrimary: index === 0,
                moderation: "CLEAN"
              }))
            }
          }
        }
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
