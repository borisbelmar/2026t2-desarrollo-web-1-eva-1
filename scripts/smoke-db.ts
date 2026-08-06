import { prisma } from "../src/db";

async function main() {
  const user = await prisma.user.create({
    data: {
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      password: "secret",
      recipes: {
        create: { name: "Panqueques", description: "Clásicos", content: "Harina, huevo, leche..." },
      },
    },
    include: { recipes: true },
  });
  console.log(user);
}

main().finally(() => prisma.$disconnect());
