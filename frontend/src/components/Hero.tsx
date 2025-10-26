import { Button } from "@/components/ui/button";
import { Check, CreditCard, Calendar, XCircle } from "lucide-react";

const Hero = () => {
  return (
    <section className="container py-20 md:py-28 lg:py-32">
      <div className="mx-auto max-w-4xl text-center space-y-8 animate-fade-in-up">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
          Streamline operations, boost productivity, and scale your business with powerful automation tools
        </h1>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity shadow-lg hover:shadow-xl">
            Start Free Trial
          </Button>
          <Button size="lg" variant="outline" className="w-full sm:w-auto border-2">
            Watch Demo
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>14-day free trial</span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
