import prisma from '../db/index.js';
import { type Subscription, type CreateSubscriptionDTO, type UpdateSubscriptionDTO } from '../models/index.js';

export class SubscriptionRepository {
  async create(data: CreateSubscriptionDTO): Promise<Subscription> {
    return await prisma.subscription.create({
      data,
    });
  }

  async findById(id: string): Promise<Subscription | null> {
    return await prisma.subscription.findUnique({
      where: { id },
      include: {
        user: true,
        payments: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<Subscription[]> {
    return await prisma.subscription.findMany({
      where: { userId },
      orderBy: { startDate: 'desc' },
      include: {
        payments: true,
      },
    });
  }

  async findActiveByUserId(userId: string): Promise<Subscription | null> {
    return await prisma.subscription.findFirst({
      where: {
        userId,
        status: 'active',
      },
      orderBy: { startDate: 'desc' },
    });
  }

  async update(id: string, data: UpdateSubscriptionDTO): Promise<Subscription> {
    return await prisma.subscription.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Subscription> {
    return await prisma.subscription.delete({
      where: { id },
    });
  }

  async findExpired(): Promise<Subscription[]> {
    return await prisma.subscription.findMany({
      where: {
        status: 'active',
        endDate: {
          lte: new Date(),
        },
      },
    });
  }

  async updateStatus(id: string, status: string): Promise<Subscription> {
    return await prisma.subscription.update({
      where: { id },
      data: { status },
    });
  }
}

export default new SubscriptionRepository();