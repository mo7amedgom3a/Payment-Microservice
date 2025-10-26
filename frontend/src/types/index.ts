export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  popular?: boolean;
  features: PlanFeature[];
  limits: {
    users: number | 'unlimited';
    projects: number | 'unlimited';
    storage: string;
    apiCalls: number | 'unlimited';
  };
}

export interface PlanFeature {
  name: string;
  included: boolean;
  limit?: string;
}

export interface CheckoutResponse {
  success: boolean;
  data: {
    sessionId: string;
    url: string;
    provider: string;
  };
}

export interface SessionDetails {
  success: boolean;
  data: {
    id: string;
    status: string;
    paymentStatus: string;
    metadata: {
      userId: string;
      planId: string;
      provider: string;
    };
  };
}