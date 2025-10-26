import { type User, PrismaClient } from "@prisma/client";

const prisma: PrismaClient = new PrismaClient();

export async function getUserByEmail(email: string): Promise<User | null> {
  return await prisma.user.findUnique({ where: { email } });
}

export async function createUser(email: string, name?: string): Promise<User> {
  return await prisma.user.create({
    data: { email, name: name ?? null },
  });
}