import config from '../config/index.js';
export interface PlanFeature {
  name: string;
  included: boolean;
  limit?: string;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: PlanFeature[];
  limits: {
    users: number | 'unlimited';
    projects: number | 'unlimited';
    storage: string;
    apiCalls: number | 'unlimited';
  };
  popular?: boolean;

}

export const PLANS: Record<string, Plan> = {
  free: {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    price: 0,
    currency: 'usd',
    interval: 'month',
    features: [
      { name: 'Basic features', included: true },
      { name: 'Single user', included: true },
      { name: 'Limited projects', included: true, limit: '3 projects' },
      { name: 'Community support', included: true },
      { name: 'Advanced analytics', included: false },
      { name: 'Priority support', included: false },
      { name: 'Custom integrations', included: false },
    ],
    limits: {
      users: 1,
      projects: 3,
      storage: '500 MB',
      apiCalls: 1000,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    description: 'For professionals and small teams',
    price: 29,
    currency: 'usd',
    interval: 'month',
    popular: true,
    features: [
      { name: 'All Free features', included: true },
      { name: 'Up to 10 users', included: true },
      { name: 'Unlimited projects', included: true },
      { name: 'Advanced analytics', included: true },
      { name: 'Email support', included: true },
      { name: 'API access', included: true },
      { name: 'Custom integrations', included: false },
      { name: 'Dedicated support', included: false },
    ],
    limits: {
      users: 10,
      projects: 'unlimited',
      storage: '50 GB',
      apiCalls: 50000,
    },
   
  },
  business: {
    id: 'business',
    name: 'Business',
    description: 'For growing teams and businesses',
    price: 59,
    currency: 'usd',
    interval: 'month',
    features: [
      { name: 'All Pro features', included: true },
      { name: 'Up to 50 users', included: true },
      { name: 'Unlimited projects', included: true },
      { name: 'Advanced analytics', included: true },
      { name: 'Priority email support', included: true },
      { name: 'API access', included: true },
      { name: 'Custom integrations', included: true },
      { name: 'Dedicated support', included: false },
    ],
    limits: {
      users: 50,
      projects: 'unlimited',
      storage: '200 GB',
      apiCalls: 200000,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large teams and organizations',
    price: 99,
    currency: 'usd',
    interval: 'month',
    features: [
      { name: 'All Pro features', included: true },
      { name: 'Unlimited users', included: true },
      { name: 'Unlimited projects', included: true },
      { name: 'Advanced analytics', included: true },
      { name: 'Custom integrations', included: true },
      { name: 'Dedicated support', included: true },
      { name: 'SLA guarantee', included: true },
      { name: 'Custom training', included: true },
    ],
    limits: {
      users: 'unlimited',
      projects: 'unlimited',
      storage: 'Unlimited',
      apiCalls: 'unlimited',
    },
  },
};

// Helper function to get plan by ID
export const getPlanById = (planId: string): Plan | null => {
  return PLANS[planId.toLowerCase()] || null;
};

// Helper function to get all plans
export const getAllPlans = (): Plan[] => {
  return Object.values(PLANS);
};

// Helper function to validate plan ID
export const isValidPlanId = (planId: string): boolean => {
  return planId.toLowerCase() in PLANS;
};

// Helper function to get plan price
export const getPlanPrice = (planId: string): number => {
  const plan = getPlanById(planId);
  return plan ? plan.price : 0;
};