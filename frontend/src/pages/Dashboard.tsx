import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useStore } from '@/store/useStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CreditCard, User, Package, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user } = useStore();
  const navigate = useNavigate();

  const { data: userDetails, isLoading } = useQuery({
    queryKey: ['user', user?.id],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${user?.id}`);
      if (!response.ok) throw new Error('Failed to fetch user details');
      return response.json();
    },
    enabled: !!user?.id,
  });

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <h1 className="text-2xl font-bold mb-4">Please login to view your dashboard</h1>
        <Button onClick={() => navigate('/pricing')}>Go to Pricing</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>
        
        {/* User Profile Card */}
        <Card className="p-6 mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">{userDetails?.data?.name}</h2>
                <p className="text-gray-500">{userDetails?.data?.email}</p>
              </div>
            </div>
            <Badge variant="outline" className="capitalize">
              {userDetails?.data?.status || 'Active'}
            </Badge>
          </div>
        </Card>

        {/* Subscription Details */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Current Plan */}
          <Card className="p-6">
            <div className="flex items-start space-x-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">Current Plan</h3>
                <p className="text-2xl font-bold text-primary capitalize mb-2">
                  {userDetails?.data?.plan || 'Free'}
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => navigate('/pricing')}
                >
                  Change Plan
                </Button>
              </div>
            </div>
          </Card>

          {/* Billing Info */}
          <Card className="p-6">
            <div className="flex items-start space-x-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-2">Billing</h3>
                {userDetails?.data?.subscription ? (
                  <>
                    <p className="text-sm text-gray-500 mb-1">
                      Next billing date:
                    </p>
                    <p className="font-medium">
                      {new Date(userDetails.data.subscription.endDate).toLocaleDateString()}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-gray-500">No active subscription</p>
                )}
                <Button variant="outline" className="mt-4">
                  Manage Billing
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;