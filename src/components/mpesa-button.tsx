'use client';

import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader } from 'lucide-react';
import { initiateMpesaStkPush } from '@/ai/flows/mpesa-flow';
import { cn } from '@/lib/utils';
import { useAuthUser } from '@/hooks/use-auth-user';
import { useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { packages } from '@/lib/services';


interface MpesaButtonProps {
  amount: number; // The amount in KES
  metadata: any;
  className?: string;
}

const MpesaLogo = () => (
  <svg width="80" height="32" viewBox="0 0 512 162" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M129.83 52.871V109.31H110.18V52.871H77.1691V35.43H162.841V52.871H129.83Z" fill="#76B900"/>
    <path d="M211.773 83.189L228.618 35.429H251.272L230.137 90.7299C227.137 98.7199 220.273 103.58 212.163 103.58C204.603 103.58 198.503 99.4199 195.433 92.4299L176.608 35.429H199.192L211.773 83.189Z" fill="#76B900"/>
    <path d="M304.743 71.7493L325.293 35.429H348.653L313.253 109.31H289.433L254.033 35.429H277.393L297.943 71.7493L304.743 86.8293V71.7493Z" fill="#76B900"/>
    <path d="M375.43 35.429V109.31H355.78V35.429H375.43Z" fill="#76B900"/>
    <path d="M439.464 35.429V52.87H408.064V68.32H434.194V85.76H408.064V109.31H388.414V35.429H439.464Z" fill="#76B9-00"/>
    <path d="M495.347 35.429C505.787 35.429 512 41.569 512 52.419V92.299C512 103.15 505.787 109.31 495.347 109.31H471.217C460.777 109.31 454.567 103.15 454.567 92.299V52.419C454.567 41.569 460.777 35.429 471.217 35.429H495.347ZM492.347 52.869H474.217V92.169H492.347V52.869Z" fill="#76B900"/>
    <path d="M0 87.7199L27.5 35.429H52.5L25 87.7199L47.5 130H22.5L0 87.7199Z" fill="#ED1C24"/>
  </svg>
);


const formSchema = z.object({
  phone: z.string().min(10, 'A valid phone number is required.').regex(/^(254)\d{9}$/, 'Phone number must be in the format 254xxxxxxxxx.'),
});
type FormData = z.infer<typeof formSchema>;

const MpesaButton: React.FC<MpesaButtonProps> = ({ amount, metadata, className }) => {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user, profile } = useAuthUser();
  const firestore = useFirestore();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { phone: '254' },
  });

  const handleOrderAndCommission = async () => {
      if (!user || !firestore) {
        toast({ variant: 'destructive', title: 'You must be logged in to complete a purchase.' });
        setIsSubmitting(false);
        return;
    }

    const pkg = packages.find(p => p.id === metadata.package_id);
    if (!pkg) {
        toast({ variant: 'destructive', title: 'Package not found.' });
        setIsSubmitting(false);
        return;
    }

    try {
        const orderData = {
            userId: user.uid,
            packageId: pkg.id,
            packageName: pkg.name,
            amountPaid: pkg.deposit,
            fullPrice: pkg.price,
            paymentMethod: 'mpesa',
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
  }


  async function onSubmit(values: FormData) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Authentication Error', description: 'Please log in or sign up to make a payment.'});
        setOpen(false);
        router.push('/login');
        return;
    }
    setIsSubmitting(true);
    try {
      const response = await initiateMpesaStkPush({
        phone: values.phone,
        amount,
        metadata,
      });

      if (response.success) {
        toast({
          title: 'Check your phone',
          description: response.message,
        });
        
        // In a real app, we'd wait for a webhook from Safaricom.
        // For this demo, we'll optimistically create the order and commission record.
        await handleOrderAndCommission();
        
      } else {
        toast({
          variant: 'destructive',
          title: 'Payment Failed',
          description: response.message,
        });
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: error.message || 'Could not initiate M-Pesa payment.',
      });
    } finally {
      setIsSubmitting(false);
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn('w-full h-auto py-2 px-3', className)}>
          <MpesaLogo />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Pay with M-Pesa</DialogTitle>
          <DialogDescription>
            Enter your Safaricom phone number to pay KES {amount}. A prompt will be sent to your phone.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="254712345678" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                `Pay KES ${amount}`
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default MpesaButton;
