import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayPaymentProps {
  orderId: string;
  amount: number;
  currency: string;
  onSuccess: (response: any) => void;
  onError: (error: any) => void;
}

export function RazorpayPayment({
  orderId,
  amount,
  currency,
  onSuccess,
  onError,
}: RazorpayPaymentProps) {
  const { toast } = useToast();

  useEffect(() => {
    const handlePayment = async () => {
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: amount,
      currency: currency,
      name: 'Smart Invoice',
      description: 'Invoice Payment',
      order_id: orderId,
      handler: async (response: any) => {
        try {
          // Verify payment signature
          const verifyRes = await fetch('/api/payment/razorpay', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyRes.json();

          if (verifyData.success) {
            onSuccess(response);
            toast({
              title: 'Payment Successful',
              description: 'Your payment has been processed successfully',
            });
          } else {
            throw new Error('Payment verification failed');
          }
        } catch (error) {
          onError(error);
          toast({
            title: 'Payment Failed',
            description: 'Failed to verify payment',
            variant: 'destructive',
          });
        }
      },
      prefill: {
        name: 'User Name', // You can pass user details here
        email: 'user@example.com',
        contact: '',
      },
      theme: {
        color: '#10B981',
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

    // Load Razorpay SDK
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      handlePayment();
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [amount, currency, orderId, onSuccess, onError]);

  return null; // This component doesn't render anything, it just handles the payment flow
}
