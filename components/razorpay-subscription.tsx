import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpaySubscriptionProps {
  subscriptionId: string;
  planName: string;
  description: string;
  onSuccess: (response: any) => void;
  onError: (error: any) => void;
}

export function RazorpaySubscription({
  subscriptionId,
  planName,
  description,
  onSuccess,
  onError,
}: RazorpaySubscriptionProps) {
  const { toast } = useToast();

  useEffect(() => {
    const handleSubscription = async () => {
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: subscriptionId,
        name: 'Smart Invoice',
        description: description,
        handler: async (response: any) => {
          try {
            // Verify subscription
            const verifyRes = await fetch('/api/subscription/razorpay', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              onSuccess(response);
              toast({
                title: 'Subscription Successful',
                description: `Successfully subscribed to ${planName}`,
              });
            } else {
              throw new Error('Subscription verification failed');
            }
          } catch (error) {
            onError(error);
            toast({
              title: 'Subscription Failed',
              description: 'Failed to verify subscription',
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
      handleSubscription();
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [subscriptionId, planName, description, onSuccess, onError]);

  return null; // This component doesn't render anything, it just handles the subscription flow
}
