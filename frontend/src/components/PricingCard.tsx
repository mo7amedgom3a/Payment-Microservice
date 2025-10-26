import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Plan } from "@/types";
import { useMutation } from "@tanstack/react-query";
import { paymentApi } from "@/services/api";
import { toast } from "@/components/ui/use-toast";
import { useState } from "react";
import UserFormDialog from "./UserFormDialog";
import { useStore } from "@/store/useStore";

interface PricingCardProps {
  plan: Plan;
  popular?: boolean;
  variant?: "outline" | "primary";
}

const PricingCard = ({
  plan,
  popular = plan?.popular || false,
  variant = "outline",
}: PricingCardProps) => {
  const [isUserFormOpen, setIsUserFormOpen] = useState(false);
  const { user, setUser } = useStore();

  const createCheckoutSession = useMutation({
    mutationFn: async (userId: string) => {
      const response = await paymentApi.createCheckoutSession({
        userId,
        planId: plan.id,
        provider: "stripe",
      });
      return response;
    },
    onSuccess: (data) => {
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create checkout session",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = () => {
    setIsUserFormOpen(true);
  };

  const handleUserCreated = (newUser: any) => {
    setUser(newUser);
    setIsUserFormOpen(false);
    createCheckoutSession.mutate(newUser.id);
  };
  return (
    <div
      className={cn(
        "relative bg-card rounded-2xl p-8 border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
        popular
          ? "border-primary shadow-lg scale-105"
          : "border-border hover:border-primary/50"
      )}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="inline-flex items-center rounded-full bg-gradient-to-r from-primary to-secondary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg">
            Most Popular
          </span>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
          <p className="text-muted-foreground text-sm">{plan.description}</p>
        </div>

        <div className="flex items-baseline gap-1">
          {plan.price === 0 ? (
            <span className="text-4xl font-bold">Free</span>
          ) : (
            <>
              <span className="text-4xl font-bold">${plan.price}</span>
              <span className="text-muted-foreground">/ {plan.interval}</span>
            </>
          )}
        </div>

        <>
          <Button
            className={cn(
              "w-full",
              variant === "primary"
                ? "bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                : "border-2"
            )}
            variant={variant === "primary" ? "default" : "outline"}
            onClick={handleSubscribe}
            disabled={createCheckoutSession.isPending}
          >
            {createCheckoutSession.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : plan.price === 0 ? (
              "Start Free"
            ) : (
              `Subscribe for $${plan.price}/${plan.interval}`
            )}
          </Button>

          <UserFormDialog
            isOpen={isUserFormOpen}
            onClose={() => setIsUserFormOpen(false)}
            onSuccess={handleUserCreated}
            selectedPlanId={plan.id}
          />
        </>

        <div className="space-y-3 pt-6">
          {plan.features.map((feature) => (
            <div key={feature.name} className="flex items-start gap-3">
              <Check 
                className={cn(
                  "h-5 w-5 shrink-0 mt-0.5",
                  feature.included ? "text-accent" : "text-muted-foreground/50"
                )} 
              />
              <span className={cn(
                "text-sm leading-relaxed",
                !feature.included && "text-muted-foreground"
              )}>
                {feature.name}
                {feature.limit && ` (${feature.limit})`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PricingCard;
