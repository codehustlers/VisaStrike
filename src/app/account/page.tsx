
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, signOut, useAuth } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AccountPage() {
  const { user, loading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Out Failed',
        description: error.message,
      });
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">My Account</CardTitle>
              <CardDescription>Welcome back, {user.displayName || user.email}!</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p><strong>Email:</strong> {user.email}</p>
              <p className="text-muted-foreground">This is your account page. More features coming soon!</p>
              <Button onClick={handleSignOut} variant="destructive">
                <LogOut className="mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
