'use client';

import React from 'react';
import { usePaystackPayment } from 'react-paystack';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface PaystackButtonProps {
  email: string;
  amount: number; // in the lowest currency unit (e.g., kobo, cents)
  metadata: any;
  text: string;
  className?: string;
}

const PaystackButton: React.FC<PaystackButtonProps> = ({ email, amount, metadata, text, className }) => {
  const router = useRouter();
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '';

  const config = {
    reference: new Date().getTime().toString(),
    email,
    amount,
    publicKey,
    metadata,
    currency: 'KES',
  };

  const initializePayment = usePaystackPayment(config);

  const onSuccess = (reference: any) => {
    console.log('Payment successful', reference);
    router.push('/start/next-steps');
  };

  const onClose = () => {
    console.log('Payment dialog closed.');
  };

  if (!publicKey) {
    console.error("Paystack public key not found. Please set NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY in your environment variables.");
    return <Button className={className} disabled>{text}</Button>;
  }


  return (
    <Button variant="outline" onClick={() => initializePayment({onSuccess, onClose})} className={className}>
      {text}
    </Button>
  );
};

export default PaystackButton;
