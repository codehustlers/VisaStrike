'use client';

import React from 'react';
import { usePaystackPayment } from 'react-paystack';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuthUser } from '@/hooks/use-auth-user';
import { useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { packages } from '@/lib/services';
import { useToast } from '@/hooks/use-toast';


interface PaystackButtonProps {
  amount: number; // in the lowest currency unit (e.g., kobo, cents)
  metadata: any;
  text: string;
  className?: string;
}

const PaystackButton: React.FC<PaystackButtonProps> = ({ amount, metadata, text, className }) => {
  const router = useRouter();
  const { toast } = useToast();
  const { user, profile } = useAuthUser();
  const firestore = useFirestore();

  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '';

  const config = {
    reference: new Date().getTime().toString(),
    email: user?.email || '',
    amount,
    publicKey,
    metadata: {
        ...metadata,
        user_id: user?.uid,
    },
    currency: 'KES',
  };

  const handleOrderAndCommission = async () => {
      if (!user || !firestore) {
        toast({ variant: 'destructive', title: 'You must be logged in to complete a purchase.' });
        return;
    }

    const pkg = packages.find(p => p.id === metadata.package_id);
    if (!pkg) {
        console.error("Package not found");
        return;
    }

    try {
        const orderData = {
            userId: user.uid,
            packageId: pkg.id,
            packageName: pkg.name,
            amountPaid: pkg.deposit,
            fullPrice: pkg.price,
            paymentMethod: 'paystack_card',
            createdAt: serverTimestamp(),
            referralAgentId: profile?.referredBy || null,
        };
        const orderRef = await addDoc(collection(firestore, 'orders'), orderData);

        if (profile?.referredBy) {
            const commissionRate = 0.10; // 10% commission
            const commissionAmount = pkg.price * commissionRate;

            const commissionData = {
                agentId: profile.referredBy,
                orderId: orderRef.id,
                userId: user.uid,
                commissionAmount: commissionAmount,
                baseAmount: pkg.price,
                status: 'pending',
                createdAt: serverTimestamp(),
                notes: `Commission for ${pkg.name}`,
            };
            await addDoc(collection(firestore, 'commissions'), commissionData);
        }

        router.push('/start/next-steps');

    } catch (error: any) {
        console.error("Failed to create order/commission:", error);
        toast({
            variant: "destructive",
            title: "Order Processing Failed",
            description: 'There was an error saving your order. Please contact support.',
        });
    }
  };


  const initializePayment = usePaystackPayment(config);

  const onSuccess = (reference: any) => {
    console.log('Payment successful', reference);
    handleOrderAndCommission();
  };

  const onClose = () => {
    console.log('Payment dialog closed.');
  };

  const handlePayment = () => {
      if (!user) {
          toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please log in or sign up to make a payment.'});
          router.push('/login?redirect=/pricing');
          return;
      }
      initializePayment({onSuccess, onClose});
  }

  if (!publicKey) {
    console.error("Paystack public key not found. Please set NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY in your environment variables.");
    return <Button className={className} disabled>{text}</Button>;
  }


  return (
    <Button variant="outline" onClick={handlePayment} className={className}>
      {text}
    </Button>
  );
};

export default PaystackButton;
