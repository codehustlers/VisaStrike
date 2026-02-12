'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut, useAuth, useFirestore, useCollection, useDoc } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader, LogOut, FileText, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { collection, query, where, orderBy, Timestamp, DocumentData, doc } from 'firebase/firestore';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import type { VariantProps } from 'class-variance-authority';
import { badgeVariants } from '@/components/ui/badge';
import { useAuthUser } from '@/hooks/use-auth-user';

// Define the type for our intake form data, including the ID from Firestore
interface IntakeForm extends DocumentData {
  id: string;
  createdAt: Timestamp;
  caseSummary: string;
  documentUrl?: string;
  status: 'Submitted' | 'In Review' | 'Action Plan Ready' | 'Completed';
}

// Helper function to determine badge color based on status
const getStatusBadgeVariant = (status: IntakeForm['status']): VariantProps<typeof badgeVariants>['variant'] => {
    switch (status) {
        case 'Submitted':
            return 'default';
        case 'In Review':
            return 'secondary';
        case 'Action Plan Ready':
            return 'outline';
        case 'Completed':
            return 'default';
        default:
            return 'secondary';
    }
}


export default function AccountPage() {
  const { user, profile, loading: authLoading } = useAuthUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
    // Redirect if not a regular user
    if (!authLoading && profile && profile.role !== 'user') {
      router.replace('/login');
    }
  }, [user, profile, authLoading, router]);
  
  // Memoize the Firestore query to prevent unnecessary re-fetches
  const intakeFormsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
        collection(firestore, 'intakeForms'), 
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: intakeForms, loading: formsLoading } = useCollection<IntakeForm>(intakeFormsQuery);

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

  if (authLoading || formsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user) {
    return null;
  }

  return (
    <div className="bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="font-headline text-3xl font-bold">My Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.displayName || user?.email}!</p>
            </div>
            <Button onClick={handleSignOut} variant="destructive">
              <LogOut className="mr-2" />
              Sign Out
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>My Cases</CardTitle>
              <CardDescription>Here is a list of your submitted intake forms and their current status.</CardDescription>
            </CardHeader>
            <CardContent>
              {formsLoading && (
                 <div className="flex items-center justify-center p-8">
                    <Loader className="h-6 w-6 animate-spin text-primary" />
                </div>
              )}
              {!formsLoading && intakeForms && intakeForms.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date Submitted</TableHead>
                      <TableHead>Summary</TableHead>
                      <TableHead>Document</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {intakeForms.map((form) => (
                      <TableRow key={form.id}>
                        <TableCell>{form.createdAt?.toDate().toLocaleDateString()}</TableCell>
                        <TableCell className="max-w-[300px] truncate">{form.caseSummary}</TableCell>
                        <TableCell>
                          {form.documentUrl ? (
                            <Button variant="link" asChild className="p-0 h-auto">
                                <Link href={form.documentUrl} target="_blank" rel="noopener noreferrer">
                                    View Document <ExternalLink className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                          ) : (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                           <Badge variant={getStatusBadgeVariant(form.status)}>{form.status}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
               {!formsLoading && (!intakeForms || intakeForms.length === 0) && (
                 <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No Cases Found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">You haven't submitted any intake forms yet.</p>
                    <Button asChild className="mt-4">
                        <Link href="/start/intake">Start a New Case</Link>
                    </Button>
                 </div>
               )}
            </CardContent>
          </Card>

           <Card className="mt-8">
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p><strong>Email:</strong> {user?.email}</p>
                 <p className="text-muted-foreground mt-2">To change your password or other account details, please contact support.</p>
              </CardContent>
           </Card>

        </div>
      </section>
    </div>
  );
}
