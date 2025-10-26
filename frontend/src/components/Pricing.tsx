import { useQuery } from "@tanstack/react-query";
import PricingCard from "./PricingCard";
import { plansApi } from "@/services/api";
import { toast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

const Pricing = () => {
  const { data: plans, isLoading, error } = useQuery({
    queryKey: ['plans'],
    queryFn: plansApi.getAll,
  });

  if (isLoading) {
    return (
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
              Loading Plans...
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12">
            {[1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className="animate-pulse bg-card rounded-2xl p-8 border h-[500px]"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    toast({
      title: "Error loading plans",
      description: "Please try again later",
      variant: "destructive",
    });
    return null;
  }

  return (
    <section id="pricing" className="py-20 md:py-28 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
            Choose Your Perfect Plan
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Start automating today with flexible pricing that scales with your business
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-12">
          {plans?.map((plan, index) => (
            <div
              key={plan.id}
              className="animate-scale-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <PricingCard
                plan={plan}
                variant={plan.popular ? "primary" : "outline"}
              />
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          All prices in USD • Secure payment with Stripe
        </p>
      </div>
    </section>
  );
};

export default Pricing;
