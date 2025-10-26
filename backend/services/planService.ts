import { type Plan, getAllPlans, getPlanById, isValidPlanId } from '../data/plans.js';
import { AppError } from '../middlewares/errorHandler.js';

export class PlanService {
  /**
   * Get all available plans
   */
  getAll(): Plan[] {
    return getAllPlans();
  }

  /**
   * Get a specific plan by ID
   */
  getById(planId: string): Plan {
    const plan = getPlanById(planId);
    
    if (!plan) {
      throw new AppError(`Plan with ID '${planId}' not found`, 404);
    }

    return plan;
  }

  /**
   * Validate if a plan ID exists
   */
  validatePlanId(planId: string): boolean {
    return isValidPlanId(planId);
  }

  /**
   * Compare two plans
   */
  comparePlans(planId1: string, planId2: string): {
    plan1: Plan;
    plan2: Plan;
    priceDifference: number;
  } {
    const plan1 = this.getById(planId1);
    const plan2 = this.getById(planId2);

    return {
      plan1,
      plan2,
      priceDifference: plan2.price - plan1.price,
    };
  }

  /**
   * Get plans filtered by price range
   */
  getByPriceRange(minPrice: number, maxPrice: number): Plan[] {
    return getAllPlans().filter(
      (plan) => plan.price >= minPrice && plan.price <= maxPrice
    );
  }

  /**
   * Get recommended plan based on requirements
   */
  getRecommendedPlan(requirements: {
    users?: number;
    projects?: number;
    storage?: number;
  }): Plan {
    const plans = getAllPlans();

    // Start with free plan
    let recommended = plans.find((p) => p.id === 'free')!;

    // Check if Pro is needed
    if (
      requirements.users && requirements.users > 1 ||
      requirements.projects && requirements.projects > 3
    ) {
      recommended = plans.find((p) => p.id === 'pro')!;
    }

    // Check if Enterprise is needed
    if (
      requirements.users && requirements.users > 10 ||
      requirements.projects && requirements.projects > 100
    ) {
      recommended = plans.find((p) => p.id === 'enterprise')!;
    }

    return recommended;
  }
}

export default new PlanService();
