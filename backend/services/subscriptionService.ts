import { type Subscription, PrismaClient } from "@prisma/client";

const prisma: PrismaClient = new PrismaClient();

export async function createSubscription(userId: string, planId: string, provider: "stripe" | "paypal"): Promise<Subscription> {
  return await prisma.subscription.create({
    data: { userId, planId, provider, status: "active", startDate: new Date(), endDate: null },
  });
}
