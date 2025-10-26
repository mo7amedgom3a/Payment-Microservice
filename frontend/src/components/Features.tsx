import { Zap, Shield, Users, BarChart3 } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Execute workflows in milliseconds with our optimized infrastructure",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-level encryption and compliance with SOC 2 & GDPR",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Work together seamlessly with real-time updates and permissions",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Track performance and optimize your workflows with detailed insights",
  },
];

const Features = () => {
  return (
    <section id="features" className="container py-20 md:py-28">
      <div className="text-center space-y-4 mb-16">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold">
          Why Choose FlowCraft?
        </h2>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Powerful features that help you automate smarter, not harder
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
        {features.map((feature, index) => (
          <div
            key={feature.title}
            className="group relative bg-card rounded-2xl p-8 border border-border hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl animate-scale-in"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="mb-6 inline-flex p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <feature.icon className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-muted-foreground leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Features;
