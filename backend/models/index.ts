// TypeScript interfaces matching Prisma schema

export interface User {
    id: string;
    email: string;
    name: string | null;
    plan: string | null;
    createdAt: Date;
    updatedAt: Date;
  }
  
  export interface Subscription {
    id: string;
    userId: string;
    provider: string;
    planId: string;
    status: string;
    startDate: Date;
    endDate: Date | null;
  }
  
  export interface Payment {
    id: string;
    subscriptionId: string;
    amount: number;
    currency: string;
    provider: string;
    status: string;
    transactionId: string | null;
    createdAt: Date;
  }
  
  // DTOs for API requests/responses
  export interface CreateUserDTO {
    email: string;
    name?: string;
    plan?: string;
  }
  
  export interface UpdateUserDTO {
    email?: string;
    name?: string;
    plan?: string;
  }
  
  export interface CreateSubscriptionDTO {
    userId: string;
    provider: string;
    planId: string;
    status: string;
    endDate?: Date;
  }
  
  export interface UpdateSubscriptionDTO {
    status?: string;
    endDate?: Date;
  }
  
  export interface CreatePaymentDTO {
    subscriptionId: string;
    amount: number;
    currency: string;
    provider: string;
    status: string;
    transactionId?: string;
  }
  