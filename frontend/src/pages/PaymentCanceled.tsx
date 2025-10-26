import React from 'react';
import { XCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PaymentCanceled: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100">
          <XCircle className="h-10 w-10 text-yellow-600" />
        </div>
        
        <h2 className="mt-6 text-3xl font-bold text-gray-900">
          Payment Canceled
        </h2>
        
        <p className="mt-4 text-gray-600">
          Your payment was canceled. No charges have been made to your account.
        </p>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-900">
            Need help choosing a plan? Contact our support team for assistance.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          <button
            onClick={() => navigate('/pricing')}
            className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            <ArrowLeft className="mr-2 w-5 h-5" />
            Back to Pricing
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCanceled;