import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { paymentApi } from '../services/api';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const PaymentSuccessDialog: React.FC<DialogProps> = ({ isOpen, onClose }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const [planName, setPlanName] = useState('');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    
    if (sessionId && isOpen) {
      verifyPayment(sessionId);
    }
  }, [searchParams, isOpen]);

  const verifyPayment = async (sessionId: string) => {
    try {
      setStatus('loading');
      
      // Get session details from backend
      const response = await paymentApi.getSessionDetails(sessionId);
      
      if (response.paymentStatus === 'paid') {
        setStatus('success');
        setPlanName(response.metadata?.planId || 'your plan');
        setMessage('Your subscription has been activated successfully!');
      } else {
        setStatus('error');
        setMessage('Payment verification failed. Please contact support.');
      }
    } catch (error: any) {
      console.error('Error verifying payment:', error);
      setStatus('error');
      setMessage(
        error.response?.data?.error?.message || 
        'Failed to verify payment. Please contact support.'
      );
    }
  };

  const handleContinue = () => {
    onClose();
    navigate('/dashboard');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform transition-all">
        {status === 'loading' && (
          <div className="text-center">
            <Loader2 className="w-16 h-16 mx-auto text-blue-600 animate-spin" />
            <h3 className="mt-6 text-2xl font-bold text-gray-900">
              Verifying Payment...
            </h3>
            <p className="mt-2 text-gray-600">
              Please wait while we confirm your payment
            </p>
          </div>
        )}

        {status === 'success' && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-gray-900">
              Payment Successful! 🎉
            </h3>
            <p className="mt-2 text-gray-600">
              {message}
            </p>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-900">
                You're now subscribed to the{' '}
                <span className="font-semibold capitalize">{planName}</span> plan
              </p>
            </div>
            <div className="mt-8 space-y-3">
              <button
                onClick={handleContinue}
                className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Go to Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </button>
              <button
                onClick={onClose}
                className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
              <XCircle className="h-10 w-10 text-red-600" />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-gray-900">
              Payment Failed
            </h3>
            <p className="mt-2 text-gray-600">{message}</p>
            <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-100">
              <p className="text-sm text-red-900">
                If you were charged, please contact our support team with your
                transaction details.
              </p>
            </div>
            <div className="mt-8 space-y-3">
              <button
                onClick={() => navigate('/pricing')}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Try Again
              </button>
              <button
                onClick={onClose}
                className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessDialog;