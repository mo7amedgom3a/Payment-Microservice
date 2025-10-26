import React, { useState, useEffect } from 'react';
import PaymentSuccessDialog from '../components/PaymentSuccessDialog';

const PaymentSuccess: React.FC = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    // Open dialog when component mounts
    setIsDialogOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <PaymentSuccessDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
      />
    </div>
  );
};

export default PaymentSuccess;