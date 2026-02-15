'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthUser } from '@/hooks/use-auth-user';
import { Loader, User, CheckCircle, Clock, DollarSign, Copy, Share2, HelpCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, Timestamp, type DocumentData } from 'firebase/firestore';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const PendingApprovalView = () => (
    <div className="container mx-auto max-w-4xl py-12 md:py-24">
        <Card className="text-center">
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Application Pending Review</CardTitle>
                <CardDescription>Thank you for your interest in our affiliate program.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Your application to become a Referral Agent is currently under review by our team. You will receive an email notification once your account has been approved. This process usually takes 1-2 business days.</p>
                <p className="mt-4 text-sm text-muted-foreground">If you have any questions, please contact our support team.</p>
            </CardContent>
        </Card>
    </div>
);

const DisabledView = ({ status }: { status: 'disabled' | 'banned' }) => (
     <div className="container mx-auto max-w-4xl py-12 md:py-24">
        <Alert variant="destructive">
            <AlertTitle className="font-headline text-2xl">Account {status.charAt(0).toUpperCase() + status.slice(1)}</AlertTitle>
            <AlertDescription>
                Your Referral Agent account is currently {status}. You do not have access to the dashboard.
                If you believe this is an error or wish to appeal, please contact our Affiliate Manager via the support channels.
            </AlertDescription>
        </Alert>
    </div>
);

interface CommissionData extends DocumentData {
    id: string;
    orderId: string;
    commissionAmount: number;
    status: 'pending' | 'approved' | 'paid' | 'reversed';
    createdAt: Timestamp;
}

const getStatusBadgeVariant = (status: CommissionData['status']): BadgeProps['variant'] => {
    switch (status) {
        case 'pending': return 'secondary';
        case 'approved': return 'default';
        case 'paid': return 'outline'; // This should be a success variant, maybe we add one later
        case 'reversed': return 'destructive';
        default: return 'secondary';
    }
};

const ActiveDashboardView = ({ agent }: { agent: any }) => {
    const { toast } = useToast();
    const firestore = useFirestore();
    const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://visastrike.com';
    const referralLink = `${siteUrl}/?ref=${agent.referral_code}`;

    const commissionsQuery = useMemo(() => {
        if (!firestore || !agent.id) return null;
        return query(
            collection(firestore, 'commissions'),
            where('agentId', '==', agent.id)
        );
    }, [firestore, agent.id]);

    const { data: commissions, loading: commissionsLoading } = useCollection<CommissionData>(commissionsQuery);

    const kpis = useMemo(() => {
        if (!commissions) return { conversions: 0, pending: 0, paid: 0 };
        const pending = commissions
            .filter(c => c.status === 'pending' || c.status === 'approved')
            .reduce((sum, c) => sum + c.commissionAmount, 0);

        const paid = commissions
            .filter(c => c.status === 'paid')
            .reduce((sum, c) => sum + c.commissionAmount, 0);
        
        return {
            conversions: commissions.length,
            pending: pending,
            paid: paid,
        };
    }, [commissions]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({
            title: "Copied to clipboard!",
            description: text,
        });
    };

    const shareOnWhatsApp = () => {
        const message = `Hello! I'm a referral agent for VisaStrike and I can help you with your immigration needs. Use my link to get started: ${referralLink}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="space-y-8">
            <h1 className="font-headline text-3xl font-bold">Agent Dashboard</h1>
            
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Conversions</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {commissionsLoading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{kpis.conversions}</div>}
                        <p className="text-xs text-muted-foreground">Total successful referrals</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Commission</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {commissionsLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">KES {kpis.pending.toLocaleString()}</div>}
                        <p className="text-xs text-muted-foreground">Awaiting balance payment/approval</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                       {commissionsLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-bold">KES {kpis.paid.toLocaleString()}</div>}
                        <p className="text-xs text-muted-foreground">Total commissions paid out</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Referral Clicks</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">0</div>
                        <p className="text-xs text-muted-foreground">in the last 30 days (coming soon)</p>
                    </CardContent>
                </Card>
            </div>

            {/* Referral Tools */}
            <div className="grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Your Referral Link</CardTitle>
                        <CardDescription>Share this unique link to attribute referrals to your account.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex space-x-2">
                            <Input value={referralLink} readOnly />
                            <Button variant="outline" size="icon" onClick={() => copyToClipboard(referralLink)}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </div>
                        <Button className="w-full" onClick={shareOnWhatsApp}>
                            <Share2 className="mr-2 h-4 w-4" /> Share on WhatsApp
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Your Coupon Code</CardTitle>
                        <CardDescription>Share this code for offline referrals. It overrides link tracking.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center p-6 bg-secondary rounded-md">
                        <div className="text-center">
                            <p className="text-3xl font-bold font-mono tracking-widest">{agent.coupon_code}</p>
                            <Button variant="link" size="sm" onClick={() => copyToClipboard(agent.coupon_code)}>
                                Copy Code
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Transactions */}
            <Card>
                <CardHeader>
                    <CardTitle>Transactions</CardTitle>
                    <CardDescription>A record of your referral commissions.</CardDescription>
                </CardHeader>
                <CardContent>
                   {commissionsLoading && (
                       <div className="flex items-center justify-center p-8">
                           <Loader className="h-6 w-6 animate-spin text-primary" />
                       </div>
                   )}
                   {!commissionsLoading && commissions && commissions.length > 0 && (
                       <Table>
                           <TableHeader>
                               <TableRow>
                                   <TableHead>Date</TableHead>
                                   <TableHead>Order ID</TableHead>
                                   <TableHead>Commission</TableHead>
                                   <TableHead className="text-right">Status</TableHead>
                               </TableRow>
                           </TableHeader>
                           <TableBody>
                               {commissions.map((c) => (
                                   <TableRow key={c.id}>
                                       <TableCell>{c.createdAt?.toDate().toLocaleDateString()}</TableCell>
                                       <TableCell className="font-mono text-xs">{c.orderId}</TableCell>
                                       <TableCell>KES {c.commissionAmount.toLocaleString()}</TableCell>
                                       <TableCell className="text-right">
                                           <Badge variant={getStatusBadgeVariant(c.status)}>{c.status}</Badge>
                                       </TableCell>
                                   </TableRow>
                               ))}
                           </TableBody>
                       </Table>
                   )}
                   {!commissionsLoading && (!commissions || commissions.length === 0) && (
                        <div className="text-center py-12 text-muted-foreground">
                            <HelpCircle className="mx-auto h-12 w-12" />
                            <h3 className="mt-4 text-lg font-semibold">No transactions yet</h3>
                            <p>When a referral makes a purchase, it will appear here.</p>
                        </div>
                   )}
                </CardContent>
            </Card>

        </div>
    );
};

export default function AgentDashboardPage() {
    const { user, profile, loading, isAgent } = useAuthUser();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.replace('/login?redirect=/agents/dashboard');
        }
        // If the user is loaded and they are not an agent, send them away.
        if (!loading && user && !isAgent) {
            router.replace('/account');
        }
    }, [user, loading, isAgent, router]);

    if (loading || !profile) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    // This condition should ideally not be met due to the useEffect redirect, but it's a good safeguard.
    if (!isAgent) {
        return null;
    }

    switch (profile.agent_status) {
        case 'pending_approval':
            return <PendingApprovalView />;
        case 'disabled':
        case 'banned':
            return <DisabledView status={profile.agent_status} />;
        case 'active':
            return <ActiveDashboardView agent={profile} />;
        default:
            return <DisabledView status="disabled" />;
    }
}
