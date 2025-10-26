import prisma from '../db/index.js';
import { type Payment, type CreatePaymentDTO } from '../models/index.js';

export class PaymentRepository {
  async create(data: CreatePaymentDTO): Promise<Payment> {
    return await prisma.payment.create({
      data,
    });
  }

  async findById(id: string): Promise<Payment | null> {
    return await prisma.payment.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async findBySubscriptionId(subscriptionId: string): Promise<Payment[]> {
    return await prisma.payment.findMany({
      where: { subscriptionId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByTransactionId(transactionId: string): Promise<Payment | null> {
    return await prisma.payment.findFirst({
      where: { transactionId },
    });
  }

  async findAll(skip = 0, take = 10): Promise<Payment[]> {
    return await prisma.payment.findMany({
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        subscription: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: string): Promise<Payment> {
    return await prisma.payment.update({
      where: { id },
      data: { status },
    });
  }

  async delete(id: string): Promise<Payment> {
    return await prisma.payment.delete({
      where: { id },
    });
  }

  async getTotalRevenue(): Promise<number> {
    const result = await prisma.payment.aggregate({
      where: { status: 'succeeded' },
      _sum: { amount: true },
    });
    return result._sum.amount || 0;
  }

  async getRevenueByProvider(provider: string): Promise<number> {
    const result = await prisma.payment.aggregate({
      where: {
        status: 'succeeded',
        provider,
      },
      _sum: { amount: true },
    });
    return result._sum.amount || 0;
  }
}

export default new PaymentRepository();